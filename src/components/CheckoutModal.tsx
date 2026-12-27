import { useEffect, useState, type FormEvent } from 'react';
import { CreditCard, Loader2, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ordersApi } from '../services/api';
import { formatETB } from '../utils/format';
import type { Order, PaymentMethod } from '../types';
import { DialogShell } from './DialogShell';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

const PAYMENT_OPTIONS: PaymentMethod[] = [
  'Telebirr',
  'CBE Birr',
  'Cash on Delivery',
  'Bank Card',
];

const ADDIS_QUICK_AREAS = [
  'Bole Medhanialem, Addis Ababa',
  'Kazanchis, Near ECA, Addis Ababa',
  'Piassa, Churchill Ave, Addis Ababa',
  'CMC, Michael Road, Addis Ababa',
  'Sarbet, Old Airport Rd, Addis Ababa',
  'Akaki Kaliti, Addis Ababa',
];

export function CheckoutModal({ open, onClose, onOrderCreated }: CheckoutModalProps) {
  const { user } = useAuth();
  const { restaurant, items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { showToast } = useToast();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Telebirr');
  const [touched, setTouched] = useState<{ address: boolean; phone: boolean }>({
    address: false,
    phone: false,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && user) {
      setAddress(user.address || 'Bole Medhanialem, Addis Ababa');
      setPhone(user.phone || '+251 91 123 4567');
      setTouched({ address: false, phone: false });
      setSubmitError(null);
    }
  }, [open, user]);

  const addressError =
    touched.address && address.trim().length < 5
      ? 'Please enter an Addis Ababa delivery address (at least 5 characters).'
      : null;

  const phoneError =
    touched.phone && phone.trim().length < 6
      ? 'Please enter a valid Ethiopian phone number (e.g. +251 91 123 4567).'
      : null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched({ address: true, phone: true });
    setSubmitError(null);

    if (!restaurant || items.length === 0) {
      setSubmitError('Your cart is empty.');
      return;
    }

    if (address.trim().length < 5 || phone.trim().length < 6) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await ordersApi.create({
        restaurant_id: restaurant.id,
        delivery_address: address.trim(),
        phone: phone.trim(),
        payment_method: paymentMethod,
        items: items.map((entry) => ({
          menu_item_id: entry.menuItem.id,
          quantity: entry.quantity,
        })),
      });

      clearCart();
      showToast({
        variant: 'success',
        title: `Order #${response.order.id} placed!`,
        description: `${restaurant.name} received your order (${formatETB(response.order.total)}).`,
      });
      onOrderCreated(response.order);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      labelledBy="checkout-dialog-title"
      className="max-h-[90vh] max-w-xl overflow-hidden"
    >
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h1 id="checkout-dialog-title" className="text-lg font-extrabold text-slate-900">
              Checkout
            </h1>
            {restaurant && (
              <p className="text-xs text-slate-500">Order from {restaurant.name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-y-auto p-6">
          {submitError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {submitError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="checkout-address" className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                Addis Ababa Delivery Address
              </label>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                Include neighborhood, landmark, or building/floor
              </span>
              <input
                id="checkout-address"
                type="text"
                required
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, address: true }))}
                aria-invalid={addressError ? 'true' : 'false'}
                aria-describedby={addressError ? 'checkout-address-error' : undefined}
                placeholder="Kazanchis, Woreda 08, Near ECA, Addis Ababa"
                className={`qb-input mt-1.5 ${addressError ? 'is-invalid' : ''}`}
              />
              {addressError && (
                <p id="checkout-address-error" className="mt-1 text-xs font-medium text-red-600">
                  Error: {addressError}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ADDIS_QUICK_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setAddress(area);
                      setTouched((prev) => ({ ...prev, address: true }));
                    }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {area.split(',')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="checkout-phone" className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Phone className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                Contact Phone
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                minLength={6}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                aria-invalid={phoneError ? 'true' : 'false'}
                aria-describedby={phoneError ? 'checkout-phone-error' : undefined}
                placeholder="+251 91 123 4567"
                className={`qb-input mt-1.5 ${phoneError ? 'is-invalid' : ''}`}
              />
              {phoneError && (
                <p id="checkout-phone-error" className="mt-1 text-xs font-medium text-red-600">
                  Error: {phoneError}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <CreditCard className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                Payment Method
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {PAYMENT_OPTIONS.map((method) => {
                  const selected = paymentMethod === method;
                  return (
                    <label
                      key={method}
                      className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        checked={selected}
                        onChange={() => setPaymentMethod(method)}
                        className="sr-only"
                      />
                      <span>{method}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Order Summary
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Server-verified ETB pricing
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                {items.map(({ menuItem, quantity }) => (
                  <li key={menuItem.id} className="flex justify-between">
                    <span>
                      {quantity}× {menuItem.name}
                    </span>
                    <span className="font-semibold">{formatETB(menuItem.price * quantity)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-1 border-t border-slate-200 pt-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <dt>Subtotal</dt>
                  <dd>{formatETB(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery fee</dt>
                  <dd>{deliveryFee === 0 ? 'FREE' : formatETB(deliveryFee)}</dd>
                </div>
                <div className="flex justify-between pt-1 text-sm font-extrabold text-slate-900">
                  <dt>Total</dt>
                  <dd>{formatETB(total)}</dd>
                </div>
              </dl>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Placing Order...</span>
              </>
            ) : (
              <span>Place Order • {formatETB(total)}</span>
            )}
          </button>
        </form>
      </div>
    </DialogShell>
  );
}
