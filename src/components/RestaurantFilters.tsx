import { SlidersHorizontal, Sparkles } from 'lucide-react';

const GEBETA_CATEGORIES = [
  'All',
  'Traditional',
  'Fasting (Tsom)',
  'Tibs & Grill',
  'Coffee & Bakery',
  'Fast Food',
  'Juices',
];

interface RestaurantFiltersProps {
  selectedCuisine: string;
  onSelectCuisine: (cuisine: string) => void;
  featuredOnly: boolean;
  onToggleFeatured: () => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export function RestaurantFilters({
  selectedCuisine,
  onSelectCuisine,
  featuredOnly,
  onToggleFeatured,
  sortBy,
  onSortChange,
}: RestaurantFiltersProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
        {GEBETA_CATEGORIES.map((cuisine) => {
          const active = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              onClick={() => onSelectCuisine(cuisine)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                active
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
              }`}
            >
              {cuisine}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleFeatured}
          aria-pressed={featuredOnly}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            featuredOnly
              ? 'border-amber-300 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Featured Only</span>
        </button>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <label htmlFor="restaurant-sort" className="sr-only">
            Sort restaurants
          </label>
          <select
            id="restaurant-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="featured">Recommended</option>
            <option value="rating">Highest Rated</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
