import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import farmerStories from '../data/farmerStories.json';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { useLowDataMode } from '../hooks/useLowDataMode';
import { Section } from '../components/ui/Section';
import { Label } from '../components/ui/Typography';

/**
 * Editorial farmer stories section featuring large Fraunces quotes,
 * natural-light portraits, and smooth crossfades between growers.
 */
export function FarmerStoriesSection() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();

  const current = farmerStories[index] || farmerStories[0];
  const portraitProps = getOptimizedImageProps(current.portrait, {
    isLowData,
    widthNormal: 900,
    widthLow: 380,
    sizes: '(max-width: 1024px) 100vw, 40vw',
  });

  const prevStory = () => {
    setIndex((i) => (i - 1 + farmerStories.length) % farmerStories.length);
  };

  const nextStory = () => {
    setIndex((i) => (i + 1) % farmerStories.length);
  };

  return (
    <Section divider>
      <div className="editorial-grid gap-y-10 items-center">
        {/* Left: Portrait with Smooth Crossfade */}
        <div className="col-span-12 lg:col-span-5">
          <div className="relative aspect-[4/5] w-full rounded-card overflow-hidden border border-ink-900/12 bg-sage-300/20">
            <AnimatePresence mode="wait">
              <motion.img
                key={current.id}
                {...portraitProps}
                alt={current.portraitAlt}
                loading="lazy"
                decoding="async"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{
                  duration: EDITORIAL_DURATION.base,
                  ease: EDITORIAL_EASE,
                }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Large Editorial Quote & Controls */}
        <div className="col-span-12 lg:col-span-6 lg:col-start-7 space-y-10">
          <div className="flex items-center justify-between border-b border-ink-900/12 pb-4">
            <Label accent>{t('home.storiesLabel')}</Label>
            <span className="font-sans text-xs text-stone-500 tabular-nums">
              0{index + 1} / 0{farmerStories.length}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{
                duration: EDITORIAL_DURATION.fast,
                ease: EDITORIAL_EASE,
              }}
              className="space-y-8"
            >
              <blockquote className="font-display text-2xl sm:text-3xl lg:text-[34px] text-ink-900 leading-[1.3] tracking-tight">
                &ldquo;{current.quote}&rdquo;
              </blockquote>

              <div className="space-y-1">
                <p className="font-display text-xl text-forest-900">
                  {current.name}
                </p>
                <p className="font-sans text-sm text-stone-500">
                  {current.location}
                </p>
                <p className="font-sans text-xs uppercase tracking-[0.12em] text-ochre-500 pt-1">
                  {current.crop}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Quiet Hairline Arrow Controls */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={prevStory}
              aria-label="Previous farmer story"
              className="w-11 h-11 rounded-pill border border-ink-900/20 hover:border-forest-900 text-ink-900 inline-flex items-center justify-center transition-colors duration-300 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={nextStory}
              aria-label="Next farmer story"
              className="w-11 h-11 rounded-pill border border-ink-900/20 hover:border-forest-900 text-ink-900 inline-flex items-center justify-center transition-colors duration-300 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}
