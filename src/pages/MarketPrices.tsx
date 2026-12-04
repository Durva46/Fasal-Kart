import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ArrowDownRight, Search, X } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  YAxis,
  Tooltip,
} from 'recharts';
import marketPricesData from '../data/marketPrices.json';
import { PriceForecastSection } from '../components/market/PriceForecastSection';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Select,
  Button,
  Badge,
} from '../components';

interface PricePoint {
  day: string;
  price: number;
}

interface MarketPriceRow {
  id: string;
  crop: string;
  variety: string;
  market: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  delta: string;
  direction: 'up' | 'down';
  arrivals: string;
  history: PricePoint[];
}

function InlineSparkline({
  history,
  direction,
}: {
  history: PricePoint[];
  direction: 'up' | 'down';
}) {
  const stroke = direction === 'up' ? '#1F4D36' : '#B8923E';

  return (
    <div className="w-28 h-10">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={history}>
          <YAxis domain={['dataMin - 40', 'dataMax + 40']} hide />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="px-2.5 py-1 rounded-[4px] bg-forest-900 text-ivory-50 text-[11px] tabular-nums">
                  ₹{Number(payload[0].value).toLocaleString('en-IN')}
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke={stroke}
            strokeWidth={1.75}
            dot={false}
            activeDot={{ r: 3, fill: stroke }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Editorial Market Prices page with crop/market/state filtering,
 * inline Recharts sparklines, and a dynamic "Best market to sell" summary.
 */
export function MarketPrices() {
  const { t } = useTranslation();
  const location = useLocation();
  const rows = marketPricesData as MarketPriceRow[];

  useEffect(() => {
    if (location.hash === '#price-forecast') {
      const id = window.setTimeout(() => {
        document
          .getElementById('price-forecast')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => window.clearTimeout(id);
    }
  }, [location.hash]);

  const [query, setQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedState, setSelectedState] = useState('All');

  const cropOptions = useMemo(
    () => [
      { value: 'All', label: t('prices.allCrops') },
      ...Array.from(new Set(rows.map((r) => r.crop))).map((crop) => ({
        value: crop,
        label: crop,
      })),
    ],
    [rows, t]
  );

  const stateOptions = useMemo(
    () => [
      { value: 'All', label: t('prices.allStates') },
      ...Array.from(new Set(rows.map((r) => r.state))).map((state) => ({
        value: state,
        label: state,
      })),
    ],
    [rows, t]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (selectedCrop !== 'All' && row.crop !== selectedCrop) return false;
      if (selectedState !== 'All' && row.state !== selectedState) return false;
      if (q) {
        const hay =
          `${row.crop} ${row.variety} ${row.market} ${row.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, selectedCrop, selectedState]);

  const bestMarket = useMemo(() => {
    if (filtered.length === 0) return null;
    return [...filtered].sort((a, b) => b.modalPrice - a.modalPrice)[0];
  }, [filtered]);

  const reset = () => {
    setQuery('');
    setSelectedCrop('All');
    setSelectedState('All');
  };

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container space-y-12">
          {/* Page Header */}
          <div className="editorial-grid items-end gap-y-6 pb-8 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <Label accent>{t('prices.eyebrow')}</Label>
              <Display size="xl">{t('pages.marketPrices')}</Display>
            </div>
            <div className="col-span-12 lg:col-span-4 space-y-2 lg:text-right">
              <p className="font-display text-2xl text-ink-900 tabular-nums">
                {t('prices.activeMandis', { count: filtered.length })}
              </p>
              <Body size="sm">
                {t('prices.subtitle')}
              </Body>
            </div>
          </div>

          {/* Best Market to Sell Summary */}
          {bestMarket && (
            <div
              data-tour-id="tour-market-prices"
              className="rounded-card bg-forest-900 text-ivory-50 p-6 sm:p-8 lg:p-10"
            >
              <div className="editorial-grid items-center gap-y-6">
                <div className="col-span-12 lg:col-span-7 space-y-3">
                  <Label className="text-sage-300" accent>
                    {t('prices.bestMarketEyebrow')}
                  </Label>
                  <Heading as="h2" size="lg" className="text-ivory-50">
                    {bestMarket.market}, {bestMarket.state}
                  </Heading>
                  <Body size="sm" tone="ivory" className="text-sage-300/90">
                    {t('prices.bestMarketBody', {
                      crop: bestMarket.crop,
                      variety: bestMarket.variety,
                      arrivals: bestMarket.arrivals,
                    })}
                  </Body>
                </div>

                <div className="col-span-12 lg:col-span-5 flex flex-col sm:flex-row lg:justify-end sm:items-center gap-6">
                  <div>
                    <p className="font-sans text-xs uppercase tracking-[0.12em] text-sage-300">
                      {t('prices.modalBenchmark')}
                    </p>
                    <p className="font-display text-4xl text-ivory-50 tabular-nums mt-1">
                      ₹{bestMarket.modalPrice.toLocaleString('en-IN')}
                      <span className="font-sans text-sm text-sage-300">
                        {' '}
                        {t('common.quintalUnit')}
                      </span>
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="md"
                    to="/sell"
                    className="bg-ivory-50 text-forest-900 border-ivory-50 hover:bg-sage-300 hover:border-sage-300 shrink-0"
                  >
                    {t('prices.listProduce')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5 space-y-2">
              <Label>{t('prices.searchLabel')}</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('prices.searchPlaceholder')}
                  aria-label="Search market prices"
                  className="w-full min-h-[48px] pl-11 pr-10 py-2.5 rounded-card bg-transparent border border-ink-900/20 focus:border-forest-900 focus:outline-none text-sm text-ink-900 placeholder:text-stone-500/70 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-ink-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <Select
                label={t('prices.cropLabel')}
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                options={cropOptions}
              />
            </div>

            <div className="md:col-span-4">
              <Select
                label={t('prices.stateLabel')}
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                options={stateOptions}
              />
            </div>
          </div>

          {/* Empty / Desktop Table / Mobile Cards */}
          {filtered.length === 0 ? (
            <div className="py-16 border-y border-ink-900/12 space-y-4 max-w-lg">
              <Label>{t('prices.noRecordsLabel')}</Label>
              <Heading size="md">{t('prices.noRecordsTitle')}</Heading>
              <Body size="sm">
                {t('prices.noRecordsBody')}
              </Body>
              <Button variant="text" onClick={reset}>
                {t('common.resetFilters')}
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block border-t border-ink-900/12 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-ink-900/12 font-sans text-[11px] uppercase tracking-[0.12em] text-stone-500">
                      <th className="py-4 pr-6 font-medium">{t('prices.colCrop')}</th>
                      <th className="py-4 px-4 font-medium">{t('prices.colMarket')}</th>
                      <th className="py-4 px-4 font-medium">{t('prices.colRange')} (₹)</th>
                      <th className="py-4 px-4 font-medium">{t('prices.colModal')}</th>
                      <th className="py-4 px-4 font-medium">{t('prices.colChange')}</th>
                      <th className="py-4 pl-4 font-medium">{t('prices.colTrend')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-900/12 text-sm">
                    {filtered.map((row) => {
                      const isUp = row.direction === 'up';
                      const isBest = bestMarket?.id === row.id;
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-sage-300/10 transition-colors"
                        >
                          <td className="py-5 pr-6">
                            <div className="flex items-center gap-2.5">
                              <span className="font-display text-lg text-ink-900">
                                {row.crop}
                              </span>
                              {isBest && (
                                <Badge tone="ochre">{t('prices.highestBadge')}</Badge>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {row.variety} · {row.arrivals}
                            </p>
                          </td>
                          <td className="py-5 px-4">
                            <p className="font-medium text-ink-900">{row.market}</p>
                            <p className="text-xs text-stone-500">{row.state}</p>
                          </td>
                          <td className="py-5 px-4 text-stone-500 tabular-nums">
                            ₹{row.minPrice.toLocaleString('en-IN')} – ₹
                            {row.maxPrice.toLocaleString('en-IN')}
                          </td>
                          <td className="py-5 px-4 font-display text-xl text-ink-900 tabular-nums">
                            ₹{row.modalPrice.toLocaleString('en-IN')}
                            <span className="font-sans text-xs text-stone-500">
                              {' '}
                              /qtl
                            </span>
                          </td>
                          <td className="py-5 px-4">
                            <span
                              className={[
                                'inline-flex items-center gap-1 text-xs font-medium tabular-nums',
                                isUp ? 'text-forest-700' : 'text-ochre-500',
                              ].join(' ')}
                            >
                              {isUp ? (
                                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                              ) : (
                                <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                              )}
                              {row.delta}
                            </span>
                          </td>
                          <td className="py-4 pl-4">
                            <InlineSparkline
                              history={row.history}
                              direction={row.direction}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Hairline Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
                {filtered.map((row) => {
                  const isUp = row.direction === 'up';
                  return (
                    <div
                      key={row.id}
                      className="rounded-card border border-ink-900/12 p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-xl text-ink-900">
                            {row.crop}
                          </p>
                          <p className="text-xs text-stone-500">
                            {row.market}, {row.state}
                          </p>
                        </div>
                        <span
                          className={[
                            'inline-flex items-center gap-1 text-xs font-medium tabular-nums',
                            isUp ? 'text-forest-700' : 'text-ochre-500',
                          ].join(' ')}
                        >
                          {isUp ? (
                            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                          {row.delta}
                        </span>
                      </div>

                      <div className="pt-3 border-t border-ink-900/12 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.1em] text-stone-500">
                            {t('prices.colModal')}
                          </p>
                          <p className="font-display text-2xl text-ink-900 tabular-nums">
                            ₹{row.modalPrice.toLocaleString('en-IN')}
                            <span className="font-sans text-xs text-stone-500">
                              {' '}
                              {t('common.quintalUnit')}
                            </span>
                          </p>
                        </div>
                        <InlineSparkline
                          history={row.history}
                          direction={row.direction}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <PriceForecastSection />
        </div>
      </div>
    </PageTransition>
  );
}

export default MarketPrices;
