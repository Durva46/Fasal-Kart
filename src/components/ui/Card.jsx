import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  default: 'bg-card border border-soil/10 shadow-card',
  cream: 'bg-cream-soft border border-soil/10 shadow-soft',
  outlined: 'bg-card border-2 border-deep/15 shadow-none',
  glass: 'bg-card/80 backdrop-blur-md border border-white/60 shadow-nav-glass',
};

const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

/**
 * Rounded earthy-organic container card with optional lift hover motion.
 */
export function Card({
  children,
  variant = 'default',
  padding = 'md',
  rounded = '3xl',
  hoverable = false,
  className = '',
  ...props
}) {
  const radiusClass = rounded === '2xl' ? 'rounded-2xl' : 'rounded-3xl';
  const baseClasses = [
    radiusClass,
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
    PADDING_CLASSES[padding] || PADDING_CLASSES.md,
    hoverable
      ? 'transition-shadow duration-300 hover:shadow-card-hover cursor-pointer'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (hoverable) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={baseClasses}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={baseClasses} {...props}>
      {children}
    </div>
  );
}

export default Card;
