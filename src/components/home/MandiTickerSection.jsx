import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import mandiPrices from '../../data/mandiPrices.json';
import { Badge } from '../ui/Badge';

/**
 * Live APMC Mandi Price ticker with auto-scrolling marquee and green/red trend arrows.
 */
export function MandiTickerSection() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const tickerItems = [...mandiPrices, ...mandiPrices];

  return (
    <section className="py-10 sm:py-12 bg-deep text-cream-soft overflow-hidden border-y border-deep-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge
            variant="gold"
            dot
            pulse={!shouldReduceMotion}
            className="bg-harvest text-soil-dark border-none font-semibold"
          >
            {t('home.mandiLive')}
          </Badge>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
            {t('home.mandiTitle')}
          </h2>
        </div>

        <Link
          to="/mandi-rates"
          className="inline-flex items-center gap-2 text-sm font-heading font-semibold text-harvest hover:text-harvest-light transition-colors"
        >
          <span>Compare 50+ Mandis</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Marquee Track */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative w-full overflow-hidden"
      >
        {/* Edge Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-deep to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-deep to-transparent z-10"
        />

        <motion.div
          animate={
            paused || shouldReduceMotion ? undefined : { x: ['0%', '-50%'] }
          }
          transition={{
            duration: 34,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="flex gap-4 w-max px-4 will-change-transform"
        >
          {tickerItems.map((item, idx) => {
            const isUp = item.trend === 'up';
            return (
              <div
                key={`${item.crop}-${idx}`}
                className="min-w-[235px] sm:min-w-[255px] bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-white/15 transition-colors"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    {item.crop}
                  </p>
                  <p className="text-xs text-deep-100/80 mt-0.5">
                    {item.mandi}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-heading text-base font-bold text-cream tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                  <span
                    className={[
                      'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full mt-1 tabular-nums',
                      isUp
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-red-500/20 text-red-300',
                    ].join(' ')}
                  >
                    {isUp ? (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                    )}
                    {item.pct}
                  </span>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export default MandiTickerSection;
