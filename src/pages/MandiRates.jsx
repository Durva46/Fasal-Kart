import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Award,
  MapPin,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  YAxis,
} from 'recharts';
import mandiData from '../data/mandiRatesFull.json';
import {
  PageTransition,
  SectionHeading,
  Card,
  Badge,
  Input,
  Button,
} from '../components';

/**
 * Recharts 7-day price sparkline cell.
 */
function PriceSparkline({ history, trend }) {
  const strokeColor = trend === 'up' ? '#16A34A' : '#DC2626';

  return (
    <div className="w-28 h-11">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={history}>
          <YAxis domain={['dataMin - 40', 'dataMax + 40']} hide />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="px-2 py-1 rounded-lg bg-deep text-white text-[11px] font-heading font-bold shadow-sm">
                  ₹{Number(payload[0].value).toLocaleString('en-IN')}
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke={strokeColor}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: strokeColor }}
            isAnimationActive
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Live Mandi Rates page with searchable crop/mandi/state table,
 * Recharts trend sparklines, and dynamic "Best Place to Sell" highlight.
 */
export function MandiRates() {
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedCrop, setSelectedCrop] = useState('All Crops');

  const states = useMemo(
    () => ['All States', ...new Set(mandiData.map((d) => d.state))],
    []
  );

  const crops = useMemo(
    () => ['All Crops', ...new Set(mandiData.map((d) => d.crop))],
    []
  );

  const filteredRates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mandiData.filter((row) => {
      if (selectedState !== 'All States' && row.state !== selectedState) {
        return false;
      }
      if (selectedCrop !== 'All Crops' && row.crop !== selectedCrop) {
        return false;
      }
      if (q) {
        const hay =
          `${row.crop} ${row.variety} ${row.mandi} ${row.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, selectedState, selectedCrop]);

  const bestToSell = useMemo(() => {
    if (filteredRates.length === 0) return null;
    return [...filteredRates].sort((a, b) => b.modalPrice - a.modalPrice)[0];
  }, [filteredRates]);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <SectionHeading
            eyebrow="APMC Price Intelligence"
            title="Live Mandi Rates & 7-Day Price Trends"
            subtitle="Compare daily modal prices across Indian mandis to pick the most profitable market for your harvest."
            as="h1"
            animate={false}
          />
          <Badge variant="green" dot pulse className="self-start lg:self-auto">
            Updated Today · ₹ / Quintal
          </Badge>
        </div>

        {/* Best Place to Sell Highlight */}
        {bestToSell && (
          <motion.div
            key={bestToSell.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl bg-forest-gradient text-white p-6 sm:p-8 shadow-soft-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-harvest text-soil-dark font-heading text-xs font-bold">
                <Award className="w-4 h-4" />
                <span>Best Place to Sell Right Now</span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                {bestToSell.mandi}, {bestToSell.state}
              </h2>
              <p className="text-sm sm:text-base text-deep-50/90">
                Top modal rate for{' '}
                <strong className="text-harvest-100">
                  {bestToSell.crop} ({bestToSell.variety})
                </strong>{' '}
                with {bestToSell.arrivals} daily arrival.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl px-5 py-3 border border-white/20">
                <p className="text-xs text-deep-100">Modal Price</p>
                <p className="font-heading text-2xl sm:text-3xl font-extrabold text-harvest tabular-nums">
                  ₹{bestToSell.modalPrice.toLocaleString('en-IN')}
                  <span className="text-sm font-medium text-white/80"> /qtl</span>
                </p>
              </div>

              <Link to="/sell">
                <Button
                  variant="secondary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Sell Crop Here
                </Button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Search & Filters Bar */}
        <Card padding="md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5">
              <Input
                placeholder="Search crop, mandi, or state..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-fresh-dark" />}
                rightIcon={
                  search ? (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="p-1 rounded-full hover:bg-soil/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : null
                }
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by crop"
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-heading text-sm font-semibold text-deep cursor-pointer"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                aria-label="Filter by state"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-heading text-sm font-semibold text-deep cursor-pointer"
              >
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Results Table (Desktop) & Cards (Mobile) */}
        {filteredRates.length === 0 ? (
          <Card padding="lg" className="text-center">
            <p className="font-heading text-lg font-bold text-deep">
              No Mandi Rates Match Your Filter
            </p>
            <p className="text-sm text-soil/75 mt-1 mb-4">
              Try clearing your search or selecting All States.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedCrop('All Crops');
                setSelectedState('All States');
              }}
            >
              Reset Filters
            </Button>
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-card rounded-3xl border border-soil/10 shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-cream-soft border-b border-soil/10 text-xs font-heading font-bold uppercase tracking-wider text-soil/75">
                      <th className="py-4 px-6">Crop & Variety</th>
                      <th className="py-4 px-4">Mandi & State</th>
                      <th className="py-4 px-4">Min – Max (₹)</th>
                      <th className="py-4 px-4">Modal Price</th>
                      <th className="py-4 px-4">Daily Change</th>
                      <th className="py-4 px-6">7-Day Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-soil/10 text-sm">
                    {filteredRates.map((row) => {
                      const isUp = row.trend === 'up';
                      const isBest = bestToSell?.id === row.id;
                      return (
                        <tr
                          key={row.id}
                          className={[
                            'hover:bg-cream-soft/70 transition-colors',
                            isBest ? 'bg-harvest-50/45' : '',
                          ].join(' ')}
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <span className="font-heading font-bold text-deep text-base">
                                {row.crop}
                              </span>
                              {isBest && (
                                <Badge variant="gold" size="sm">
                                  Top Rate
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-soil/70 mt-0.5">
                              {row.variety} · Arrivals: {row.arrivals}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-semibold text-deep">
                              {row.mandi}
                            </p>
                            <p className="text-xs text-soil/70 inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-fresh-dark" />
                              {row.state}
                            </p>
                          </td>
                          <td className="py-4 px-4 text-soil/85 tabular-nums">
                            ₹{row.minPrice.toLocaleString('en-IN')} – ₹
                            {row.maxPrice.toLocaleString('en-IN')}
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-heading text-lg font-extrabold text-deep tabular-nums">
                              ₹{row.modalPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs text-soil/65"> /qtl</span>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={[
                                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-heading font-bold tabular-nums',
                                isUp
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-700',
                              ].join(' ')}
                            >
                              {isUp ? (
                                <TrendingUp className="w-3.5 h-3.5" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" />
                              )}
                              {row.pct}
                            </span>
                          </td>
                          <td className="py-3 px-6">
                            <PriceSparkline
                              history={row.history}
                              trend={row.trend}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
              {filteredRates.map((row) => {
                const isUp = row.trend === 'up';
                const isBest = bestToSell?.id === row.id;
                return (
                  <Card key={row.id} padding="md" className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-base font-bold text-deep">
                          {row.crop}
                        </h3>
                        <p className="text-xs text-soil/70">
                          {row.mandi}, {row.state}
                        </p>
                      </div>
                      {isBest ? (
                        <Badge variant="gold" size="sm">
                          Best Rate
                        </Badge>
                      ) : (
                        <span
                          className={[
                            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold',
                            isUp
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700',
                          ].join(' ')}
                        >
                          {isUp ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {row.pct}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-soil/10">
                      <div>
                        <p className="text-xs text-soil/65">Modal Price</p>
                        <p className="font-heading text-xl font-extrabold text-deep tabular-nums">
                          ₹{row.modalPrice.toLocaleString('en-IN')}
                          <span className="text-xs font-normal text-soil/70">
                            {' '}
                            /qtl
                          </span>
                        </p>
                      </div>
                      <PriceSparkline history={row.history} trend={row.trend} />
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}

export default MandiRates;
