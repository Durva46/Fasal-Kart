import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Star,
  ShoppingCart,
  Check,
  Store,
  Sprout,
  FlaskConical,
  ShieldAlert,
  Hammer,
  Tractor,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const CATEGORY_FALLBACK = {
  Seeds: {
    icon: Sprout,
    bg: 'from-harvest-50 via-cream-warm to-fresh-50',
    iconClass: 'text-deep bg-harvest/25',
  },
  Fertilizers: {
    icon: FlaskConical,
    bg: 'from-fresh-50 via-deep-50 to-cream-warm',
    iconClass: 'text-deep bg-fresh/20',
  },
  Pesticides: {
    icon: ShieldAlert,
    bg: 'from-cream-warm via-harvest-50 to-fresh-50',
    iconClass: 'text-soil-dark bg-harvest/20',
  },
  Tools: {
    icon: Hammer,
    bg: 'from-soil-50 via-cream-soft to-harvest-50',
    iconClass: 'text-soil bg-soil/10',
  },
  Equipment: {
    icon: Tractor,
    bg: 'from-deep-50 via-cream-soft to-fresh-50',
    iconClass: 'text-deep bg-deep/15',
  },
};

/**
 * Marketplace product card with image fallback, stock status, hover lift, and fly-to-cart trigger.
 */
export function ProductCard({ product, index, onAddToCart }) {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const fallback =
    CATEGORY_FALLBACK[product.category] || CATEGORY_FALLBACK.Seeds;
  const FallbackIcon = fallback.icon;

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const isLowStock = product.stock <= 12;

  const handleAdd = (e) => {
    onAddToCart?.(product, e.currentTarget);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.035, 0.28) }}
      whileHover={{ y: -6 }}
      className="group bg-card rounded-3xl border border-soil/10 shadow-card hover:shadow-card-hover transition-shadow duration-300 flex flex-col justify-between overflow-hidden will-change-transform"
    >
      <div>
        {/* Image / Visual Header */}
        <Link
          to={`/product/${product.id}`}
          className="block relative h-44 sm:h-48 overflow-hidden bg-cream-soft border-b border-soil/10"
        >
          {!imgError && product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${fallback.bg} flex items-center justify-center`}
            >
              <div
                className={`w-20 h-20 rounded-3xl ${fallback.iconClass} flex items-center justify-center shadow-soft`}
              >
                <FallbackIcon className="w-10 h-10" strokeWidth={1.9} />
              </div>
            </div>
          )}

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.tag && (
              <Badge
                variant={product.organic ? 'green' : 'gold'}
                size="sm"
                className="shadow-sm backdrop-blur-sm"
              >
                {product.tag}
              </Badge>
            )}
            {discountPct > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-bold bg-deep text-white shadow-sm">
                {discountPct}% OFF
              </span>
            )}
          </div>

          {/* Top Right Rating */}
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-xs font-heading font-bold text-deep shadow-sm">
            <Star className="w-3.5 h-3.5 fill-harvest text-harvest" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </Link>

        {/* Body */}
        <div className="p-5 pb-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-heading font-semibold uppercase tracking-wider text-fresh-dark">
              {product.category}
            </span>
            <span
              className={[
                'text-xs font-medium px-2 py-0.5 rounded-full',
                isLowStock
                  ? 'bg-harvest/20 text-soil-dark'
                  : 'bg-fresh/10 text-deep',
              ].join(' ')}
            >
              {isLowStock ? `Only ${product.stock} left` : `In Stock (${product.stock})`}
            </span>
          </div>

          <Link to={`/product/${product.id}`}>
            <h3 className="font-heading text-base sm:text-lg font-bold text-deep leading-snug line-clamp-2 group-hover:text-fresh-dark transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 text-xs sm:text-sm text-soil/75 line-clamp-2">
            {product.description}
          </p>

          <p className="mt-3 text-xs text-soil/70 inline-flex items-center gap-1.5 truncate max-w-full">
            <Store className="w-3.5 h-3.5 text-soil/60 shrink-0" />
            <span className="truncate">{product.seller}</span>
          </p>
        </div>
      </div>

      {/* Price & Add to Cart Footer */}
      <div className="px-5 pb-5 pt-3 border-t border-soil/10 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-xl font-extrabold text-deep tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-soil/45 line-through tabular-nums">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span className="text-xs text-soil/70">{product.unit}</span>
        </div>

        <Button
          variant={justAdded ? 'secondary' : 'primary'}
          size="sm"
          onClick={handleAdd}
          leftIcon={
            justAdded ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )
          }
        >
          {justAdded ? 'Added!' : 'Add to Cart'}
        </Button>
      </div>
    </motion.article>
  );
}

export default ProductCard;
