import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import pillars from '../data/platformPillars.json';
import { EDITORIAL_DURATION, EDITORIAL_EASE, gsap, ScrollTrigger } from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { useLowDataMode } from '../hooks/useLowDataMode';
import { cn } from '../lib/cn';
import { Button } from '../components/ui/Button';
import { Heading, Body, Label } from '../components/ui/Typography';

/**
 * GSAP ScrollTrigger pinned platform pillars:
 * On desktop (lg+), the left navigation/title column remains fixed while
 * scrolling advances through Inputs, Market Intelligence, Advisory, and Direct Selling.
 */
export function PillarsSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerWrapRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();

  useEffect(() => {
    if (shouldReduceMotion || isLowData || !triggerWrapRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: triggerWrapRef.current,
          start: 'top top',
          end: `+=${(pillars.length - 1) * 650}`,
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(
              pillars.length - 1,
              Math.floor(self.progress * pillars.length)
            );
            setActiveIndex((prev) => (prev !== idx ? idx : prev));
          },
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [shouldReduceMotion, isLowData]);

  const activePillar = pillars[activeIndex] || pillars[0];
  const pillarImgProps = getOptimizedImageProps(activePillar.image, {
    isLowData,
    widthNormal: 1100,
    widthLow: 440,
    sizes: '(max-width: 1024px) 100vw, 50vw',
  });

  return (
    <section ref={sectionRef} className="bg-ivory-50 hairline-divider">
      <div
        ref={triggerWrapRef}
        className="editorial-container py-section-sm lg:py-0 lg:min-h-screen flex items-center"
      >
        <div className="editorial-grid w-full gap-y-10 items-center">
          {/* Left Pinned Pillar Index */}
          <div className="col-span-12 lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <Label accent>{t('home.pillarsLabel')}</Label>
              <Heading size="lg">{t('home.pillarsTitle')}</Heading>
            </div>

            <div className="divide-y divide-ink-900/12 border-y border-ink-900/12">
              {pillars.map((pillar, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={isActive}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={cn(
                          'font-sans text-xs tabular-nums transition-colors duration-300',
                          isActive ? 'text-ochre-500 font-medium' : 'text-stone-500'
                        )}
                      >
                        {pillar.index}
                      </span>
                      <span
                        className={cn(
                          'font-display text-xl sm:text-2xl transition-colors duration-300',
                          isActive
                            ? 'text-forest-900'
                            : 'text-ink-900/45 group-hover:text-ink-900'
                        )}
                      >
                        {pillar.title}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-px transition-all duration-500 ease-editorial',
                        isActive ? 'w-8 bg-forest-900' : 'w-0 bg-ink-900/30'
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Swapping Imagery & Copy */}
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{
                  duration: EDITORIAL_DURATION.fast,
                  ease: EDITORIAL_EASE,
                }}
                className="space-y-6"
              >
                <div className="aspect-[4/3] w-full rounded-card overflow-hidden border border-ink-900/12 bg-sage-300/20">
                  <img
                    {...pillarImgProps}
                    alt={activePillar.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{activePillar.index} · {activePillar.title}</Label>
                    <span className="text-xs text-stone-500 tabular-nums">
                      {activeIndex + 1} / {pillars.length}
                    </span>
                  </div>
                  <Heading as="h3" size="md">
                    {activePillar.headline}
                  </Heading>
                  <Body>{activePillar.summary}</Body>
                  <div className="pt-2">
                    <Button variant="text" to={activePillar.ctaTo}>
                      {activePillar.ctaLabel}
                    </Button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
