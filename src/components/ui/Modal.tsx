import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../../lib/motion';
import { cn } from '../../lib/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
};

/**
 * Editorial modal dialog with 12px corner radius, 1px hairline dividers, and Escape/backdrop close.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  size = 'md',
}: ModalProps) {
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

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Dialog'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: EDITORIAL_DURATION.fast, ease: EDITORIAL_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-900/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: EDITORIAL_DURATION.base, ease: EDITORIAL_EASE }}
            className={cn(
              'relative z-10 w-full bg-ivory-50 rounded-card border border-ink-900/15 overflow-hidden',
              SIZE_MAP[size]
            )}
          >
            {(title || eyebrow) && (
              <div className="px-6 py-5 border-b border-ink-900/12 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  {eyebrow && (
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-stone-500">
                      {eyebrow}
                    </span>
                  )}
                  {title && (
                    <h3 className="font-display text-2xl text-ink-900 leading-tight">
                      {title}
                    </h3>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="w-10 h-10 rounded-pill border border-ink-900/15 hover:border-forest-900 text-ink-900 inline-flex items-center justify-center transition-colors duration-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            )}

            <div className="p-6 max-h-[70vh] overflow-y-auto">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-ink-900/12 flex items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
