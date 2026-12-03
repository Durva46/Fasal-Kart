import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Zap,
  Store,
  ShieldCheck,
  Truck,
  CheckCircle2,
  ZoomIn,
  Sprout,
  MessageSquarePlus,
} from 'lucide-react';
import allProducts from '../data/products.json';
import { useCart } from '../hooks/useCart';
import {
  PageTransition,
  Button,
  Badge,
  Card,
  Input,
  SectionHeading,
} from '../components';

const EXTRA_GALLERY_BY_CATEGORY = {
  Seeds: [
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80',
  ],
  Fertilizers: [
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=800&q=80',
  ],
  Pesticides: [
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80',
  ],
  Tools: [
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
  ],
  Equipment: [
    'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80',
  ],
};

const BASE_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Mahesh Deshmukh',
    village: 'Niphad, Nashik',
    rating: 5,
    date: '14 days ago',
    comment:
      'Genuine sealed batch arrived right on time. Quality matched what our local Krishi Kendra recommended.',
  },
  {
    id: 'rev-2',
    author: 'Prakash Patidar',
    village: 'Dewas, MP',
    rating: 5,
    date: '1 month ago',
    comment:
      'Very good packing and clear usage instructions in Hindi & English. Better pricing than local retail.',
  },
  {
    id: 'rev-3',
    author: 'Sukhdev Singh',
    village: 'Moga, Punjab',
    rating: 4,
    date: '2 months ago',
    comment:
      'Strong results across 4 acres. Delivery van reached our village collection point within 3 days.',
  },
];

/**
 * Product Details page with interactive zoom gallery, quantity stepper,
 * seller details, farmer reviews, and related products.
 */
export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, openDrawer } = useCart();

  const product = useMemo(
    () => allProducts.find((item) => item.id === id) || allProducts[0],
    [id]
  );

  const gallery = useMemo(() => {
    const extras = EXTRA_GALLERY_BY_CATEGORY[product.category] || [];
    const list = [product.image, ...extras.filter((img) => img !== product.image)];
    return list.slice(0, 4);
  }, [product]);

  const relatedProducts = useMemo(
    () =>
      allProducts
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4),
    [product]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState(BASE_REVIEWS);
  const [reviewName, setReviewName] = useState('');
  const [reviewVillage, setReviewVillage] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    setActiveImageIdx(0);
    setIsZoomed(false);
    setQty(1);
  }, [id]);

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleAddToCart = () => {
    addItem(product, qty);
    openDrawer();
  };

  const handleBuyNow = () => {
    addItem(product, qty);
    navigate('/checkout');
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: reviewName.trim(),
        village: reviewVillage.trim() || 'Verified Kisan',
        rating: reviewRating,
        date: 'Just now',
        comment: reviewText.trim(),
      },
      ...prev,
    ]);
    setReviewName('');
    setReviewVillage('');
    setReviewText('');
    setReviewRating(5);
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-soil/75">
          <Link to="/" className="hover:text-deep transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/marketplace" className="hover:text-deep transition-colors">
            Marketplace
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link
            to={`/marketplace?category=${product.category}`}
            className="hover:text-deep transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="font-semibold text-deep truncate max-w-[220px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Image Gallery with Zoom */}
          <div className="lg:col-span-6 space-y-4">
            <div
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setIsZoomed((prev) => !prev)}
              className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-card border border-soil/10 shadow-soft cursor-zoom-in select-none"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={gallery[activeImageIdx]}
                  src={gallery[activeImageIdx]}
                  alt={product.name}
                  initial={{ opacity: 0.4 }}
                  animate={{
                    opacity: 1,
                    scale: isZoomed ? 1.85 : 1,
                  }}
                  transition={{ duration: 0.25 }}
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-deep font-heading text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm pointer-events-none">
                <ZoomIn className="w-4 h-4 text-fresh-dark" />
                <span>{isZoomed ? 'Zoomed (Move / Tap)' : 'Hover or Tap to Zoom'}</span>
              </div>

              {discountPct > 0 && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-deep text-white font-heading text-xs font-bold shadow-sm">
                  Save {discountPct}%
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, idx) => {
                const active = idx === activeImageIdx;
                return (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={[
                      'relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-card',
                      active
                        ? 'border-deep ring-2 ring-fresh/30 shadow-soft'
                        : 'border-soil/10 opacity-75 hover:opacity-100',
                    ].join(' ')}
                  >
                    <img
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Product Info & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="green" icon={<Sprout className="w-3.5 h-3.5" />}>
                  {product.category}
                </Badge>
                {product.tag && <Badge variant="gold">{product.tag}</Badge>}
                <Badge variant={product.stock > 12 ? 'cream' : 'danger'}>
                  {product.stock > 0
                    ? `In Stock · ${product.stock} available`
                    : 'Out of Stock'}
                </Badge>
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-deep leading-tight">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-harvest/20 text-soil-dark font-heading text-sm font-bold">
                  <Star className="w-4 h-4 fill-harvest text-harvest" />
                  <span>{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-soil/75">
                  {product.reviews + reviews.length - BASE_REVIEWS.length} farmer
                  reviews
                </span>
              </div>
            </div>

            {/* Price Block */}
            <Card variant="cream" padding="md">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-heading text-3xl sm:text-4xl font-extrabold text-deep tabular-nums">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.mrp > product.price && (
                  <span className="text-lg text-soil/50 line-through tabular-nums">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-sm font-medium text-soil/80">
                  / {product.unit}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-fresh-dark font-semibold">
                Inclusive of all taxes · Free village delivery on orders above ₹1,500
              </p>
            </Card>

            <p className="text-base text-soil/85 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity & Action Buttons */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-heading text-sm font-bold text-deep">
                  Quantity:
                </span>
                <div className="inline-flex items-center rounded-2xl bg-card border-2 border-soil/15 p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="min-h-[42px] min-w-[42px] rounded-xl hover:bg-cream-warm text-deep inline-flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-heading text-lg font-bold text-deep tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(product.stock || 99, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="min-h-[42px] min-w-[42px] rounded-xl hover:bg-cream-warm text-deep inline-flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm font-semibold text-soil/75 tabular-nums">
                  Total: ₹{(product.price * qty).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  leftIcon={<ShoppingCart className="w-5 h-5" />}
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  leftIcon={<Zap className="w-5 h-5" />}
                  onClick={handleBuyNow}
                >
                  Buy Now
                </Button>
              </div>
            </div>

            {/* Seller & Trust Info Card */}
            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-deep/10 text-deep flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-soil/70 font-medium">
                      Verified Agri-Seller
                    </p>
                    <p className="font-heading text-base font-bold text-deep">
                      {product.seller}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="green"
                  size="sm"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                >
                  KYC Verified
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-soil/10 text-xs sm:text-sm text-soil/80">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-fresh-dark shrink-0" />
                  <span>2–4 day village doorstep delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-harvest-dark shrink-0" />
                  <span>100% genuine sealed batch guarantee</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Farmer Reviews Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-soil/10">
          <div className="lg:col-span-7 space-y-5">
            <SectionHeading
              eyebrow="Verified Reviews"
              title="What Fellow Farmers Say"
              animate={false}
            />

            <div className="space-y-4">
              {reviews.map((rev) => (
                <Card key={rev.id} padding="md">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                      <p className="font-heading text-base font-bold text-deep">
                        {rev.author}
                      </p>
                      <p className="text-xs text-soil/70">{rev.village}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5 text-harvest">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-harvest" />
                        ))}
                      </div>
                      <span className="text-xs text-soil/60">{rev.date}</span>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-soil/85 leading-relaxed">
                    {rev.comment}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          {/* Write a Review Form */}
          <div className="lg:col-span-5">
            <Card variant="cream" padding="lg">
              <h3 className="font-heading text-lg font-bold text-deep mb-1 flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-fresh-dark" />
                <span>Share Your Field Experience</span>
              </h3>
              <p className="text-sm text-soil/75 mb-5">
                Help fellow farmers pick the right inputs for their crops.
              </p>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <Input
                  label="Your Name"
                  placeholder="e.g. Suresh Yadav"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  required
                />
                <Input
                  label="Village / District"
                  placeholder="e.g. Baramati, Pune"
                  value={reviewVillage}
                  onChange={(e) => setReviewVillage(e.target.value)}
                />

                <div>
                  <label className="block font-heading text-sm font-semibold text-soil mb-2">
                    Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1.5 rounded-xl bg-card border border-soil/10 cursor-pointer"
                      >
                        <Star
                          className={[
                            'w-5 h-5',
                            star <= reviewRating
                              ? 'fill-harvest text-harvest'
                              : 'text-soil/25',
                          ].join(' ')}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  as="textarea"
                  rows={3}
                  label="Your Review"
                  placeholder="How did this product perform on your farm?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                />

                <Button type="submit" variant="primary" fullWidth>
                  Post Farmer Review
                </Button>
              </form>
            </Card>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-4 border-t border-soil/10">
            <SectionHeading
              eyebrow="More in This Category"
              title={`Related ${product.category}`}
              animate={false}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/product/${rel.id}`}
                  className="group bg-card rounded-3xl border border-soil/10 shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 overflow-hidden bg-cream-soft border-b border-soil/10">
                      <img
                        src={rel.image}
                        alt={rel.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-heading font-semibold text-fresh-dark uppercase">
                        {rel.category}
                      </p>
                      <h4 className="font-heading text-base font-bold text-deep mt-1 line-clamp-2 group-hover:text-fresh-dark transition-colors">
                        {rel.name}
                      </h4>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex items-center justify-between">
                    <span className="font-heading text-lg font-extrabold text-deep tabular-nums">
                      ₹{rel.price.toLocaleString('en-IN')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-soil">
                      <Star className="w-3.5 h-3.5 fill-harvest text-harvest" />
                      {rel.rating}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
}

export default ProductDetails;
