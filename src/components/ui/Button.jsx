import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-deep text-white hover:bg-deep-700 active:bg-deep-800 shadow-soft hover:shadow-glow-green border border-transparent',
  secondary:
    'bg-harvest text-soil-dark hover:bg-harvest-light active:bg-harvest-dark shadow-soft hover:shadow-glow-gold border border-harvest-dark/15',
  ghost:
    'bg-transparent text-deep hover:bg-fresh/10 active:bg-fresh/20 border border-transparent',
  outline:
    'bg-card text-deep border-2 border-deep/20 hover:border-deep hover:bg-deep-50/60 shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'min-h-[40px] px-4 py-2 text-sm rounded-2xl gap-2',
  md: 'min-h-[48px] px-6 py-3 text-base rounded-2xl gap-2.5',
  lg: 'min-h-[54px] px-8 py-3.5 text-lg rounded-3xl gap-3',
};

/**
 * Farmer-friendly button with large tap targets and Framer Motion hover/tap spring.
 */
export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    leftIcon = null,
    rightIcon = null,
    loading = false,
    disabled = false,
    fullWidth = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      whileHover={isDisabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={[
        'inline-flex items-center justify-center font-heading font-semibold tracking-tight',
        'transition-colors duration-200 select-none cursor-pointer',
        'disabled:opacity-55 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="shrink-0 inline-flex">{rightIcon}</span>
      )}
    </motion.button>
  );
});

export default Button;
