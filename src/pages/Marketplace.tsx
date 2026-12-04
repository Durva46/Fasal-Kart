import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import productsData from '../data/products.json';
import { useCart } from '../hooks';
import { EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Display,
  Body,
  Label,
  Button,
  Select,
  Drawer,
  Skeleton,
} from '../components';
import { MarketplaceFilterPanel } from '../components/marketplace/MarketplaceFilterPanel';
import {
  ProductCard,
  type MarketplaceProduct,
} from '../components/marketplace/ProductCard';

const CATEGORIES = [
  'All',
  'Seeds',
  'Fertilizers',
  'Crop Protection',
  'Tools',
  'Equipment',
] as const;

/**
 * Editorial Marketplace page with sticky category underline tabs, keyboard-enabled search,
 * desktop filter column / mobile side drawer, staggered grid, skeletons, and typography-only empty state.
 */
export function Marketplace() {
  const { t } = useTranslation();
  const products = productsData as MarketplaceProduct[];
  const { addItem, openDrawer } = useCart();

  const sortOptions = useMemo(
    () => [
      { value: 'featured', label: t('marketplace.sortFeatured') },
      { value: 'price-asc', label: t('marketplace.sortPriceAsc') },
      { value: 'price-desc', label: t('marketplace.sortPriceDesc') },
      { value: 'rating', label: t('marketplace.sortRating') },
    ],
    [t]
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const resolveCategoryParam = (raw: string | null): string => {
    if (!raw) return 'All';
    const match = CATEGORIES.find(
      (cat) => cat.toLowerCase() === raw.trim().toLowerCase()
    );
    return match ?? 'All';
  };

  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    resolveCategoryParam(searchParams.get('category'))
  );

  useEffect(() => {
    const paramCat = resolveCategoryParam(searchParams.get('category'));
    if (searchParams.has('category') && paramCat !== selectedCategory) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams, selectedCategory]);
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(13000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Brief realistic skeleton state on mount & category change
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 320);
    return () => clearTimeout(timer);
  }, [selectedCategory]);

  // Press "/" to focus search input; Escape to clear or blur
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (maxPrice < 13000) count += 1;
    if (minRating > 0) count += 1;
    if (inStockOnly) count += 1;
    return count;
  }, [maxPrice, minRating, inStockOnly]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (item.price > maxPrice) return false;
      if (item.rating < minRating) return false;
      if (inStockOnly && item.stock <= 0) return false;
      if (q) {
        const hay =
          `${item.name} ${item.category} ${item.seller} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return filtered;
  }, [products, selectedCategory, maxPrice, minRating, inStockOnly, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setMaxPrice(13000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('featured');
  };

  const handleQuickAdd = (product: MarketplaceProduct) => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
      },
      1
    );
    openDrawer();
  };

  return (
    <PageTransition>
      {/* Page Header */}
      <section className="pt-28 lg:pt-36 pb-10 bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid items-end gap-y-6">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <Label accent>{t('marketplace.eyebrow')}</Label>
              <Display size="xl">{t('pages.marketplace')}</Display>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-col sm:flex-row lg:flex-col lg:items-end justify-between gap-2">
              <p className="font-display text-2xl text-ink-900 tabular-nums">
                {filteredProducts.length}{' '}
                <span className="font-sans text-sm text-stone-500">
                  {t('marketplace.listingsSuffix', { total: products.length })}
                </span>
              </p>
              <Body size="sm" className="lg:text-right">
                {t('marketplace.subtitle')}
              </Body>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Filter Bar: Category Tabs + Search + Sort */}
      <div
        data-tour-id="tour-marketplace"
        className="sticky top-[62px] z-30 bg-ivory-50/90 backdrop-blur-md border-y border-ink-900/12"
      >
        <div className="editorial-container py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Quiet Text Tabs with Animated Underline */}
          <nav
            aria-label="Product categories"
            className="flex items-center gap-6 overflow-x-auto pb-1 lg:pb-0"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    const next = new URLSearchParams(searchParams);
                    if (category === 'All') next.delete('category');
                    else next.set('category', category);
                    setSearchParams(next, { replace: true });
                  }}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'relative py-2 font-sans text-sm whitespace-nowrap transition-colors duration-300 cursor-pointer shrink-0',
                    active
                      ? 'text-forest-900 font-medium'
                      : 'text-stone-500 hover:text-ink-900'
                  )}
                >
                  <span>
                    {t(`marketplace.categories.${category}`, {
                      defaultValue: category,
                    })}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="marketplace-tab-underline"
                      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-forest-900"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Search, Mobile Drawer Trigger & Sort */}
          <div className="flex items-center gap-3">
            {/* Instant Search with Keyboard Shortcuts */}
            <div className="relative flex-1 sm:w-64 lg:w-72">
              <Search
                aria-hidden="true"
                strokeWidth={1.5}
                className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    if (searchQuery) {
                      setSearchQuery('');
                    } else {
                      e.currentTarget.blur();
                    }
                  }
                }}
                placeholder={t('marketplace.searchPlaceholder')}
                aria-label="Search marketplace products"
                className="w-full min-h-[42px] pl-10 pr-12 py-2 rounded-pill bg-transparent border border-ink-900/20 focus:border-forest-900 focus:outline-none font-sans text-sm text-ink-900 placeholder:text-stone-500/70 transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-ink-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center justify-center absolute right-3.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-sans text-stone-500 border border-ink-900/15 rounded-[4px]"
                >
                  /
                </kbd>
              )}
            </div>

            {/* Mobile Filter Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden min-h-[42px] px-4 rounded-pill border border-ink-900/20 hover:border-forest-900 text-xs font-medium text-ink-900 inline-flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t('common.filters')}</span>
              {activeFilterCount > 0 && (
                <span className="text-ochre-500 tabular-nums">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            {/* Sort Select */}
            <div className="hidden sm:block w-48">
              <Select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={sortOptions}
                className="min-h-[42px] py-1.5 rounded-pill"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Filters Column + Product Grid */}
      <section className="py-12 lg:py-16 bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid gap-y-10 items-start">
            {/* Desktop Filters Sidebar */}
            <aside
              aria-label="Product filters"
              className="hidden lg:block lg:col-span-3 sticky top-36 pr-6 border-r border-ink-900/12"
            >
              <div className="flex items-center justify-between mb-6">
                <Label accent>{t('marketplace.refineLabel')}</Label>
                {activeFilterCount > 0 && (
                  <span className="text-xs text-stone-500 tabular-nums">
                    {activeFilterCount} {t('common.active')}
                  </span>
                )}
              </div>

              <MarketplaceFilterPanel
                maxPrice={maxPrice}
                onChangeMaxPrice={setMaxPrice}
                minRating={minRating}
                onChangeMinRating={setMinRating}
                inStockOnly={inStockOnly}
                onChangeInStockOnly={setInStockOnly}
                onReset={resetFilters}
              />
            </aside>

            {/* Product Grid / Skeleton / Empty State */}
            <div className="col-span-12 lg:col-span-9">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} variant="card" />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                /* Refined Typography-Only Empty State */
                <div className="py-20 lg:py-28 border-t border-b border-ink-900/12 max-w-xl">
                  <Label className="mb-4">{t('marketplace.emptyEyebrow')}</Label>
                  <h2 className="font-display text-3xl sm:text-4xl text-ink-900 tracking-tight leading-tight">
                    {t('marketplace.emptyTitle')}
                  </h2>
                  <Body className="mt-4">
                    {t('marketplace.emptyBody')}
                  </Body>
                  <div className="mt-6">
                    <Button variant="text" onClick={resetFilters}>
                      {t('common.resetFilters')}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filters Side Drawer */}
      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        side="right"
        eyebrow={t('marketplace.drawerEyebrow')}
        title={t('marketplace.drawerTitle')}
      >
        <div className="space-y-8">
          <div className="sm:hidden pb-6 border-b border-ink-900/12">
            <Select
              label={t('marketplace.sortBy')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={sortOptions}
            />
          </div>

          <MarketplaceFilterPanel
            maxPrice={maxPrice}
            onChangeMaxPrice={setMaxPrice}
            minRating={minRating}
            onChangeMinRating={setMinRating}
            inStockOnly={inStockOnly}
            onChangeInStockOnly={setInStockOnly}
            onReset={resetFilters}
            onCloseMobile={() => setMobileFiltersOpen(false)}
            isMobile
          />
        </div>
      </Drawer>
    </PageTransition>
  );
}

export default Marketplace;
