import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import marketTicker from '../data/marketTicker.json';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Typography';

/**
 * Editorial auto-scrolling live market prices ticker with thin typography,
 * 1px hairline borders, and quiet directional trend indicators.
 */
export function MarketPricesTickerSection() {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const items = [...marketTicker, ...marketTicker];

  return (
    <section className="py-16 lg:py-24 bg-ivory-50 hairline-divider overflow-hidden">
      <div className="editorial-container mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <Label accent>{t('home.pricesLabel')}</Label>
          <p className="font-display text-2xl sm:text-3xl text-ink-900 tracking-tight">
            {t('home.pricesTitle')}
          </p>
        </div>

        <Button variant="text" to="/market-prices">
          {t('home.pricesCta')}
        </Button>
      </div>

      {/* Hairline-bounded Marquee */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative border-y border-ink-900/12 py-5 overflow-hidden"
      >
        <motion.div
          animate={
            paused || shouldReduceMotion ? undefined : { x: ['0%', '-50%'] }
          }
          transition={{
            duration: 36,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="flex items-center gap-10 w-max px-6 will-change-transform"
        >
          {items.map((item, idx) => {
            const isUp = item.direction === 'up';
            return (
              <div
                key={`${item.crop}-${idx}`}
                className="flex items-center gap-6 pr-10 border-r border-ink-900/12 last:border-r-0"
              >
                <div>
                  <p className="font-sans text-sm font-medium text-ink-900 whitespace-nowrap">
                    {item.crop}
                  </p>
                  <p className="font-sans text-xs text-stone-500 whitespace-nowrap">
                    {item.mandi}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-display text-lg text-ink-900 tabular-nums whitespace-nowrap">
                    ₹{item.price.toLocaleString('en-IN')}
                    <span className="font-sans text-[11px] text-stone-500"> /qtl</span>
                  </p>
                  <p
                    className={[
                      'inline-flex items-center gap-1 font-sans text-xs tabular-nums',
                      isUp ? 'text-forest-700' : 'text-ochre-500',
                    ].join(' ')}
                  >
                    {isUp ? (
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    <span>{item.delta}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
