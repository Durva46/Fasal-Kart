import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReveal } from '../../hooks/useReveal';
import { cn } from '../../lib/cn';

interface SectionProps {
  children: ReactNode;
  id?: string;
  divider?: boolean;
  reveal?: boolean;
  surface?: 'ivory' | 'forest' | 'sage';
  className?: string;
  containerClassName?: string;
}

const SURFACE_CLASSES = {
  ivory: 'bg-ivory-50 text-ink-900',
  forest: 'bg-forest-900 text-ivory-50',
  sage: 'bg-sage-300/25 text-ink-900',
};

/**
 * Editorial section wrapper enforcing 1280px max width, 72px/120px vertical rhythm,
 * optional 1px hairline divider, and scroll-triggered reveal.
 */
export function Section({
  children,
  id,
  divider = false,
  reveal = true,
  surface = 'ivory',
  className,
  containerClassName,
}: SectionProps) {
  const { ref, motionProps } = useReveal<HTMLElement>();

  const inner = (
    <div className={cn('editorial-container', containerClassName)}>{children}</div>
  );

  return (
    <section
      ref={ref}
      id={id}
      className={cn(
        'editorial-section',
        SURFACE_CLASSES[surface],
        divider && 'hairline-divider',
        className
      )}
    >
      {reveal ? <motion.div {...motionProps}>{inner}</motion.div> : inner}
    </section>
  );
}
