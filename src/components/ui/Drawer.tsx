import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  side?: 'left' | 'right';
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Full-height slide-over editorial drawer with 1px hairline border and quiet motion.
 */
export function Drawer({
  isOpen,
  onClose,
  side = 'right',
  title,
  eyebrow,
  children,
  footer,
}: DrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const hiddenX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={cn(
            'fixed inset-0 z-50 flex',
            side === 'right' ? 'justify-end' : 'justify-start'
          )}
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Drawer'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: EDITORIAL_DURATION.fast, ease: EDITORIAL_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-900/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: hiddenX }}
            animate={{ x: 0 }}
            exit={{ x: hiddenX }}
            transition={{ duration: EDITORIAL_DURATION.base, ease: EDITORIAL_EASE }}
            className={cn(
              'relative z-10 w-full max-w-md h-full bg-ivory-50 flex flex-col',
              side === 'right'
                ? 'border-l border-ink-900/15'
                : 'border-r border-ink-900/15'
            )}
          >
            <div className="px-6 py-5 border-b border-ink-900/12 flex items-start justify-between gap-4">
              <div className="space-y-1">
                {eyebrow && (
                  <span className="block text-[11px] uppercase tracking-[0.14em] text-stone-500">
                    {eyebrow}
                  </span>
                )}
                {title && (
                  <h2 className="font-display text-2xl text-ink-900 leading-tight">
                    {title}
                  </h2>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="w-10 h-10 rounded-pill border border-ink-900/15 hover:border-forest-900 text-ink-900 inline-flex items-center justify-center transition-colors duration-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">{children}</div>

            {footer && (
              <div className="px-6 py-5 border-t border-ink-900/12 bg-ivory-50">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
