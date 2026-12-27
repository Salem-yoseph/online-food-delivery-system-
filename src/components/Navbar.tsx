import { ClipboardList, LogOut, ShoppingBag, Store, User as UserIcon, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatETB } from '../utils/format';

export type AppView = 'explore' | 'orders';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

export function Navbar({ activeView, onChangeView, onOpenCart, onOpenAuth }: NavbarProps) {
  const { user, logout } = useAuth();
  const { itemCount, subtotal } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onChangeView('explore')}
          className="flex items-center gap-2.5 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-rose-500 text-white shadow-md shadow-brand-500/25">
            <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="flex items-baseline gap-1.5 text-lg font-extrabold tracking-tight text-slate-900">
              <span>Gebeta</span>
              <span className="text-base font-bold text-brand-600">ገበታ</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Addis Ababa Kitchens, Delivered
            </span>
          </div>
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeView('explore')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              activeView === 'explore'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            <span>Explore</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeView('orders')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              activeView === 'orders'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Orders</span>
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <ShoppingBag className="h-4 w-4 text-brand-400" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-xs font-bold text-white">
              {itemCount}
            </span>
            {itemCount > 0 && (
              <span className="hidden border-l border-slate-700 pl-2 text-xs font-medium text-slate-300 md:inline">
                {formatETB(subtotal)}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 lg:flex">
                <UserIcon className="h-4 w-4 text-brand-600" aria-hidden="true" />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                  <p className="text-[11px] text-slate-500">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              <UserIcon className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
