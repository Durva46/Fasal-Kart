import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { animate, motion, useReducedMotion } from 'framer-motion';
import {
  EDITORIAL_DURATION,
  EDITORIAL_EASE,
  fadeUpEditorialVariants,
  gsap,
  maskedLineVariants,
} from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { useLowDataMode } from '../hooks/useLowDataMode';
import { Button } from '../components/ui/Button';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=85';

const HERO_METRICS: { target: number; suffix?: string; labelKey: string }[] = [
  { target: 12400, suffix: '+', labelKey: 'hero.farmers' },
  { target: 640, suffix: '+', labelKey: 'hero.products' },
  { target: 54, labelKey: 'hero.marketsCovered' },
];

/**
 * Counts up cleanly once on mount using editorial cubic-bezier deceleration.
 */
function QuietCounter({
  target,
  suffix = '',
  label,
}: {
  target: number;
  suffix?: string;
  label: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setValue(target);
      return;
    }

    const controls = animate(0, target, {
      duration: 1.4,
      delay: 0.35,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => setValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [target, shouldReduceMotion]);

  return (
    <div className="space-y-1">
      <p className="font-display text-2xl sm:text-3xl text-ivory-50 tabular-nums tracking-tight">
        {value.toLocaleString('en-IN')}
        {suffix && <span className="text-ochre-500">{suffix}</span>}
      </p>
      <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-sage-300/90">
        {label}
      </p>
    </div>
  );
}

/**
 * Full-viewport editorial hero with golden-hour farmland photography,
 * 40% Forest 900 overlay, GSAP scroll parallax + zoom-out, line-by-line serif reveal,
 * quiet metrics strip, and minimal animated scroll hairline.
 */
export function HeroSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const noMotion = Boolean(shouldReduceMotion || isLowData);
  const [imgFailed, setImgFailed] = useState(false);

  const headlineLines = [t('hero.line1'), t('hero.line2')];
  const heroImgProps = getOptimizedImageProps(HERO_IMAGE, {
    isLowData,
    widthNormal: 1600,
    widthLow: 560,
    qualityNormal: 82,
    qualityLow: 45,
    sizes: '100vw',
  });

  useEffect(() => {
    if (shouldReduceMotion || isLowData || !sectionRef.current || !bgImageRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgImageRef.current,
        { scale: 1.09, yPercent: 0 },
        {
          scale: 1.0,
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, isLowData]);

  const handleScrollDown = () => {
    const next = document.getElementById('home-content');
    if (next) {
      next.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.9, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-forest-900 text-ivory-50 flex flex-col justify-between pt-28 sm:pt-36 pb-10"
    >
      {/* Background Photography with GSAP Parallax + Subtle Zoom-Out */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {!imgFailed && (
          <img
            ref={bgImageRef}
            {...heroImgProps}
            alt="Indian farmland illuminated at golden hour"
            decoding="async"
            fetchPriority="high"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center will-change-transform"
          />
        )}
        {/* 40% Forest 900 Overlay */}
        <div className="absolute inset-0 bg-forest-900/40" />
        {/* Two-stop bottom scrim for bottom strip contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 to-transparent" />
      </div>

      {/* Main Editorial Copy */}
      <div className="relative z-10 editorial-container my-auto py-12 sm:py-16">
        <div className="editorial-grid">
          <div
            data-tour-id="tour-home"
            className="col-span-12 lg:col-span-10 space-y-8"
          >
            <h1 className="font-display text-display-xl sm:text-display-2xl font-normal text-ivory-50">
              {headlineLines.map((line, idx) => (
                <span key={`${line}-${idx}`} className="block overflow-hidden pb-1">
                  {noMotion ? (
                    <span className="block">{line}</span>
                  ) : (
                    <motion.span
                      className="block"
                      variants={maskedLineVariants}
                      initial="hidden"
                      animate="visible"
                      custom={0.15 + idx * 0.14}
                    >
                      {line}
                    </motion.span>
                  )}
                </span>
              ))}
            </h1>

            <motion.p
              variants={fadeUpEditorialVariants}
              initial={noMotion ? 'visible' : 'hidden'}
              animate="visible"
              custom={0.48}
              className="max-w-xl font-sans text-base sm:text-lg text-ivory-50/90 leading-[1.6]"
            >
              {t('hero.subtitle')}
            </motion.p>

            <motion.div
              variants={fadeUpEditorialVariants}
              initial={noMotion ? 'visible' : 'hidden'}
              animate="visible"
              custom={0.62}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1"
            >
              <Button
                variant="primary"
                size="lg"
                to="/marketplace"
                className="bg-ivory-50 text-forest-900 border-ivory-50 hover:bg-sage-300 hover:border-sage-300"
              >
                {t('hero.exploreCta')}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                to="/sell"
                arrow="up-right"
                className="text-ivory-50 border-ivory-50/40 hover:border-ivory-50 hover:bg-ivory-50/10"
              >
                {t('hero.listCta')}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Strip: Three Quiet Metrics + Minimal Scroll Indicator */}
      <div className="relative z-10 editorial-container">
        <div className="pt-6 border-t border-ivory-50/20 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
          <div className="grid grid-cols-3 gap-3 sm:gap-12 lg:gap-16">
            {HERO_METRICS.map((metric) => (
              <QuietCounter
                key={metric.labelKey}
                target={metric.target}
                suffix={metric.suffix}
                label={t(metric.labelKey)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleScrollDown}
            aria-label="Scroll down to explore FasalKart"
            className="group self-start sm:self-end inline-flex items-center gap-3 cursor-pointer py-1"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-ivory-50/80 group-hover:text-ivory-50 transition-colors">
              {t('hero.scroll')}
            </span>
            <span
              aria-hidden="true"
              className="relative w-px h-10 bg-ivory-50/25 overflow-hidden block"
            >
              <motion.span
                animate={
                  noMotion
                    ? { y: '0%' }
                    : { y: ['-100%', '100%'] }
                }
                transition={{
                  duration: EDITORIAL_DURATION.slow * 1.8,
                  repeat: Infinity,
                  ease: EDITORIAL_EASE,
                }}
                className="absolute inset-x-0 top-0 h-1/2 bg-ivory-50 block"
              />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
