import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { EDITORIAL_EASE } from '../../lib/motion';
import { cn } from '../../lib/cn';
import { ASSISTANT_NAME } from './constants';
import { KisanMitra } from './KisanMitra';
import { TOUR_STEPS } from './tourSteps';

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface TourGuideOverlayProps {
  isOpen: boolean;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onClose: (completed?: boolean) => void;
  onSpeakStep: (text: string) => void;
  onStopSpeaking: () => void;
}

const SPOTLIGHT_PADDING = 10;

/**
 * Full-screen guided spotlight tour controlled by Kisan Mitra.
 * Navigates across FasalKart routes, scrolls to [data-tour-id] targets,
 * renders a soft SVG spotlight cutout, speaks each caption when voice is on,
 * and supports Next, Back, Skip, and ArrowLeft/ArrowRight/Escape keys.
 */
export function TourGuideOverlay({
  isOpen,
  stepIndex,
  onStepChange,
  onClose,
  onSpeakStep,
  onStopSpeaking,
}: TourGuideOverlayProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const maskId = useId();

  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const titleText = t(step.titleKey);
  const bodyText =
    step.guestBodyKey && !isAuthenticated ? t(step.guestBodyKey) : t(step.bodyKey);

  // Navigate to step route when active step changes
  useEffect(() => {
    if (!isOpen) return;
    if (location.pathname !== step.route) {
      navigate(step.route);
    }
  }, [isOpen, step.route, location.pathname, navigate]);

  // Speak step aloud whenever active step opens/changes
  useEffect(() => {
    if (!isOpen) return;
    onSpeakStep(`${titleText}. ${bodyText}`);
    return () => {
      onStopSpeaking();
    };
  }, [isOpen, stepIndex, titleText, bodyText, onSpeakStep, onStopSpeaking]);

  // Measure target element & keep spotlight locked during scroll/resize
  useEffect(() => {
    if (!isOpen) {
      setTargetRect(null);
      return;
    }

    let cancelled = false;
    let pollTimer: number | null = null;
    let resizeObs: ResizeObserver | null = null;
    let observedEl: Element | null = null;
    let hasScrolledToTarget = false;

    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    const measure = () => {
      if (cancelled) return;
      const el = document.querySelector(`[data-tour-id="${step.targetId}"]`);
      if (!el) return;

      if (!hasScrolledToTarget) {
        hasScrolledToTarget = true;
        el.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }

      if (observedEl !== el) {
        resizeObs?.disconnect();
        observedEl = el;
        resizeObs = new ResizeObserver(() => measure());
        resizeObs.observe(el);
      }

      const r = el.getBoundingClientRect();
      // Clamp spotlight box so tall elements don't overflow viewport height awkwardly
      const clampedTop = Math.max(8, r.top - SPOTLIGHT_PADDING);
      const clampedLeft = Math.max(8, r.left - SPOTLIGHT_PADDING);
      const clampedRight = Math.min(
        window.innerWidth - 8,
        r.right + SPOTLIGHT_PADDING
      );
      const clampedBottom = Math.min(
        window.innerHeight - 8,
        r.bottom + SPOTLIGHT_PADDING
      );

      setTargetRect({
        top: clampedTop,
        left: clampedLeft,
        width: Math.max(40, clampedRight - clampedLeft),
        height: Math.max(40, clampedBottom - clampedTop),
      });
    };

    // Retry briefly while lazy page chunks mount
    let attempts = 0;
    const tryLocate = () => {
      if (cancelled) return;
      const el = document.querySelector(`[data-tour-id="${step.targetId}"]`);
      if (el) {
        measure();
      } else if (attempts < 24) {
        attempts += 1;
        pollTimer = window.setTimeout(tryLocate, 80);
      } else {
        setTargetRect(null);
      }
    };

    tryLocate();

    // Re-measure smoothly while smooth-scroll settles
    const settleTimers = [180, 420, 720].map((delay) =>
      window.setTimeout(measure, delay)
    );

    const onScrollOrResize = () => {
      updateViewport();
      measure();
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      cancelled = true;
      if (pollTimer !== null) window.clearTimeout(pollTimer);
      for (const id of settleTimers) window.clearTimeout(id);
      resizeObs?.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isOpen, step.targetId, location.pathname, shouldReduceMotion]);

  const handleNext = useCallback(() => {
    onStopSpeaking();
    if (isLast) {
      onClose(true);
    } else {
      onStepChange(stepIndex + 1);
    }
  }, [isLast, onClose, onStepChange, onStopSpeaking, stepIndex]);

  const handleBack = useCallback(() => {
    if (isFirst) return;
    onStopSpeaking();
    onStepChange(stepIndex - 1);
  }, [isFirst, onStepChange, onStopSpeaking, stepIndex]);

  const handleSkip = useCallback(() => {
    onStopSpeaking();
    onClose(false);
  }, [onClose, onStopSpeaking]);

  // Keyboard navigation: ArrowRight, ArrowLeft, Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleNext, handleBack, handleSkip]);

  // Focus Next button on tour open
  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => nextBtnRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  // Compute safe caption card placement beside or below/above targetRect
  const cardPositionStyle = (() => {
    const isMobile = viewport.width < 640;
    if (isMobile || !targetRect) {
      return {
        left: '16px',
        right: '16px',
        bottom: '16px',
      };
    }

    const cardWidth = Math.min(480, viewport.width - 32);
    const estCardHeight = 230;
    const spaceBelow = viewport.height - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;

    const clampedLeft = Math.max(
      16,
      Math.min(targetRect.left, viewport.width - cardWidth - 16)
    );

    if (spaceBelow >= estCardHeight + 24) {
      return {
        top: `${targetRect.top + targetRect.height + 16}px`,
        left: `${clampedLeft}px`,
        width: `${cardWidth}px`,
      };
    }

    if (spaceAbove >= estCardHeight + 24) {
      return {
        top: `${Math.max(16, targetRect.top - estCardHeight - 16)}px`,
        left: `${clampedLeft}px`,
        width: `${cardWidth}px`,
      };
    }

    return {
      bottom: '20px',
      right: '24px',
      width: `${cardWidth}px`,
    };
  })();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="fasalkart-tour-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${ASSISTANT_NAME} — ${titleText}`}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-[70]"
        >
          {/* Dimmed backdrop with soft SVG spotlight cutout */}
          <svg
            aria-hidden="true"
            className="fixed inset-0 w-full h-full pointer-events-auto"
          >
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {targetRect && (
                  <rect
                    x={targetRect.left}
                    y={targetRect.top}
                    width={targetRect.width}
                    height={targetRect.height}
                    rx="14"
                    ry="14"
                    fill="black"
                  />
                )}
              </mask>
            </defs>

            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="rgba(14, 36, 24, 0.64)"
              mask={`url(#${maskId})`}
            />

            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="14"
                ry="14"
                fill="none"
                stroke="#B8923E"
                strokeWidth="2"
              />
            )}
          </svg>

          {/* Pointing Character + Caption Card */}
          <motion.div
            key={step.id}
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            style={cardPositionStyle}
            className="fixed z-10 rounded-[16px] bg-ivory-50 text-ink-900 border border-ink-900/15 shadow-[0_24px_64px_rgba(14,36,24,0.28)] p-4 sm:p-5 pointer-events-auto"
          >
            <div className="flex items-end gap-3 sm:gap-4">
              {/* Character in pointing pose */}
              <div className="hidden xs:flex sm:flex shrink-0">
                <KisanMitra
                  state="pointing"
                  size="sm"
                  showShadow={false}
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-ochre-500">
                    {ASSISTANT_NAME} ·{' '}
                    {t('assistant.tour.stepIndicator', {
                      current: stepIndex + 1,
                      total: TOUR_STEPS.length,
                    })}
                  </span>

                  <button
                    type="button"
                    onClick={handleSkip}
                    aria-label={t('assistant.tour.skip')}
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-stone-500 hover:text-ink-900 hover:bg-ink-900/5 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                <h3 className="font-display text-lg sm:text-xl text-forest-900 leading-snug">
                  {titleText}
                </h3>

                <p className="font-sans text-xs sm:text-sm text-ink-900/85 leading-relaxed">
                  {bodyText}
                </p>
              </div>
            </div>

            {/* Step Controls */}
            <div className="mt-4 pt-3 border-t border-ink-900/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-medium text-stone-500 hover:text-ink-900 transition-colors cursor-pointer"
              >
                {t('assistant.tour.skip')}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isFirst}
                  aria-label={t('assistant.tour.back')}
                  className={cn(
                    'min-h-[36px] px-3.5 py-1.5 rounded-pill border border-ink-900/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                    isFirst
                      ? 'opacity-40 pointer-events-none'
                      : 'text-ink-900 hover:border-forest-900'
                  )}
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{t('assistant.tour.back')}</span>
                </button>

                <button
                  ref={nextBtnRef}
                  type="button"
                  onClick={handleNext}
                  aria-label={
                    isLast
                      ? t('assistant.tour.finish')
                      : t('assistant.tour.next')
                  }
                  className="min-h-[36px] px-4 py-1.5 rounded-pill bg-forest-900 text-ivory-50 hover:bg-forest-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    {isLast
                      ? t('assistant.tour.finish')
                      : t('assistant.tour.next')}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
