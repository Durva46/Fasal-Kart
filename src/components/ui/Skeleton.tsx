import { cn } from '../../lib/cn';

interface SkeletonProps {
  variant?: 'text' | 'image' | 'card';
  className?: string;
}

/**
 * Restrained editorial skeleton loader using subtle sage/ink pulse.
 */
export function Skeleton({ variant = 'text', className }: SkeletonProps) {
  if (variant === 'card') {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'rounded-card border border-ink-900/10 overflow-hidden animate-pulse',
          className
        )}
      >
        <div className="aspect-[4/3] bg-ink-900/[0.06]" />
        <div className="p-6 space-y-3">
          <div className="h-3 w-24 bg-ink-900/[0.06] rounded-[4px]" />
          <div className="h-6 w-3/4 bg-ink-900/[0.08] rounded-[4px]" />
          <div className="h-4 w-full bg-ink-900/[0.05] rounded-[4px]" />
        </div>
      </div>
    );
  }

  if (variant === 'image') {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'aspect-[4/3] w-full rounded-card bg-ink-900/[0.06] animate-pulse',
          className
        )}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'h-4 w-full rounded-[4px] bg-ink-900/[0.06] animate-pulse',
        className
      )}
    />
  );
}
