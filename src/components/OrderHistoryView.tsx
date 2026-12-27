import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Lock,
  MapPin,
  PackageCheck,
  RefreshCw,
  Truck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ordersApi } from '../services/api';
import type { Order, OrderStatus } from '../types';

interface OrderHistoryViewProps {
  onOpenAuth: () => void;
  onExploreRestaurants: () => void;
}

const TRACKING_STEPS: Array<{
  status: Exclude<OrderStatus, 'Cancelled'>;
  label: string;
  icon: typeof Clock;
}> = [
  { status: 'Pending', label: 'Pending', icon: Clock },
  { status: 'Preparing', label: 'Preparing', icon: ChefHat },
  { status: 'Out for Delivery', label: 'Out for Delivery', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: PackageCheck },
];

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  Pending: 'Preparing',
  Preparing: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export function OrderHistoryView({ onOpenAuth, onExploreRestaurants }: OrderHistoryViewProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!user) return;
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const data = await ordersApi.list();
      setOrders(data.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    fetchOrders();
  }, [user, fetchOrders]);

  // Poll active orders periodically for live tracking updates
  useEffect(() => {
    if (!user) return;
    const hasActive = orders.some(
      (order) => order.status !== 'Delivered' && order.status !== 'Cancelled'
    );
    if (!hasActive) return;

    const timer = window.setInterval(() => {
      fetchOrders(true);
    }, 10000);

    return () => window.clearInterval(timer);
  }, [user, orders, fetchOrders]);

  const handleStatusChange = async (orderId: number, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const response = await ordersApi.updateStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? response.order : order))
      );
      showToast({
        variant: nextStatus === 'Cancelled' ? 'info' : 'success',
        title: `Order #${orderId} updated`,
        description: `Status is now "${nextStatus}".`,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Could not update order status.',
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Lock className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Sign in to track your orders
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          View live order preparation progress, delivery details, and your complete order history.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-600/25 hover:bg-brand-700"
        >
          Sign In or Create Account
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Order History & Live Tracking
          </h1>
          <p className="text-sm text-slate-600">
            Real-time status from kitchen confirmation to doorstep delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Status</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {isLoading && orders.length === 0 ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-3xl bg-white border border-slate-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <PackageCheck className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Once you place an order, you can follow every stage of preparation and delivery here.
          </p>
          <button
            type="button"
            onClick={onExploreRestaurants}
            className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Explore Restaurants
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const activeStepIndex = TRACKING_STEPS.findIndex(
              (step) => step.status === order.status
            );
            const nextStatus = NEXT_STATUS_MAP[order.status];
            const isUpdating = updatingOrderId === order.id;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={order.restaurant_image}
                      alt={order.restaurant_name}
                      className="h-12 w-12 rounded-2xl object-cover bg-slate-200"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-extrabold text-slate-900">
                          {order.restaurant_name}
                        </h2>
                        <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          #{order.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Placed {new Date(order.created_at + 'Z').toLocaleString()} • {order.payment_method}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        order.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'Cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-brand-100 text-brand-800'
                      }`}
                    >
                      {order.status === 'Delivered' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : order.status === 'Cancelled' ? (
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {order.status}
                    </span>

                    {nextStatus && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, nextStatus)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                      >
                        <span>Advance to {nextStatus}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}

                    {order.status === 'Pending' && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, 'Cancelled')}
                        className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  {order.status !== 'Cancelled' && (
                    <div className="mb-6">
                      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {TRACKING_STEPS.map((step, index) => {
                          const Icon = step.icon;
                          const completed = activeStepIndex >= index;
                          const isCurrent = activeStepIndex === index;

                          return (
                            <li
                              key={step.status}
                              className={`flex items-center gap-2.5 rounded-2xl border p-3 transition ${
                                completed
                                  ? isCurrent
                                    ? 'border-brand-300 bg-brand-50 text-brand-900'
                                    : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                  : 'border-slate-200 bg-slate-50 text-slate-400'
                              }`}
                            >
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                  completed
                                    ? isCurrent
                                      ? 'bg-brand-600 text-white'
                                      : 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold">{step.label}</p>
                                <p className="text-[11px] opacity-75">
                                  {isCurrent
                                    ? 'Current stage'
                                    : completed
                                      ? 'Completed'
                                      : 'Upcoming'}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  <div className="grid gap-6 md:grid-cols-12">
                    <div className="md:col-span-7">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Items Ordered
                      </h3>
                      <ul className="mt-2.5 divide-y divide-slate-100">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between py-2 text-sm"
                          >
                            <span className="text-slate-700">
                              <strong className="font-bold text-slate-900">{item.quantity}×</strong>{' '}
                              {item.name}
                            </span>
                            <span className="font-semibold text-slate-900">
                              ${(item.unit_price * item.quantity).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 rounded-2xl bg-slate-50 p-4 md:col-span-5">
                      <div className="flex items-start gap-2 text-xs text-slate-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                        <div>
                          <p className="font-bold text-slate-800">Delivery Address</p>
                          <p>{order.delivery_address}</p>
                          <p className="mt-0.5 text-slate-500">{order.phone}</p>
                        </div>
                      </div>

                      <dl className="space-y-1 border-t border-slate-200 pt-2.5 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <dt>Subtotal</dt>
                          <dd>${order.subtotal.toFixed(2)}</dd>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <dt>Delivery fee</dt>
                          <dd>
                            {order.delivery_fee === 0 ? 'FREE' : `$${order.delivery_fee.toFixed(2)}`}
                          </dd>
                        </div>
                        <div className="flex justify-between pt-1 text-sm font-extrabold text-slate-900">
                          <dt>Total Paid</dt>
                          <dd>${order.total.toFixed(2)}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
