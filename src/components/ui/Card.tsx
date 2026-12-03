import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { imageClipRevealVariants } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface CardProps {
  children?: ReactNode;
  image?: string;
  imageAlt?: string;
  imageAspect?: '4/3' | '4/5' | '16/10' | 'square';
  clipReveal?: boolean;
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  className?: string;
  onClick?: () => void;
}

const ASPECT_MAP = {
  '4/3': 'aspect-[4/3]',
  '4/5': 'aspect-[4/5]',
  '16/10': 'aspect-[16/10]',
  square: 'aspect-square',
};

/**
 * Restrained 12px-radius editorial card with 1px hairline border and slow image zoom on hover.
 */
export function Card({
  children,
  image,
  imageAlt = '',
  imageAspect = '4/3',
  clipReveal = false,
  eyebrow,
  title,
  description,
  footer,
  className,
  onClick,
}: CardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <article
      onClick={onClick}
      className={cn(
        'group rounded-card border border-ink-900/12 bg-ivory-50 overflow-hidden transition-colors duration-500 ease-editorial hover:border-ink-900/25',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {image && (
        <div
          className={cn(
            'relative w-full overflow-hidden border-b border-ink-900/10 bg-sage-300/20',
            ASPECT_MAP[imageAspect]
          )}
        >
          {clipReveal && !shouldReduceMotion ? (
            <motion.div
              variants={imageClipRevealVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="w-full h-full"
            >
              <img
                src={image}
                alt={imageAlt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
              />
            </motion.div>
          ) : (
            <img
              src={image}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
            />
          )}
        </div>
      )}

      {(eyebrow || title || description || children || footer) && (
        <div className="p-6 space-y-3">
          {eyebrow && <div>{eyebrow}</div>}
          {title && (
            <h3 className="font-display text-xl sm:text-2xl text-ink-900 leading-snug tracking-tight">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-stone-500 leading-[1.6]">{description}</p>
          )}
          {children}
          {footer && (
            <div className="pt-4 mt-4 border-t border-ink-900/10">{footer}</div>
          )}
        </div>
      )}
    </article>
  );
}
