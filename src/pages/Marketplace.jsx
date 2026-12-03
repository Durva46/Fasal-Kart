import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Sprout,
} from 'lucide-react';
import allProducts from '../data/products.json';
import { useCart } from '../hooks/useCart';
import {
  PageTransition,
  SectionHeading,
  Input,
  Badge,
  Button,
} from '../components';
import {
  ProductCard,
  MarketplaceFilters,
  ProductSkeleton,
  EmptyMarketplaceState,
  FlyToCartLayer,
} from '../components/marketplace';

const CATEGORIES = [
  'All',
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Tools',
  'Equipment',
];

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

/**
 * Full-featured Agri-Marketplace page with category chips, instant search,
 * desktop sidebar / mobile bottom sheet filters, skeleton loaders, and fly-to-cart.
 */
export function Marketplace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const validInitialCat = CATEGORIES.includes(initialCat) ? initialCat : 'All';

  const [selectedCategory, setSelectedCategory] = useState(validInitialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(13000);
  const [minRating, setMinRating] = useState(0);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popularity');
  const [isLoading, setIsLoading] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [flights, setFlights] = useState([]);

  const { addItem } = useCart();

  // Keep category synced if URL query changes externally
  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  // Brief realistic skeleton loader state on mount & category change
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 380);
    return () => clearTimeout(timer);
  }, [selectedCategory]);

  // Lock body scroll when mobile filter bottom sheet is open
  useEffect(() => {
    if (!mobileSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileSheetOpen]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const resetFilters = () => {
    handleCategoryChange('All');
    setSearchQuery('');
    setMaxPrice(13000);
    setMinRating(0);
    setOrganicOnly(false);
    setSortBy('popularity');
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'All') count += 1;
    if (maxPrice < 13000) count += 1;
    if (minRating > 0) count += 1;
    if (organicOnly) count += 1;
    return count;
  }, [selectedCategory, maxPrice, minRating, organicOnly]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allProducts.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (item.price > maxPrice) return false;
      if (item.rating < minRating) return false;
      if (organicOnly && !item.organic) return false;
      if (q) {
        const haystack =
          `${item.name} ${item.category} ${item.seller} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.reviews - a.reviews;
    });
  }, [selectedCategory, maxPrice, minRating, organicOnly, searchQuery, sortBy]);

  // Trigger fly-to-cart arc animation toward #navbar-cart-icon
  const handleAddToCart = (product, buttonEl) => {
    addItem(product, 1);

    const cartEl = document.getElementById('navbar-cart-icon');
    if (!buttonEl || !cartEl) return;

    const startRect = buttonEl.getBoundingClientRect();
    const endRect = cartEl.getBoundingClientRect();

    const flightId = `${product.id}-${Date.now()}-${Math.random()}`;
    setFlights((prev) => [
      ...prev,
      {
        id: flightId,
        startX: startRect.left + startRect.width / 2,
        startY: startRect.top + startRect.height / 2,
        endX: endRect.left + endRect.width / 2,
        endY: endRect.top + endRect.height / 2,
      },
    ]);

    setTimeout(() => {
      setFlights((prev) => prev.filter((f) => f.id !== flightId));
    }, 680);
  };

  return (
    <PageTransition>
      <FlyToCartLayer flights={flights} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <SectionHeading
            eyebrow={t('marketplace.eyebrow')}
            title={t('marketplace.title')}
            subtitle={`Browse ${allProducts.length} verified agricultural essentials with direct village delivery.`}
            as="h1"
            animate={false}
          />

          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <Badge
              variant="green"
              icon={<Sprout className="w-3.5 h-3.5" />}
            >
              {filteredProducts.length} Products
            </Badge>
            {activeFilterCount > 0 && (
              <Badge variant="gold">
                {activeFilterCount} Filter{activeFilterCount > 1 ? 's' : ''} Active
              </Badge>
            )}
          </div>
        </div>

        {/* Category Chips with Animated Active Pill */}
        <div className="mb-6 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex items-center gap-2 bg-card/85 border border-soil/10 rounded-full p-1.5 shadow-sm">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={[
                    'relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-heading text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer',
                    active ? 'text-white' : 'text-soil hover:text-deep',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="marketplace-active-chip"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-deep shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + Sort + Mobile Filters Trigger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8 items-center">
          <div className="lg:col-span-7">
            <Input
              placeholder={t('marketplace.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-5 h-5 text-fresh-dark" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="p-1 rounded-full hover:bg-soil/10 text-soil cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null
              }
            />
          </div>

          <div className="lg:col-span-5 flex items-center gap-3">
            {/* Mobile Bottom Sheet Trigger */}
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden min-h-[50px] px-4 rounded-2xl bg-card border-2 border-soil/15 text-deep font-heading text-sm font-semibold inline-flex items-center gap-2 shadow-sm shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-fresh-dark" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-harvest text-soil-dark text-xs font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="relative flex-1">
              <ArrowUpDown
                aria-hidden="true"
                className="w-4 h-4 text-fresh-dark absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full min-h-[50px] pl-11 pr-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-heading text-sm font-semibold text-deep shadow-sm cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Content: Desktop Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-card rounded-3xl border border-soil/10 shadow-card p-6">
            <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-soil/10">
              <h3 className="font-heading text-base font-bold text-deep flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-fresh-dark" />
                <span>Filter Inputs</span>
              </h3>
              {activeFilterCount > 0 && (
                <Badge variant="gold" size="sm">
                  {activeFilterCount}
                </Badge>
              )}
            </div>

            <MarketplaceFilters
              categories={CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategoryChange}
              maxPrice={maxPrice}
              onChangeMaxPrice={setMaxPrice}
              minRating={minRating}
              onChangeMinRating={setMinRating}
              organicOnly={organicOnly}
              onToggleOrganic={() => setOrganicOnly((prev) => !prev)}
              onReset={resetFilters}
            />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <EmptyMarketplaceState onReset={resetFilters} />
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Filters */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-soil-dark/45 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-h-[85vh] bg-card rounded-t-4xl shadow-soft-lg border-t border-soil/10 flex flex-col overflow-hidden"
            >
              {/* Drag Handle & Header */}
              <div className="pt-3 pb-4 px-6 border-b border-soil/10 bg-cream-soft">
                <div className="w-12 h-1.5 rounded-full bg-soil/20 mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-deep flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-fresh-dark" />
                    <span>Filter Products</span>
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMobileSheetOpen(false)}
                    aria-label="Close filters"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Scrollable Filter Body */}
              <div className="p-6 overflow-y-auto">
                <MarketplaceFilters
                  categories={CATEGORIES}
                  selectedCategory={selectedCategory}
                  onSelectCategory={handleCategoryChange}
                  maxPrice={maxPrice}
                  onChangeMaxPrice={setMaxPrice}
                  minRating={minRating}
                  onChangeMinRating={setMinRating}
                  organicOnly={organicOnly}
                  onToggleOrganic={() => setOrganicOnly((prev) => !prev)}
                  onReset={resetFilters}
                  onCloseMobile={() => setMobileSheetOpen(false)}
                  isMobile
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default Marketplace;
