import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { maskedLineVariants } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface DisplayProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'p';
  size?: '2xl' | 'xl' | 'lg';
  reveal?: boolean;
  delay?: number;
  className?: string;
}

const DISPLAY_SIZES = {
  '2xl': 'text-display-2xl',
  xl: 'text-display-xl',
  lg: 'text-display-lg',
};

/**
 * Large Fraunces editorial headline with optional masked slide-up entrance.
 */
export function Display({
  children,
  as: Tag = 'h1',
  size = 'xl',
  reveal = false,
  delay = 0,
  className,
}: DisplayProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!reveal || shouldReduceMotion) {
    return (
      <Tag className={cn('font-display font-normal text-ink-900', DISPLAY_SIZES[size], className)}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag className={cn('font-display font-normal text-ink-900 overflow-hidden', DISPLAY_SIZES[size], className)}>
      <motion.span
        className="block"
        variants={maskedLineVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        custom={delay}
      >
        {children}
      </motion.span>
    </Tag>
  );
}

interface HeadingProps {
  children: ReactNode;
  as?: 'h2' | 'h3' | 'h4';
  size?: 'lg' | 'md' | 'sm';
  className?: string;
}

const HEADING_SIZES = {
  lg: 'text-display-md',
  md: 'text-display-sm',
  sm: 'text-xl sm:text-2xl leading-snug tracking-tight',
};

/**
 * Editorial section/card heading in Fraunces.
 */
export function Heading({
  children,
  as: Tag = 'h2',
  size = 'md',
  className,
}: HeadingProps) {
  return (
    <Tag className={cn('font-display font-normal text-ink-900', HEADING_SIZES[size], className)}>
      {children}
    </Tag>
  );
}

interface BodyProps {
  children: ReactNode;
  size?: 'lg' | 'base' | 'sm';
  tone?: 'ink' | 'stone' | 'ivory';
  className?: string;
}

const BODY_SIZES = {
  lg: 'text-base sm:text-lg leading-[1.6]',
  base: 'text-sm sm:text-base leading-[1.6]',
  sm: 'text-xs sm:text-sm leading-[1.6]',
};

const BODY_TONES = {
  ink: 'text-ink-900',
  stone: 'text-stone-500',
  ivory: 'text-ivory-50',
};

/**
 * Editorial body copy in Inter with 1.6 line-height.
 */
export function Body({
  children,
  size = 'base',
  tone = 'stone',
  className,
}: BodyProps) {
  return (
    <p className={cn('font-sans', BODY_SIZES[size], BODY_TONES[tone], className)}>
      {children}
    </p>
  );
}

interface LabelProps {
  children: ReactNode;
  accent?: boolean;
  className?: string;
}

/**
 * Uppercase editorial eyebrow / micro-label.
 */
export function Label({ children, accent = false, className }: LabelProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-stone-500',
        className
      )}
    >
      {accent && (
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-ochre-500 shrink-0"
        />
      )}
      <span>{children}</span>
    </span>
  );
}

export const Eyebrow = Label;
