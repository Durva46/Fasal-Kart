import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sprout } from 'lucide-react';
import { Button } from '../ui/Button';

/**
 * Final Home CTA banner with gently floating crop SVG illustrations and "Get Started" CTA.
 */
export function CtaBannerSection() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-4">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-70px' }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden rounded-4xl bg-forest-gradient text-white px-6 py-12 sm:px-12 sm:py-16 shadow-soft-lg"
      >
        {/* Subtle Decorative Radial Highlights */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-harvest/25 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-fresh-light/20 pointer-events-none"
        />

        {/* Floating Crop Illustration — Wheat Stalk (Left) */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion ? {} : { y: [0, -10, 0], rotate: [-4, 4, -4] }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden md:block absolute left-8 top-10 opacity-85 pointer-events-none"
        >
          <svg width="64" height="84" viewBox="0 0 64 84" fill="none">
            <path
              d="M32 78V18"
              stroke="#FFF8E7"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <ellipse cx="24" cy="24" rx="5" ry="9" transform="rotate(-25 24 24)" fill="#F9A825" />
            <ellipse cx="40" cy="26" rx="5" ry="9" transform="rotate(25 40 26)" fill="#FBC02D" />
            <ellipse cx="24" cy="38" rx="5" ry="9" transform="rotate(-25 24 38)" fill="#F9A825" />
            <ellipse cx="40" cy="40" rx="5" ry="9" transform="rotate(25 40 40)" fill="#FBC02D" />
            <ellipse cx="32" cy="14" rx="4.5" ry="8" fill="#FBC02D" />
          </svg>
        </motion.div>

        {/* Floating Crop Illustration — Sprouting Leaves (Right) */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion ? {} : { y: [0, 10, 0], rotate: [3, -5, 3] }
          }
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden md:block absolute right-10 bottom-8 opacity-90 pointer-events-none"
        >
          <svg width="78" height="78" viewBox="0 0 78 78" fill="none">
            <path
              d="M39 70V34"
              stroke="#FFF8E7"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M39 42C24 42 15 32 14 18C28 18 39 27 39 42Z"
              fill="#A9D9AC"
            />
            <path
              d="M39 36C54 36 63 26 64 12C50 12 39 21 39 36Z"
              fill="#F9A825"
            />
          </svg>
        </motion.div>

        {/* Content */}
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-harvest-100 text-xs sm:text-sm font-heading font-semibold mb-5">
            <Sprout className="w-4 h-4 text-harvest" />
            <span>{t('home.ctaBadge')}</span>
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
            {t('home.ctaTitle')}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-deep-50/90 leading-relaxed">
            Join 10,000+ Indian farmers buying genuine farm inputs and selling
            crops directly at fair market rates.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/marketplace" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                {t('home.ctaButton')}
              </Button>
            </Link>
            <Link to="/mandi-rates" className="w-full sm:w-auto">
              <Button
                variant="ghost"
                size="lg"
                fullWidth
                className="text-white border border-white/25 hover:bg-white/15"
              >
                {t('home.ctaSecondary')}
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default CtaBannerSection;
