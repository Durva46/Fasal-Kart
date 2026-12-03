import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart,
  Check,
  Sprout,
  FlaskConical,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import products from '../../data/products.json';
import { useCart } from '../../hooks/useCart';
import { SectionHeading } from '../ui/SectionHeading';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const CATEGORY_VISUALS = {
  Seeds: {
    icon: Sprout,
    gradient: 'from-harvest-50 via-cream-warm to-fresh-50',
    iconBg: 'bg-harvest/20 text-soil-dark',
  },
  Fertilizers: {
    icon: FlaskConical,
    gradient: 'from-fresh-50 via-deep-50 to-cream-warm',
    iconBg: 'bg-fresh/20 text-deep',
  },
  Equipment: {
    icon: Wrench,
    gradient: 'from-deep-50 via-cream-soft to-harvest-50',
    iconBg: 'bg-deep/15 text-deep',
  },
};

/**
 * Featured Products horizontal carousel supporting drag-scroll, snap, and arrow controls.
 */
export function FeaturedProductsSection() {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [scrollStartX, setScrollStartX] = useState(0);
  const [addedId, setAddedId] = useState(null);

  const { addItem } = useCart();

  const handleMouseDown = (e) => {
    if (!trackRef.current) return;
    setIsDragging(true);
    setDragStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollStartX(trackRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - dragStartX) * 1.4;
    trackRef.current.scrollLeft = scrollStartX - walk;
  };

  const stopDragging = () => setIsDragging(false);

  const scrollByCard = (direction) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: direction * 340,
      behavior: 'smooth',
    });
  };

  const handleAddToCart = (product) => {
    addItem(product, 1);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <SectionHeading
          eyebrow={t('home.featuredEyebrow')}
          title={t('home.featuredTitle')}
          subtitle="Drag horizontally or tap arrows to browse top-rated essentials delivered directly to your village."
        />

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous products"
            className="min-h-[46px] min-w-[46px] rounded-2xl bg-card border border-soil/15 text-deep hover:bg-deep hover:text-white inline-flex items-center justify-center shadow-sm transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next products"
            className="min-h-[46px] min-w-[46px] rounded-2xl bg-card border border-soil/15 text-deep hover:bg-deep hover:text-white inline-flex items-center justify-center shadow-sm transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <Link to="/marketplace" className="hidden sm:inline-flex">
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View All
            </Button>
          </Link>
        </div>
      </div>

      {/* Horizontal Drag & Snap Carousel */}
      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className={[
          'flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory select-none',
          isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab',
        ].join(' ')}
        style={{ scrollbarWidth: 'thin' }}
      >
        {products.slice(0, 8).map((product, index) => {
          const visual =
            CATEGORY_VISUALS[product.category] || CATEGORY_VISUALS.Seeds;
          const Icon = visual.icon;
          const isAdded = addedId === product.id;

          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              whileHover={{ y: -4 }}
              className="snap-start shrink-0 w-[290px] sm:w-[320px] bg-card rounded-3xl border border-soil/10 shadow-card hover:shadow-card-hover transition-shadow flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Visual Banner */}
                <div
                  className={`relative h-40 bg-gradient-to-br ${visual.gradient} p-5 flex items-center justify-center border-b border-soil/10`}
                >
                  <div className="absolute top-3.5 left-3.5">
                    <Badge variant={product.organic ? 'green' : 'gold'} size="sm">
                      {product.tag}
                    </Badge>
                  </div>
                  <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-xs font-semibold text-soil shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-harvest text-harvest" />
                    <span>{product.rating}</span>
                  </div>

                  <div
                    className={`w-20 h-20 rounded-3xl ${visual.iconBg} flex items-center justify-center shadow-soft`}
                  >
                    <Icon className="w-10 h-10" strokeWidth={1.9} />
                  </div>
                </div>

                {/* Details */}
                <div className="p-5">
                  <p className="text-xs font-heading font-semibold uppercase tracking-wider text-fresh-dark truncate">
                    {product.category} · {product.seller}
                  </p>
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-heading text-lg font-bold text-deep mt-1 line-clamp-2 hover:text-fresh-dark transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-soil/75 mt-1.5 line-clamp-2">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Price & Add CTA */}
              <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-xl font-bold text-deep">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-soil/50 line-through">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="text-xs text-soil/70">{product.unit}</span>
                </div>

                <Button
                  variant={isAdded ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => handleAddToCart(product)}
                  leftIcon={
                    isAdded ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <ShoppingCart className="w-4 h-4" />
                    )
                  }
                >
                  {isAdded ? 'Added!' : 'Add'}
                </Button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedProductsSection;
