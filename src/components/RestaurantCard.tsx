import { Clock, MapPin, Star, Utensils } from 'lucide-react';
import type { Restaurant } from '../types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (restaurant: Restaurant) => void;
}

export function RestaurantCard({ restaurant, onSelect }: RestaurantCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-slate-900/5">
      <button
        type="button"
        onClick={() => onSelect(restaurant)}
        className="flex h-full flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm backdrop-blur-sm">
              {restaurant.cuisine}
            </span>
            {restaurant.is_featured === 1 && (
              <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                Featured
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
              {restaurant.delivery_time}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 transition group-hover:text-brand-600">
              {restaurant.name}
            </h3>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">{restaurant.address}</span>
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Utensils className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              {restaurant.item_count ? `${restaurant.item_count} dishes available` : 'View full menu'}
            </span>
            <span className="text-xs font-bold text-brand-600 group-hover:underline">
              Order now →
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
