import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react';
import { useMagnetic } from '../../hooks/useMagnetic';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'text';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: 'right' | 'up-right' | 'none';
  magnetic?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  to?: string;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  'aria-label'?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'rounded-pill bg-forest-900 text-ivory-50 hover:bg-forest-700 border border-forest-900',
  secondary:
    'rounded-pill bg-transparent text-ink-900 border border-ink-900/25 hover:border-forest-900 hover:bg-forest-900/[0.04]',
  text: 'rounded-none bg-transparent text-forest-900 px-0 py-1 border-0',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-5 py-2 text-xs tracking-wide gap-2',
  md: 'min-h-[48px] px-7 py-3 text-sm tracking-tight gap-2.5',
  lg: 'min-h-[54px] px-8 py-3.5 text-base tracking-tight gap-3',
};

/**
 * Editorial button supporting primary, secondary, and underlined text-link variants
 * with magnetic pointer pull and an animated directional arrow.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  arrow = 'right',
  magnetic = true,
  loading = false,
  disabled = false,
  className,
  to,
  href,
  type = 'button',
  onClick,
  'aria-label': ariaLabel,
}: BaseProps) {
  const isDisabled = disabled || loading;
  const isText = variant === 'text';

  const { ref, style, handlers } = useMagnetic<HTMLSpanElement>({
    strength: isDisabled ? 0 : isText ? 0.14 : 0.24,
  });

  const ArrowIcon = arrow === 'up-right' ? ArrowUpRight : ArrowRight;

  const content = (
    <>
      <span className="relative inline-flex items-center">
        <span>{children}</span>
        {isText && (
          <span
            aria-hidden="true"
            className="absolute left-0 -bottom-1 h-px w-full bg-forest-900 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-editorial"
          />
        )}
      </span>

      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.5} />
      ) : (
        arrow !== 'none' && (
          <span
            aria-hidden="true"
            className="relative inline-flex items-center justify-center w-4 h-4 overflow-hidden shrink-0"
          >
            <ArrowIcon
              strokeWidth={1.5}
              className="w-4 h-4 transition-transform duration-500 ease-editorial group-hover:translate-x-1"
            />
          </span>
        )
      )}
    </>
  );

  const sharedClasses = cn(
    'group relative inline-flex items-center justify-center font-sans font-medium select-none transition-colors duration-500 ease-editorial cursor-pointer',
    VARIANT_CLASSES[variant],
    !isText && SIZE_CLASSES[size],
    isText && 'min-h-[40px] text-sm gap-2',
    isDisabled && 'opacity-50 pointer-events-none',
    className
  );

  if (to) {
    return (
      <motion.span
        ref={ref}
        style={magnetic ? style : undefined}
        {...(magnetic ? handlers : {})}
        className="inline-flex"
      >
        <Link to={to} onClick={onClick} aria-label={ariaLabel} className={sharedClasses}>
          {content}
        </Link>
      </motion.span>
    );
  }

  if (href) {
    return (
      <motion.span
        ref={ref}
        style={magnetic ? style : undefined}
        {...(magnetic ? handlers : {})}
        className="inline-flex"
      >
        <a
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {content}
        </a>
      </motion.span>
    );
  }

  return (
    <motion.span
      ref={ref}
      style={magnetic ? style : undefined}
      {...(magnetic ? handlers : {})}
      className="inline-flex"
    >
      <button
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        aria-label={ariaLabel}
        className={sharedClasses}
      >
        {content}
      </button>
    </motion.span>
  );
}
