import { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { restaurantsApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatETB } from '../utils/format';
import type { MenuItem, Restaurant } from '../types';
import { DialogShell } from './DialogShell';

interface RestaurantDetailModalProps {
  restaurantId: number | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export function RestaurantDetailModal({
  restaurantId,
  onClose,
  onOpenCart,
}: RestaurantDetailModalProps) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictItem, setConflictItem] = useState<{
    item: MenuItem;
    previousRestaurantName: string;
  } | null>(null);

  const { addItem, replaceCartWithItem, updateQuantity, getItemQuantity, itemCount, subtotal } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    if (!restaurantId) return;
    let active = true;
    setIsLoading(true);
    setError(null);
    setSelectedCategory('All');
    setConflictItem(null);

    restaurantsApi
      .getById(restaurantId)
      .then((data) => {
        if (!active) return;
        setRestaurant(data.restaurant);
        setMenuItems(data.menuItems);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load menu.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((item) => item.category)));
    return ['All', ...unique];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  const handleAddItem = (item: MenuItem) => {
    if (!restaurant) return;
    const result = addItem(item, {
      id: restaurant.id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      delivery_time: restaurant.delivery_time,
      image_url: restaurant.image_url,
    });

    if (!result.added && result.conflictRestaurant) {
      setConflictItem({
        item,
        previousRestaurantName: result.conflictRestaurant,
      });
      return;
    }

    showToast({
      variant: 'success',
      title: `Added ${item.name}`,
      description: `From ${restaurant.name}`,
    });
  };

  const handleReplaceCart = () => {
    if (!restaurant || !conflictItem) return;
    replaceCartWithItem(conflictItem.item, {
      id: restaurant.id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      delivery_time: restaurant.delivery_time,
      image_url: restaurant.image_url,
    });
    showToast({
      variant: 'success',
      title: 'Cart updated',
      description: `Started fresh order from ${restaurant.name}`,
    });
    setConflictItem(null);
  };

  return (
    <DialogShell
      open={restaurantId !== null}
      onClose={onClose}
      labelledBy="restaurant-modal-title"
      className="max-h-[90vh] max-w-4xl overflow-hidden"
    >
      <div className="flex max-h-[90vh] flex-col">
        {isLoading ? (
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-200" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="h-48 w-full animate-pulse rounded-2xl bg-slate-200" />
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <h1 id="restaurant-modal-title" className="text-lg font-bold text-slate-900">
              Could not load restaurant
            </h1>
            <p className="mt-2 text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        ) : restaurant ? (
          <>
            <div className="relative h-48 shrink-0 overflow-hidden bg-slate-900 sm:h-56">
              <img
                src={restaurant.image_url}
                alt={restaurant.name}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close restaurant menu"
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-900 shadow-md transition hover:bg-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="inline-block rounded-full bg-brand-500 px-2.5 py-0.5 text-xs font-bold">
                  {restaurant.cuisine}
                </span>
                <h1 id="restaurant-modal-title" className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
                  {restaurant.name}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {restaurant.rating.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
                    {restaurant.delivery_time}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    {restaurant.address}
                  </span>
                </div>
              </div>
            </div>

            {conflictItem && (
              <div className="border-b border-amber-200 bg-amber-50 px-6 py-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-medium text-amber-900 sm:text-sm">
                    Your cart has items from <strong>{conflictItem.previousRestaurantName}</strong>. Start a new cart with{' '}
                    <strong>{restaurant.name}</strong> instead?
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConflictItem(null)}
                      className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      Keep Existing
                    </button>
                    <button
                      type="button"
                      onClick={handleReplaceCart}
                      className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Start New Cart
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-3">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredItems.map((item) => {
                  const qty = getItemQuantity(item.id);
                  const available = item.is_available === 1;

                  return (
                    <div
                      key={item.id}
                      className="flex gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-brand-200"
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        className="h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="text-sm font-bold leading-snug text-slate-900">
                              {item.name}
                            </h2>
                            <span className="shrink-0 text-sm font-extrabold text-slate-900">
                              {formatETB(item.price)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-400">
                            {item.category}
                          </span>

                          {!available ? (
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                              Sold out
                            </span>
                          ) : qty > 0 ? (
                            <div className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 p-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, qty - 1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="rounded-lg bg-white p-1 text-brand-700 shadow-sm hover:bg-brand-100"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold text-brand-900">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, qty + 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="rounded-lg bg-brand-600 p-1 text-white shadow-sm hover:bg-brand-700"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddItem(item)}
                              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {itemCount > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
                    </p>
                    <p className="text-base font-extrabold text-slate-900">
                      Subtotal: {formatETB(subtotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCart();
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>View Cart & Checkout</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </DialogShell>
  );
}
