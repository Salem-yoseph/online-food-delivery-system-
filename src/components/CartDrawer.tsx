import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { FREE_DELIVERY_THRESHOLD, useCart } from '../context/CartContext';
import { formatETB } from '../utils/format';
import { DialogShell } from './DialogShell';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, onClose, onCheckout }: CartDrawerProps) {
  const {
    restaurant,
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total,
    freeDeliveryRemaining,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const freeDeliveryProgress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      labelledBy="cart-dialog-title"
      className="max-h-[90vh] max-w-lg overflow-hidden"
    >
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-600" aria-hidden="true" />
            <h1 id="cart-dialog-title" className="text-lg font-extrabold text-slate-900">
              Your Gebeta {itemCount > 0 ? `(${itemCount})` : ''}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ShoppingBag className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900">Your cart is empty</h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore Addis Ababa kitchens and add dishes to start your order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Browse Kitchens
            </button>
          </div>
        ) : (
          <>
            {restaurant && (
              <div className="border-b border-slate-100 bg-slate-50 px-6 py-3">
                <p className="text-xs font-medium text-slate-500">Ordering from</p>
                <p className="text-sm font-bold text-slate-900">{restaurant.name}</p>
              </div>
            )}

            <div className="border-b border-slate-100 px-6 py-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  {freeDeliveryRemaining === 0
                    ? 'You unlocked FREE delivery across Addis!'
                    : `Add ${formatETB(freeDeliveryRemaining)} more for free delivery`}
                </span>
                <span className="font-bold text-slate-900">{freeDeliveryProgress}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
              {items.map(({ menuItem, quantity }) => (
                <div
                  key={menuItem.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3"
                >
                  <img
                    src={menuItem.image_url}
                    alt={menuItem.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-bold text-slate-900">{menuItem.name}</h2>
                    <p className="text-xs font-medium text-slate-500">
                      {formatETB(menuItem.price)} each
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                          aria-label={`Decrease ${menuItem.name}`}
                          className="rounded-md p-1 text-slate-700 hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-bold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                          aria-label={`Increase ${menuItem.name}`}
                          className="rounded-md p-1 text-slate-700 hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-900">
                          {formatETB(menuItem.price * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(menuItem.id)}
                          aria-label={`Remove ${menuItem.name}`}
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold text-slate-900">{formatETB(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery fee</dt>
                  <dd className="font-semibold text-slate-900">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600">FREE</span>
                    ) : (
                      formatETB(deliveryFee)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                  <dt>Estimated Total</dt>
                  <dd>{formatETB(total)}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onCheckout}
                className="mt-4 w-full rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </DialogShell>
  );
}
