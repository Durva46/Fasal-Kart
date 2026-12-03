import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type BadgeTone = 'forest' | 'ochre' | 'sage' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  forest: 'bg-forest-900 text-ivory-50 border-forest-900',
  ochre: 'bg-ochre-500/15 text-ink-900 border-ochre-500/40',
  sage: 'bg-sage-300/35 text-forest-900 border-sage-300',
  neutral: 'bg-transparent text-stone-500 border-ink-900/15',
};

/**
 * Quiet editorial status badge with optional indicator dot.
 */
export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] border font-sans text-[11px] font-medium uppercase tracking-[0.1em] whitespace-nowrap',
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            'w-1.5 h-1.5 rounded-full shrink-0',
            tone === 'ochre'
              ? 'bg-ochre-500'
              : tone === 'forest'
              ? 'bg-ivory-50'
              : 'bg-forest-700'
          )}
        />
      )}
      <span>{children}</span>
    </span>
  );
}
