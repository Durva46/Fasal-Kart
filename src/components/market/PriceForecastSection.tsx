import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Info,
  BarChart3,
} from 'lucide-react';
import {
  loadForecastsData,
  getSavedForecastSelection,
  saveForecastSelection,
  type CropMarketForecast,
} from '../../lib/forecastHelper';
import { useLowDataMode } from '../../hooks';
import { cn } from '../../lib/cn';
import { Heading, Body, Label, Select, Badge, Skeleton } from '../ui';

interface ChartDatum {
  date: string;
  shortDate: string;
  historyPrice: number | null;
  forecastPrice: number | null;
  intervalBand: [number, number] | null;
  lower: number | null;
  upper: number | null;
  isForecast: boolean;
}

function formatShortDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

/**
 * Editorial Price Forecast section powered by /public/data/forecasts.json.
 * Displays crop & market selectors, Recharts history + dashed forecast + shaded prediction band,
 * recommendation card, confidence badge, and model methodology note.
 */
export function PriceForecastSection() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const animateChart = !shouldReduceMotion && !isLowData;

  const [forecasts, setForecasts] = useState<CropMarketForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');

  useEffect(() => {
    let active = true;
    loadForecastsData().then((data) => {
      if (!active) return;
      setForecasts(data);
      if (data.length > 0) {
        const saved = getSavedForecastSelection();
        const matchSaved = saved
          ? data.find(
              (d) =>
                d.crop.toLowerCase() === saved.crop.toLowerCase() &&
                d.market.toLowerCase() === saved.market.toLowerCase()
            )
          : undefined;
        const initial =
          matchSaved ??
          data.find((d) => d.crop.toLowerCase() === 'wheat') ??
          data[0];
        setSelectedCrop(initial.crop);
        setSelectedMarket(initial.market);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const cropOptions = useMemo(() => {
    const unique = Array.from(new Set(forecasts.map((f) => f.crop)));
    return unique.map((crop) => ({
      value: crop,
      label: t(`prices.forecast.crops.${crop}`, {
        defaultValue: crop.charAt(0).toUpperCase() + crop.slice(1),
      }),
    }));
  }, [forecasts, t]);

  const marketOptions = useMemo(() => {
    const matching = forecasts.filter(
      (f) => !selectedCrop || f.crop === selectedCrop
    );
    const unique = Array.from(new Set(matching.map((f) => f.market)));
    return unique.map((market) => ({ value: market, label: market }));
  }, [forecasts, selectedCrop]);

  const currentForecast = useMemo(() => {
    if (forecasts.length === 0) return null;
    return (
      forecasts.find(
        (f) => f.crop === selectedCrop && f.market === selectedMarket
      ) ??
      forecasts.find((f) => f.crop === selectedCrop) ??
      forecasts[0]
    );
  }, [forecasts, selectedCrop, selectedMarket]);

  useEffect(() => {
    if (currentForecast) {
      saveForecastSelection({
        crop: currentForecast.crop,
        market: currentForecast.market,
      });
    }
  }, [currentForecast]);

  const handleCropChange = (crop: string) => {
    setSelectedCrop(crop);
    const availableMarkets = forecasts
      .filter((f) => f.crop === crop)
      .map((f) => f.market);
    if (!availableMarkets.includes(selectedMarket) && availableMarkets[0]) {
      setSelectedMarket(availableMarkets[0]);
    }
  };

  const chartData = useMemo<ChartDatum[]>(() => {
    if (!currentForecast) return [];
    const hist = currentForecast.history;
    const fc = currentForecast.forecast;
    const points: ChartDatum[] = hist.map((pt, idx) => {
      const isLastHist = idx === hist.length - 1;
      return {
        date: pt.date,
        shortDate: formatShortDate(pt.date),
        historyPrice: pt.value,
        // Connect solid line smoothly into dashed forecast start
        forecastPrice: isLastHist ? pt.value : null,
        intervalBand: isLastHist ? [pt.value, pt.value] : null,
        lower: null,
        upper: null,
        isForecast: false,
      };
    });

    for (const pt of fc) {
      points.push({
        date: pt.date,
        shortDate: formatShortDate(pt.date),
        historyPrice: null,
        forecastPrice: pt.value,
        intervalBand: [pt.lower, pt.upper],
        lower: pt.lower,
        upper: pt.upper,
        isForecast: true,
      });
    }

    return points;
  }, [currentForecast]);

  const currentPrice =
    currentForecast?.history[currentForecast.history.length - 1]?.value ?? 0;

  const boundaryDate =
    currentForecast?.history[currentForecast.history.length - 1]?.date;
  const boundaryLabel = boundaryDate ? formatShortDate(boundaryDate) : '';

  const verdictCopy = (() => {
    if (!currentForecast) {
      return { label: '', reason: '', tone: 'neutral' as const };
    }
    const cropLabel = t(`prices.forecast.crops.${currentForecast.crop}`, {
      defaultValue: currentForecast.crop,
    });
    const absPct = Math.abs(currentForecast.expectedChangePercent).toFixed(1);

    if (currentForecast.recommendation === 'sell_now') {
      return {
        label: t('prices.forecast.verdictSellNow'),
        reason: t('prices.forecast.reasonSellNow', {
          crop: cropLabel,
          market: currentForecast.market,
          percent: absPct,
        }),
        tone: 'ochre' as const,
      };
    }
    if (currentForecast.recommendation === 'wait') {
      return {
        label: t('prices.forecast.verdictWait'),
        reason: t('prices.forecast.reasonWait', {
          crop: cropLabel,
          market: currentForecast.market,
          percent: absPct,
        }),
        tone: 'forest' as const,
      };
    }
    return {
      label: t('prices.forecast.verdictNeutral'),
      reason: t('prices.forecast.reasonNeutral', {
        crop: cropLabel,
        market: currentForecast.market,
      }),
      tone: 'sage' as const,
    };
  })();

  const confidenceLabel = currentForecast
    ? t(`prices.forecast.confidenceLevels.${currentForecast.confidence}`)
    : '';

  return (
    <section
      id="price-forecast"
      data-tour-id="price-forecast"
      className="pt-14 mt-14 border-t border-ink-900/12 space-y-8"
    >
      {/* Section Header + Current Price */}
      <div className="editorial-grid items-end gap-y-6">
        <div className="col-span-12 lg:col-span-7 space-y-3">
          <Label accent>{t('prices.forecast.eyebrow')}</Label>
          <Heading as="h2" size="lg">
            {t('prices.forecast.title')}
          </Heading>
          <Body size="sm" className="max-w-2xl">
            {t('prices.forecast.subtitle')}
          </Body>
        </div>

        <div className="col-span-12 lg:col-span-5 flex flex-col sm:flex-row lg:justify-end items-start sm:items-end gap-4">
          {loading ? (
            <Skeleton className="h-14 w-44" />
          ) : (
            currentForecast && (
              <div className="rounded-card border border-ink-900/12 bg-white px-5 py-3.5 space-y-1">
                <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-stone-500">
                  {t('prices.forecast.currentPriceLabel')} ·{' '}
                  {formatShortDate(currentForecast.lastUpdated)}
                </p>
                <p className="font-display text-3xl text-forest-900 tabular-nums">
                  ₹{Math.round(currentPrice).toLocaleString('en-IN')}
                  <span className="font-sans text-xs text-stone-500 ml-1">
                    {t('common.quintalUnit')}
                  </span>
                </p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
          <div className="editorial-grid gap-y-6">
            <div className="col-span-12 lg:col-span-8">
              <Skeleton className="h-[340px] w-full" />
            </div>
            <div className="col-span-12 lg:col-span-4 space-y-4">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      ) : !currentForecast ? (
        /* Empty State */
        <div className="rounded-card border border-ink-900/12 bg-white p-8 sm:p-12 space-y-3 max-w-xl">
          <Label>{t('prices.forecast.emptyEyebrow')}</Label>
          <Heading size="sm">{t('prices.forecast.emptyTitle')}</Heading>
          <Body size="sm">{t('prices.forecast.emptyBody')}</Body>
        </div>
      ) : (
        <>
          {/* Crop & Market Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <Select
              label={t('prices.forecast.cropSelect')}
              value={currentForecast.crop}
              onChange={(e) => handleCropChange(e.target.value)}
              options={cropOptions}
            />
            <Select
              label={t('prices.forecast.marketSelect')}
              value={currentForecast.market}
              onChange={(e) => setSelectedMarket(e.target.value)}
              options={marketOptions}
            />

            {/* Legend */}
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pb-2 text-xs text-stone-500">
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-5 h-[2px] bg-forest-900 inline-block"
                />
                <span>{t('prices.forecast.legendHistory')}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-5 border-t-2 border-dashed border-ochre-500 inline-block"
                />
                <span>{t('prices.forecast.legendForecast')}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-4 h-3 rounded-[2px] bg-sage-300/60 border border-sage-300 inline-block"
                />
                <span>{t('prices.forecast.legendRange')}</span>
              </span>
            </div>
          </div>

          {/* Chart + Recommendation & Methodology */}
          <div className="editorial-grid gap-y-6 items-stretch">
            {/* Recharts Forecast Chart */}
            <div className="col-span-12 lg:col-span-8 rounded-card border border-ink-900/12 bg-white p-4 sm:p-6 flex flex-col justify-between">
              <div className="h-[300px] sm:h-[340px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <ComposedChart
                    data={chartData}
                    margin={{ top: 10, right: 14, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="#121212"
                      strokeOpacity={0.07}
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="shortDate"
                      tick={{ fontSize: 11, fill: '#6B6B66' }}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(18,18,18,0.12)' }}
                      minTickGap={22}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 11, fill: '#6B6B66' }}
                      tickLine={false}
                      axisLine={false}
                      width={54}
                      tickFormatter={(v) => `₹${Math.round(Number(v))}`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as ChartDatum;
                        return (
                          <div className="rounded-[10px] bg-forest-900 text-ivory-50 px-3.5 py-2.5 text-xs shadow-lg space-y-1">
                            <p className="font-medium text-sage-300">
                              {d.shortDate} ({d.date})
                            </p>
                            {d.historyPrice !== null && !d.isForecast && (
                              <p className="tabular-nums">
                                {t('prices.forecast.tooltipHistory')}: ₹
                                {Math.round(d.historyPrice).toLocaleString(
                                  'en-IN'
                                )}
                                /qtl
                              </p>
                            )}
                            {d.isForecast && d.forecastPrice !== null && (
                              <>
                                <p className="tabular-nums font-medium text-ivory-50">
                                  {t('prices.forecast.tooltipForecast')}: ₹
                                  {Math.round(d.forecastPrice).toLocaleString(
                                    'en-IN'
                                  )}
                                  /qtl
                                </p>
                                {d.lower !== null && d.upper !== null && (
                                  <p className="tabular-nums text-[11px] text-sage-300">
                                    {t('prices.forecast.tooltipRange')}: ₹
                                    {Math.round(d.lower).toLocaleString(
                                      'en-IN'
                                    )}{' '}
                                    – ₹
                                    {Math.round(d.upper).toLocaleString(
                                      'en-IN'
                                    )}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        );
                      }}
                    />

                    {boundaryLabel && (
                      <ReferenceLine
                        x={boundaryLabel}
                        stroke="#6B6B66"
                        strokeDasharray="3 3"
                        strokeOpacity={0.5}
                      />
                    )}

                    {/* Soft Shaded Prediction Interval Band */}
                    <Area
                      type="monotone"
                      dataKey="intervalBand"
                      stroke="none"
                      fill="#B7C4B0"
                      fillOpacity={0.42}
                      isAnimationActive={animateChart}
                      animationDuration={750}
                    />

                    {/* Solid 26-week History Line */}
                    <Line
                      type="monotone"
                      dataKey="historyPrice"
                      stroke="#0E2418"
                      strokeWidth={2.25}
                      dot={false}
                      activeDot={{ r: 4, fill: '#0E2418' }}
                      connectNulls={false}
                      isAnimationActive={animateChart}
                      animationDuration={850}
                    />

                    {/* Dashed 4-week Forecast Line */}
                    <Line
                      type="monotone"
                      dataKey="forecastPrice"
                      stroke="#B8923E"
                      strokeWidth={2.25}
                      strokeDasharray="6 4"
                      dot={{ r: 3.5, fill: '#B8923E', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#B8923E' }}
                      connectNulls={false}
                      isAnimationActive={animateChart}
                      animationDuration={850}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Column: Recommendation Card + How This Works */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
              {/* Recommendation Card */}
              <div className="rounded-card border border-ink-900/12 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Label accent>{t('prices.forecast.recommendationLabel')}</Label>
                  <Badge tone={verdictCopy.tone} dot>
                    {t('prices.forecast.confidenceLabel')}: {confidenceLabel}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <p className="font-display text-2xl sm:text-3xl text-forest-900 leading-tight">
                    {verdictCopy.label}
                  </p>

                  <div className="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums">
                    {currentForecast.trend === 'up' ? (
                      <TrendingUp
                        className="w-4 h-4 text-forest-700"
                        strokeWidth={1.75}
                      />
                    ) : currentForecast.trend === 'down' ? (
                      <TrendingDown
                        className="w-4 h-4 text-ochre-500"
                        strokeWidth={1.75}
                      />
                    ) : (
                      <Minus
                        className="w-4 h-4 text-stone-500"
                        strokeWidth={1.75}
                      />
                    )}
                    <span
                      className={cn(
                        currentForecast.trend === 'up'
                          ? 'text-forest-700'
                          : currentForecast.trend === 'down'
                          ? 'text-ochre-500'
                          : 'text-stone-500'
                      )}
                    >
                      {currentForecast.expectedChangePercent > 0 ? '+' : ''}
                      {currentForecast.expectedChangePercent.toFixed(1)}%{' '}
                      {t('prices.forecast.overFourWeeks')}
                    </span>
                  </div>
                </div>

                <Body size="sm" tone="ink">
                  {verdictCopy.reason}
                </Body>
              </div>

              {/* How This Works Panel */}
              <div className="rounded-card border border-ink-900/12 bg-sage-300/20 p-5 space-y-3 flex-1">
                <div className="flex items-center gap-2 text-forest-900">
                  <BarChart3 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.1em]">
                    {t('prices.forecast.howItWorksTitle')}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-ink-900/10 text-xs">
                  <div>
                    <p className="text-stone-500">
                      {t('prices.forecast.bestModelLabel')}
                    </p>
                    <p className="font-medium text-ink-900 mt-0.5">
                      {currentForecast.bestModel}
                    </p>
                  </div>
                  <div>
                    <p className="text-stone-500">
                      {t('prices.forecast.mapeLabel')}
                    </p>
                    <p className="font-medium text-ink-900 tabular-nums mt-0.5">
                      {currentForecast.mape.toFixed(2)}%
                    </p>
                  </div>
                </div>

                <p className="flex items-start gap-2 text-[11px] text-stone-500 leading-relaxed pt-1">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>{t('prices.forecast.disclaimer')}</span>
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
