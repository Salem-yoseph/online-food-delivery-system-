import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, MenuItem, Restaurant } from '../types';

export const DELIVERY_FEE_STANDARD = 2.99;
export const FREE_DELIVERY_THRESHOLD = 35.0;

const CART_STORAGE_KEY = 'quickbite_cart_v1';

interface StoredCart {
  restaurant: Pick<Restaurant, 'id' | 'name' | 'cuisine' | 'delivery_time' | 'image_url'> | null;
  items: CartItem[];
}

interface CartContextValue {
  restaurant: StoredCart['restaurant'];
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
  addItem: (
    item: MenuItem,
    restaurantInfo: NonNullable<StoredCart['restaurant']>
  ) => { added: boolean; conflictRestaurant?: string };
  replaceCartWithItem: (
    item: MenuItem,
    restaurantInfo: NonNullable<StoredCart['restaurant']>
  ) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  removeItem: (menuItemId: number) => void;
  clearCart: () => void;
  getItemQuantity: (menuItemId: number) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): StoredCart {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { restaurant: null, items: [] };
    const parsed = JSON.parse(raw) as StoredCart;
    if (!parsed || !Array.isArray(parsed.items)) return { restaurant: null, items: [] };
    return parsed;
  } catch {
    return { restaurant: null, items: [] };
  }
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<StoredCart>(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const addItem = useCallback(
    (item: MenuItem, restaurantInfo: NonNullable<StoredCart['restaurant']>) => {
      if (cart.restaurant && cart.restaurant.id !== restaurantInfo.id && cart.items.length > 0) {
        return { added: false, conflictRestaurant: cart.restaurant.name };
      }

      setCart((prev) => {
        const existing = prev.items.find((entry) => entry.menuItem.id === item.id);
        const nextItems = existing
          ? prev.items.map((entry) =>
              entry.menuItem.id === item.id
                ? { ...entry, quantity: Math.min(50, entry.quantity + 1) }
                : entry
            )
          : [...prev.items, { menuItem: item, quantity: 1 }];

        return {
          restaurant: restaurantInfo,
          items: nextItems,
        };
      });

      return { added: true };
    },
    [cart.items.length, cart.restaurant]
  );

  const replaceCartWithItem = useCallback(
    (item: MenuItem, restaurantInfo: NonNullable<StoredCart['restaurant']>) => {
      setCart({
        restaurant: restaurantInfo,
        items: [{ menuItem: item, quantity: 1 }],
      });
    },
    []
  );

  const updateQuantity = useCallback((menuItemId: number, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const remaining = prev.items.filter((entry) => entry.menuItem.id !== menuItemId);
        return {
          restaurant: remaining.length > 0 ? prev.restaurant : null,
          items: remaining,
        };
      }

      return {
        ...prev,
        items: prev.items.map((entry) =>
          entry.menuItem.id === menuItemId
            ? { ...entry, quantity: Math.min(50, quantity) }
            : entry
        ),
      };
    });
  }, []);

  const removeItem = useCallback((menuItemId: number) => {
    setCart((prev) => {
      const remaining = prev.items.filter((entry) => entry.menuItem.id !== menuItemId);
      return {
        restaurant: remaining.length > 0 ? prev.restaurant : null,
        items: remaining,
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({ restaurant: null, items: [] });
  }, []);

  const getItemQuantity = useCallback(
    (menuItemId: number) => {
      return cart.items.find((entry) => entry.menuItem.id === menuItemId)?.quantity ?? 0;
    },
    [cart.items]
  );

  const totals = useMemo(() => {
    const itemCount = cart.items.reduce((acc, entry) => acc + entry.quantity, 0);
    const subtotal = roundMoney(
      cart.items.reduce((acc, entry) => acc + entry.menuItem.price * entry.quantity, 0)
    );
    const deliveryFee =
      itemCount === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE_STANDARD;
    const total = roundMoney(subtotal + deliveryFee);
    const freeDeliveryRemaining = Math.max(0, roundMoney(FREE_DELIVERY_THRESHOLD - subtotal));

    return { itemCount, subtotal, deliveryFee, total, freeDeliveryRemaining };
  }, [cart.items]);

  return (
    <CartContext.Provider
      value={{
        restaurant: cart.restaurant,
        items: cart.items,
        ...totals,
        addItem,
        replaceCartWithItem,
        updateQuantity,
        removeItem,
        clearCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
