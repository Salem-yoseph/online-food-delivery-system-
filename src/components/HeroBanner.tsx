import { Clock, MapPin, Search, Sparkles, Truck } from 'lucide-react';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalRestaurants: number;
}

export function HeroBanner({ searchQuery, onSearchChange, totalRestaurants }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
      />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-200">
            <Sparkles className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
            Free delivery on orders 800 ETB+ in Addis Ababa
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Authentic Addis flavors on your <span className="text-brand-400">Gebeta (ገበታ)</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Order Doro Wat, Kitfo, Beyaynetu, Shekla Tibs, and Tomoca Bunna from Bole, Piassa, and Kazanchis—tracked live on the Addis Ababa map.
          </p>

          <div className="mt-6 max-w-xl">
            <label htmlFor="hero-restaurant-search" className="sr-only">
              Search Addis Ababa restaurants, cuisines, or dishes
            </label>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" aria-hidden="true" />
              <input
                id="hero-restaurant-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search kitchens or dishes (e.g. Doro Wat, Kitfo, Tibs, Bole)..."
                className="w-full rounded-2xl border border-white/15 bg-white/10 py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-400 backdrop-blur-sm transition focus:border-brand-400 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-400/40"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/20 text-brand-400">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">15–35 min delivery</p>
              <p className="text-xs text-slate-400">Bole, Kazanchis, Piassa & CMC</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">Live Addis GPS Tracking</p>
              <p className="text-xs text-slate-400">{totalRestaurants} verified Addis kitchens open</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm sm:col-span-1">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">Telebirr & CBE Birr Ready</p>
              <p className="text-xs text-slate-400">Server-verified ETB checkout</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
