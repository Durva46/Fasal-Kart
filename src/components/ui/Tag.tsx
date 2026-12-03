import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface TagProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Editorial rectangular micro-tag with 1px hairline border for categories and metadata.
 */
export function Tag({ children, active = false, onClick, className }: TagProps) {
  const classes = cn(
    'inline-flex items-center px-3 py-1.5 rounded-[4px] border font-sans text-xs font-medium tracking-wide transition-colors duration-500 ease-editorial whitespace-nowrap',
    active
      ? 'bg-forest-900 text-ivory-50 border-forest-900'
      : 'bg-transparent text-ink-900 border-ink-900/20 hover:border-forest-900',
    onClick && 'cursor-pointer min-h-[36px]',
    className
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={classes}>
        {children}
      </button>
    );
  }

  return <span className={classes}>{children}</span>;
}
