import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Droplets,
  Wind,
  CloudRain,
  AlertTriangle,
  Sprout,
  CheckCircle2,
} from 'lucide-react';
import weatherRegions from '../data/weatherForecast.json';
import {
  PageTransition,
  SectionHeading,
  Card,
  Badge,
} from '../components';

/**
 * Animated SVG weather icon supporting sunny, partly-rain, rain, and cloudy conditions.
 */
function WeatherSvg({ condition, size = 'md' }) {
  const showSun = condition === 'sunny' || condition === 'partly-rain';
  const showCloud =
    condition === 'partly-rain' || condition === 'rain' || condition === 'cloudy';
  const showRain = condition === 'partly-rain' || condition === 'rain';

  const dim = size === 'lg' ? 'w-32 h-28 sm:w-40 sm:h-36' : 'w-16 h-14';

  return (
    <svg viewBox="0 0 140 120" className={dim} fill="none" aria-hidden="true">
      {showSun && (
        <motion.g
          style={{ originX: '88px', originY: '42px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={i}
              x1="88"
              y1="10"
              x2="88"
              y2="18"
              stroke="#F9A825"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${i * 45} 88 42)`}
            />
          ))}
          <circle cx="88" cy="42" r="20" fill="#FBC02D" />
        </motion.g>
      )}

      {showCloud && (
        <motion.g
          animate={{ x: [-3, 4, -3] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M38 78C27.5 78 19 69.8 19 59.6C19 50.2 26.2 42.5 35.5 41.3C39.6 37.1 45.3 34.5 51.6 34.5C61.3 34.5 69.5 40.4 72.8 48.8C75.3 47.2 78.3 46.3 81.6 46.3C90.4 46.3 97.6 52.9 98.7 61.5C100 61 101.5 60.8 103 60.8C110.5 60.8 116.6 67 116.6 74.6C116.6 75.7 116.5 76.8 116.2 77.9L38 78Z"
            fill={condition === 'rain' ? '#CFD8DC' : '#FFFFFF'}
            stroke="#5D4037"
            strokeOpacity="0.14"
            strokeWidth="2"
          />
        </motion.g>
      )}

      {showRain &&
        [46, 64, 82].map((x, idx) => (
          <motion.line
            key={x}
            x1={x}
            y1="82"
            x2={x - 4}
            y2="94"
            stroke="#29B6F6"
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={{ y: [0, 18], opacity: [0, 1, 0] }}
            transition={{
              duration: condition === 'rain' ? 0.85 : 1.15,
              delay: idx * 0.25,
              repeat: Infinity,
              ease: 'easeIn',
            }}
          />
        ))}
    </svg>
  );
}

const TIP_STATUS_STYLE = {
  Good: 'green',
  Caution: 'gold',
  Avoid: 'danger',
};

/**
 * Agri-Weather page with 7-day animated forecast cards, rain alert banner, and farming tips.
 */
export function Weather() {
  const [selectedId, setSelectedId] = useState(weatherRegions[0].id);
  const region =
    weatherRegions.find((r) => r.id === selectedId) || weatherRegions[0];

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header + District Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Hyperlocal Agri-Weather"
            title="7-Day Farm Weather & Field Advisories"
            subtitle="Plan irrigation, spraying, and harvest drying around village-level rain forecasts."
            as="h1"
            animate={false}
          />

          <div className="flex flex-wrap gap-2">
            {weatherRegions.map((r) => {
              const active = r.id === selectedId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={[
                    'min-h-[44px] px-4 py-2 rounded-2xl font-heading text-sm font-semibold border inline-flex items-center gap-2 transition-all cursor-pointer',
                    active
                      ? 'bg-deep text-white border-deep shadow-soft'
                      : 'bg-card text-soil border-soil/15 hover:border-fresh',
                  ].join(' ')}
                >
                  <MapPin className="w-4 h-4" />
                  <span>{r.region}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rain Alert Banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${region.id}-alert`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className={[
              'rounded-3xl p-5 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft',
              region.rainAlert.active
                ? 'bg-harvest-50 border-harvest/50 text-soil-dark'
                : 'bg-fresh/10 border-fresh/30 text-deep',
            ].join(' ')}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={[
                  'w-11 h-11 rounded-2xl flex items-center justify-center shrink-0',
                  region.rainAlert.active
                    ? 'bg-harvest text-soil-dark'
                    : 'bg-deep text-white',
                ].join(' ')}
              >
                {region.rainAlert.active ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-base sm:text-lg font-bold">
                    {region.rainAlert.title}
                  </h2>
                  <Badge
                    variant={region.rainAlert.active ? 'gold' : 'green'}
                    size="sm"
                  >
                    {region.rainAlert.window}
                  </Badge>
                </div>
                <p className="text-sm text-soil/85 mt-1 leading-relaxed">
                  {region.rainAlert.message}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Current Weather Summary Card */}
        <Card
          padding="lg"
          className="bg-gradient-to-br from-white via-cream-soft to-deep-50/70 shadow-soft-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex items-center gap-5">
              <div className="bg-cream rounded-3xl p-3 border border-soil/10 shrink-0">
                <WeatherSvg condition={region.current.condition} size="lg" />
              </div>
              <div>
                <p className="text-xs font-heading font-semibold uppercase tracking-wider text-fresh-dark">
                  {region.region}
                </p>
                <div className="font-heading text-5xl font-extrabold text-deep tabular-nums mt-1">
                  {region.current.temp}°C
                </div>
                <p className="text-sm font-medium text-soil/80 mt-1">
                  {region.current.label} · Feels {region.current.feelsLike}°C
                </p>
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10">
                <Droplets className="w-5 h-5 text-sky-600 mb-1.5" />
                <p className="text-xs text-soil/70">Humidity</p>
                <p className="font-heading text-lg font-bold text-deep">
                  {region.current.humidity}%
                </p>
              </div>
              <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10">
                <Wind className="w-5 h-5 text-fresh-dark mb-1.5" />
                <p className="text-xs text-soil/70">Wind</p>
                <p className="font-heading text-lg font-bold text-deep">
                  {region.current.wind}
                </p>
              </div>
              <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10">
                <CloudRain className="w-5 h-5 text-deep mb-1.5" />
                <p className="text-xs text-soil/70">Rain Chance</p>
                <p className="font-heading text-lg font-bold text-deep">
                  {region.current.rainChance}%
                </p>
              </div>
              <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10">
                <Sprout className="w-5 h-5 text-harvest-dark mb-1.5" />
                <p className="text-xs text-soil/70">Soil Moisture</p>
                <p className="font-heading text-sm font-bold text-deep mt-0.5">
                  {region.current.soilMoisture}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* 7-Day Forecast Cards */}
        <section className="space-y-4">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-deep">
            7-Day Forecast
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
            {region.forecast.map((day, idx) => (
              <motion.div
                key={`${region.id}-${day.day}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className={[
                  'bg-card rounded-3xl p-4 border shadow-card flex flex-col items-center text-center justify-between',
                  idx === 0
                    ? 'border-deep/40 bg-deep-50/40'
                    : 'border-soil/10',
                ].join(' ')}
              >
                <div>
                  <p className="font-heading text-sm font-bold text-deep">
                    {day.day}
                  </p>
                  <p className="text-[11px] text-soil/65">{day.date}</p>
                </div>

                <div className="my-2">
                  <WeatherSvg condition={day.condition} size="md" />
                </div>

                <div className="w-full space-y-1.5">
                  <p className="text-xs font-semibold text-soil">
                    {day.label}
                  </p>
                  <div className="font-heading text-base font-extrabold text-deep tabular-nums">
                    {day.high}°{' '}
                    <span className="text-soil/50 font-medium text-sm">
                      / {day.low}°
                    </span>
                  </div>
                  <div className="pt-1 flex items-center justify-center gap-1 text-[11px] font-semibold text-sky-700">
                    <CloudRain className="w-3.5 h-3.5" />
                    <span>{day.rainChance}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Weather-Based Farming Tips */}
        <section className="space-y-4">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-deep">
            Actionable Farming Tips for This Week
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {region.farmingTips.map((tip, idx) => (
              <motion.div
                key={`${region.id}-${tip.category}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Card padding="md" className="h-full">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <h3 className="font-heading text-base font-bold text-deep">
                      {tip.category}
                    </h3>
                    <Badge
                      variant={TIP_STATUS_STYLE[tip.status] || 'green'}
                      size="sm"
                    >
                      {tip.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-soil/85 leading-relaxed">
                    {tip.tip}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

export default Weather;
