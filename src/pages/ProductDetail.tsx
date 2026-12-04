import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, Star, ZoomIn } from 'lucide-react';
import productsData from '../data/products.json';
import { useCart, useLowDataMode } from '../hooks';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Heading,
  Body,
  Label,
  Button,
  Input,
  Badge,
} from '../components';
import {
  ProductCard,
  type MarketplaceProduct,
} from '../components/marketplace/ProductCard';

const CATEGORY_GALLERY: Record<string, string[]> = {
  Seeds: [
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1000&q=85',
  ],
  Fertilizers: [
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1000&q=85',
  ],
  'Crop Protection': [
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1000&q=85',
  ],
  Tools: [
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85',
  ],
  Equipment: [
    'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=1000&q=85',
  ],
};

interface ReviewItem {
  id: string;
  author: string;
  village: string;
  rating: number;
  date: string;
  comment: string;
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Mahesh Deshmukh',
    village: 'Niphad, Nashik',
    rating: 5,
    date: '14 days ago',
    comment:
      'Sealed cooperative batch arrived within three days. Field germination matched the stated lab certificate.',
  },
  {
    id: 'rev-2',
    author: 'Prakash Patidar',
    village: 'Dewas, Madhya Pradesh',
    rating: 5,
    date: '1 month ago',
    comment:
      'Clear dosage documentation and fair institutional pricing compared with local retail counters.',
  },
];

/**
 * Editorial Product Detail page with zoomable image gallery, sticky purchase panel,
 * specification table, farmer reviews, and related products.
 */
export function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const { addItem, openDrawer } = useCart();

  const allProducts = productsData as MarketplaceProduct[];

  const product = useMemo(
    () => allProducts.find((item) => item.id === id) || allProducts[0],
    [allProducts, id]
  );

  const gallery = useMemo(() => {
    const extras = CATEGORY_GALLERY[product.category] || [];
    return [product.image, ...extras.filter((src) => src !== product.image)].slice(0, 4);
  }, [product]);

  const related = useMemo(
    () =>
      allProducts
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 3),
    [allProducts, product]
  );

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [author, setAuthor] = useState('');
  const [village, setVillage] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    setActiveImgIdx(0);
    setIsZoomed(false);
    setQty(1);
  }, [id]);

  const outOfStock = product.stock <= 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
      },
      qty
    );
    openDrawer();
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
      },
      qty
    );
    navigate('/checkout');
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: author.trim(),
        village: village.trim() || 'Verified Grower',
        rating: 5,
        date: 'Just now',
        comment: comment.trim(),
      },
      ...prev,
    ]);
    setAuthor('');
    setVillage('');
    setComment('');
  };

  const categoryLabel = t(`marketplace.categories.${product.category}`, {
    defaultValue: product.category,
  });

  const specs = [
    { label: t('product.specSku'), value: product.id.toUpperCase() },
    { label: t('product.specCategory'), value: categoryLabel },
    { label: t('product.specUnit'), value: product.unit },
    { label: t('product.specSeller'), value: product.seller },
    {
      label: t('product.specAvailability'),
      value: outOfStock
        ? t('common.outOfStock')
        : t('product.specStockReady', { count: product.stock }),
    },
    {
      label: t('product.specDispatch'),
      value: t('product.specDispatchWindow'),
    },
  ];

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container space-y-20 lg:space-y-28">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-stone-500 pb-6 border-b border-ink-900/12"
          >
            <Link to="/marketplace" className="hover:text-ink-900 transition-colors">
              {t('nav.marketplace')}
            </Link>
            <span>/</span>
            <span>{categoryLabel}</span>
            <span>/</span>
            <span className="text-ink-900 font-medium">{product.name}</span>
          </nav>

          {/* Top Split: Gallery + Sticky Purchase Panel */}
          <div className="editorial-grid gap-y-12 items-start">
            {/* Left Column: Gallery, Specs, Reviews */}
            <div className="col-span-12 lg:col-span-7 space-y-16">
              {/* Gallery with Smooth Zoom */}
              <div className="space-y-4">
                <div
                  onMouseEnter={() => setIsZoomed(true)}
                  onMouseLeave={() => setIsZoomed(false)}
                  onMouseMove={handleMouseMove}
                  onClick={() => setIsZoomed((z) => !z)}
                  className="relative aspect-[4/3] w-full rounded-card overflow-hidden border border-ink-900/12 bg-sage-300/20 cursor-zoom-in select-none"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={gallery[activeImgIdx]}
                      {...getOptimizedImageProps(gallery[activeImgIdx], {
                        isLowData,
                        widthNormal: 1000,
                        widthLow: 440,
                        sizes: '(max-width: 1024px) 100vw, 55vw',
                      })}
                      alt={product.name}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.4 }}
                      animate={{
                        opacity: 1,
                        scale: isZoomed && !shouldReduceMotion ? 1.65 : 1,
                      }}
                      transition={{
                        duration: EDITORIAL_DURATION.fast,
                        ease: EDITORIAL_EASE,
                      }}
                      style={{
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  <span className="pointer-events-none absolute bottom-4 right-4 px-3 py-1.5 rounded-[4px] bg-ivory-50/95 border border-ink-900/15 font-sans text-[11px] uppercase tracking-[0.1em] text-ink-900 inline-flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {isZoomed ? t('product.zoomActive') : t('product.hoverToZoom')}
                    </span>
                  </span>
                </div>

                {/* Thumbnails */}
                <div className="grid grid-cols-4 gap-3">
                  {gallery.map((src, idx) => {
                    const active = idx === activeImgIdx;
                    return (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => setActiveImgIdx(idx)}
                        aria-label={`View gallery frame ${idx + 1}`}
                        className={cn(
                          'aspect-[4/3] rounded-[8px] overflow-hidden border transition-all duration-300 cursor-pointer',
                          active
                            ? 'border-forest-900 ring-1 ring-forest-900'
                            : 'border-ink-900/15 opacity-65 hover:opacity-100'
                        )}
                      >
                        <img
                          {...getOptimizedImageProps(src, {
                            isLowData,
                            widthNormal: 240,
                            widthLow: 120,
                            sizes: '120px',
                          })}
                          alt={`${product.name} view ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specification Table */}
              <section className="space-y-6 pt-8 border-t border-ink-900/12">
                <Label accent>{t('product.specsHeading')}</Label>
                <div className="divide-y divide-ink-900/12 border-y border-ink-900/12">
                  {specs.map((row) => (
                    <div
                      key={row.label}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <span className="text-stone-500">{row.label}</span>
                      <span className="font-medium text-ink-900">{row.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Grower Reviews */}
              <section className="space-y-8 pt-8 border-t border-ink-900/12">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="space-y-2">
                    <Label accent>{t('product.reviewsEyebrow')}</Label>
                    <Heading size="md">
                      {t('product.reviewsHeading')} ({reviews.length})
                    </Heading>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-900 tabular-nums">
                    <Star className="w-4 h-4 text-ochre-500 fill-ochre-500" strokeWidth={1.5} />
                    <span>{product.rating.toFixed(1)} / 5.0</span>
                  </div>
                </div>

                <div className="divide-y divide-ink-900/12 border-y border-ink-900/12">
                  {reviews.map((rev) => (
                    <article key={rev.id} className="py-6 space-y-2.5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-display text-lg text-ink-900">
                            {rev.author}
                          </p>
                          <p className="text-xs text-stone-500">{rev.village}</p>
                        </div>
                        <span className="text-xs text-stone-500">{rev.date}</span>
                      </div>
                      <Body size="sm" tone="ink">
                        {rev.comment}
                      </Body>
                    </article>
                  ))}
                </div>

                {/* Quiet Review Form */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="p-6 rounded-card border border-ink-900/12 space-y-4"
                >
                  <Label>{t('product.addReviewHeading')}</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={t('product.yourName')}
                      placeholder={t('product.yourNamePlaceholder')}
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      required
                    />
                    <Input
                      label={t('product.villageLabel')}
                      placeholder={t('product.villagePlaceholder')}
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                    />
                  </div>
                  <Input
                    as="textarea"
                    label={t('product.observationsLabel')}
                    placeholder={t('product.observationsPlaceholder')}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    {t('product.submitReview')}
                  </Button>
                </form>
              </section>
            </div>

            {/* Right Column: Sticky Purchase Panel */}
            <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-28 space-y-8">
              <div className="rounded-card border border-ink-900/12 bg-ivory-50 p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <Label accent>{categoryLabel}</Label>
                  <Badge tone={outOfStock ? 'neutral' : 'sage'} dot>
                    {outOfStock
                      ? t('common.outOfStock')
                      : t('product.inStockCount', { count: product.stock })}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <h1 className="font-display text-3xl sm:text-4xl text-ink-900 leading-[1.1] tracking-tight">
                    {product.name}
                  </h1>
                  <Body size="sm">{product.description}</Body>
                </div>

                <div className="pt-4 border-t border-ink-900/12 flex items-baseline gap-3">
                  <span className="font-display text-4xl text-ink-900 tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-stone-500">/ {product.unit}</span>
                </div>

                {/* Quantity Selector */}
                <div className="space-y-2">
                  <Label>{t('product.quantity')}</Label>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-pill border border-ink-900/20">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-11 h-11 inline-flex items-center justify-center text-ink-900 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <span className="w-10 text-center font-sans text-sm font-medium tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQty((q) => Math.min(product.stock || 1, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="w-11 h-11 inline-flex items-center justify-center text-ink-900 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>

                    <span className="font-sans text-sm text-stone-500 tabular-nums">
                      {t('product.totalLabel')}: ₹{(product.price * qty).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="space-y-3 pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={outOfStock}
                    onClick={handleAddToCart}
                  >
                    {outOfStock
                      ? t('product.currentlyUnavailable')
                      : t('common.addToCart')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full"
                    disabled={outOfStock}
                    onClick={handleBuyNow}
                  >
                    {t('product.buyNow')}
                  </Button>
                </div>

                {/* Seller Information */}
                <div className="pt-6 border-t border-ink-900/12 space-y-2">
                  <Label>{t('product.sellerInfo')}</Label>
                  <p className="font-display text-lg text-ink-900">
                    {product.seller}
                  </p>
                  <p className="text-xs text-stone-500 leading-[1.6]">
                    {t('product.sellerGuarantee')}
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <section className="pt-14 border-t border-ink-900/12 space-y-8">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-2">
                  <Label accent>{t('product.relatedEyebrow')}</Label>
                  <Heading size="md">
                    {t('product.relatedHeading', { category: categoryLabel })}
                  </Heading>
                </div>
                <Button variant="text" to="/marketplace">
                  {t('product.allProducts')}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((item, idx) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    index={idx}
                    onQuickAdd={(prod) => {
                      addItem(
                        {
                          id: prod.id,
                          name: prod.name,
                          price: prod.price,
                          unit: prod.unit,
                          image: prod.image,
                        },
                        1
                      );
                      openDrawer();
                    }}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

export default ProductDetail;
