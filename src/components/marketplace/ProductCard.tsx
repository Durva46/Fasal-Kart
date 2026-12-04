import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Star } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../../lib/motion';
import { getOptimizedImageProps } from '../../lib/imageOptimizer';
import { useLowDataMode } from '../../hooks/useLowDataMode';
import { cn } from '../../lib/cn';
import { Label } from '../ui/Typography';
import { Button } from '../ui/Button';

export interface MarketplaceProduct {
  id: string;
  name: string;
  price: number;
  unit: string;
  rating: number;
  category: string;
  seller: string;
  stock: number;
  image: string;
  description: string;
}

interface ProductCardProps {
  product: MarketplaceProduct;
  index: number;
  onQuickAdd: (product: MarketplaceProduct) => void;
}

/**
 * Editorial marketplace card with 1px hairline border, slow hover zoom, and clean quick-add.
 */
export function ProductCard({ product, index, onQuickAdd }: ProductCardProps) {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const imgProps = getOptimizedImageProps(product.image, {
    isLowData,
    widthNormal: 800,
    widthLow: 340,
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  });

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 8;
  const categoryLabel = t(`marketplace.categories.${product.category}`, {
    defaultValue: product.category,
  });

  const handleAdd = () => {
    if (outOfStock) return;
    onQuickAdd(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: EDITORIAL_DURATION.fast,
        delay: shouldReduceMotion ? 0 : Math.min(index * 0.04, 0.28),
        ease: EDITORIAL_EASE,
      }}
      className="group rounded-card border border-ink-900/12 bg-ivory-50 overflow-hidden flex flex-col justify-between transition-colors duration-500 ease-editorial hover:border-ink-900/30"
    >
      <div>
        {/* Image Frame */}
        <Link
          to={`/product/${product.id}`}
          className="block relative aspect-[4/3] w-full overflow-hidden border-b border-ink-900/10 bg-sage-300/20"
        >
          {!imgError && product.image ? (
            <img
              {...imgProps}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center px-6 text-center">
              <span className="font-display text-lg text-forest-900/60">
                {categoryLabel}
              </span>
            </div>
          )}

          {outOfStock && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-ivory-50/95 border border-ink-900/15 font-sans text-[11px] uppercase tracking-[0.1em] text-stone-500">
              {t('common.outOfStock')}
            </span>
          )}
          {lowStock && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-ivory-50/95 border border-ochre-500/40 font-sans text-[11px] uppercase tracking-[0.1em] text-ink-900">
              {product.stock} {t('common.leftInStock')}
            </span>
          )}
        </Link>

        {/* Product Details */}
        <div className="p-5 sm:p-6 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Label>{categoryLabel}</Label>
            <span className="inline-flex items-center gap-1 font-sans text-xs text-ink-900 tabular-nums">
              <Star className="w-3.5 h-3.5 text-ochre-500 fill-ochre-500" strokeWidth={1.5} />
              <span>{product.rating.toFixed(1)}</span>
            </span>
          </div>

          <Link to={`/product/${product.id}`} className="block">
            <h2 className="font-display text-xl text-ink-900 leading-snug tracking-tight group-hover:text-forest-700 transition-colors duration-300">
              {product.name}
            </h2>
          </Link>

          <p className="font-sans text-xs text-stone-500 truncate">
            {product.seller}
          </p>
        </div>
      </div>

      {/* Hairline Footer with Price & Quick-Add */}
      <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-ink-900/12 flex items-center justify-between gap-4">
        <div>
          <p className="font-display text-xl text-ink-900 tabular-nums">
            ₹{product.price.toLocaleString('en-IN')}
          </p>
          <p className="font-sans text-[11px] text-stone-500">{product.unit}</p>
        </div>

        <Button
          variant={justAdded ? 'primary' : 'secondary'}
          size="sm"
          arrow="none"
          disabled={outOfStock}
          onClick={handleAdd}
          className={cn(
            justAdded && 'bg-forest-900 text-ivory-50 border-forest-900'
          )}
        >
          {outOfStock
            ? t('common.unavailable')
            : justAdded
            ? t('common.added')
            : t('common.quickAdd')}
        </Button>
      </div>
    </motion.article>
  );
}
