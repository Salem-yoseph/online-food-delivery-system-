import { useCallback, useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { HeroBanner } from './components/HeroBanner';
import { Navbar, type AppView } from './components/Navbar';
import { OrderHistoryView } from './components/OrderHistoryView';
import { RestaurantCard } from './components/RestaurantCard';
import { RestaurantDetailModal } from './components/RestaurantDetailModal';
import { RestaurantFilters } from './components/RestaurantFilters';
import { ToastContainer } from './components/ToastContainer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { restaurantsApi } from './services/api';
import type { Restaurant } from './types';

function QuickBiteShell() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeView, setActiveView] = useState<AppView>('explore');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(true);
  const [restaurantsError, setRestaurantsError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  const [selectedRestaurantId, setSelectedRestaurantId] = useState<number | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const fetchRestaurants = useCallback(async () => {
    setIsLoadingRestaurants(true);
    setRestaurantsError(null);
    try {
      const data = await restaurantsApi.list({
        search: debouncedSearch,
        cuisine: selectedCuisine,
        featured: featuredOnly,
        sort: sortBy,
      });
      setRestaurants(data.restaurants);
      setCuisines(data.cuisines);
    } catch (err) {
      setRestaurantsError(
        err instanceof Error ? err.message : 'Unable to load restaurants from API.'
      );
    } finally {
      setIsLoadingRestaurants(false);
    }
  }, [debouncedSearch, selectedCuisine, featuredOnly, sortBy]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleCheckoutRequest = () => {
    setIsCartOpen(false);
    if (!user) {
      setPendingCheckoutAfterAuth(true);
      setIsAuthOpen(true);
      showToast({
        variant: 'info',
        title: 'Sign in required',
        description: 'Please sign in or create an account to complete your order.',
      });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleAuthSuccess = () => {
    if (pendingCheckoutAfterAuth) {
      setPendingCheckoutAfterAuth(false);
      setIsCheckoutOpen(true);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCuisine('All');
    setFeaturedOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeView === 'explore' ? (
          <div className="space-y-8">
            <HeroBanner
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalRestaurants={restaurants.length}
            />

            <RestaurantFilters
              cuisines={cuisines}
              selectedCuisine={selectedCuisine}
              onSelectCuisine={setSelectedCuisine}
              featuredOnly={featuredOnly}
              onToggleFeatured={() => setFeaturedOnly((prev) => !prev)}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            {restaurantsError ? (
              <div
                role="alert"
                className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm"
              >
                <p className="text-base font-bold text-red-700">Failed to load restaurants</p>
                <p className="mt-1 text-sm text-slate-600">{restaurantsError}</p>
                <button
                  type="button"
                  onClick={fetchRestaurants}
                  className="mt-4 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600"
                >
                  Try Again
                </button>
              </div>
            ) : isLoadingRestaurants ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : restaurants.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <UtensilsCrossed className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  No restaurants match your filters
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Try clearing your search or choosing a different cuisine category.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <section aria-label="Restaurants">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                    {selectedCuisine === 'All' ? 'All Restaurants' : `${selectedCuisine} Kitchens`}
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    Showing {restaurants.length} {restaurants.length === 1 ? 'place' : 'places'}
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {restaurants.map((restaurant) => (
                    <RestaurantCard
                      key={restaurant.id}
                      restaurant={restaurant}
                      onSelect={(r) => setSelectedRestaurantId(r.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <OrderHistoryView
            onOpenAuth={() => setIsAuthOpen(true)}
            onExploreRestaurants={() => setActiveView('explore')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          QuickBite Full-Stack Food Delivery System • React + TypeScript + Express + SQLite
        </div>
      </footer>

      <RestaurantDetailModal
        restaurantId={selectedRestaurantId}
        onClose={() => setSelectedRestaurantId(null)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckoutRequest}
      />

      <CheckoutModal
        open={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderCreated={() => {
          setIsCheckoutOpen(false);
          setActiveView('orders');
        }}
      />

      <AuthModal
        open={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingCheckoutAfterAuth(false);
        }}
        onAuthenticated={handleAuthSuccess}
      />

      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <QuickBiteShell />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
