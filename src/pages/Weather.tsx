import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import weatherRegions from '../data/weatherData.json';
import { cn } from '../lib/cn';
import { PageTransition, Display, Heading, Body, Label } from '../components';

type WeatherCondition = 'sunny' | 'cloudy' | 'partly-rain' | 'rain';

interface DayForecast {
  day: string;
  date: string;
  condition: WeatherCondition;
  label: string;
  high: number;
  low: number;
  rainChance: number;
  wind: string;
}

interface RegionWeather {
  id: string;
  region: string;
  current: {
    temp: number;
    condition: WeatherCondition;
    label: string;
    humidity: number;
    wind: string;
    soilMoisture: string;
  };
  advisoryNote: string;
  forecast: DayForecast[];
}

/**
 * Thin-line animated SVG weather icon (1.5px stroke, quiet editorial motion).
 */
function ThinWeatherIcon({
  condition,
  size = 'sm',
}: {
  condition: WeatherCondition;
  size?: 'sm' | 'lg';
}) {
  const shouldReduceMotion = useReducedMotion();
  const showSun = condition === 'sunny' || condition === 'partly-rain';
  const showCloud =
    condition === 'partly-rain' || condition === 'rain' || condition === 'cloudy';
  const showRain = condition === 'partly-rain' || condition === 'rain';

  const dim = size === 'lg' ? 'w-24 h-24' : 'w-11 h-11';

  return (
    <svg viewBox="0 0 64 64" className={dim} fill="none" aria-hidden="true">
      {showSun && (
        <motion.g
          style={{ originX: '38px', originY: '22px' }}
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="38" cy="22" r="8" stroke="#B8923E" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="38"
              y1="8"
              x2="38"
              y2="11"
              stroke="#B8923E"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 38 22)`}
            />
          ))}
        </motion.g>
      )}

      {showCloud && (
        <motion.path
          d="M18 42H44C48.4 42 52 38.6 52 34.5C52 30.6 48.9 27.4 45 27C43.7 21.8 39 18 33.4 18C26.9 18 21.6 23 21.1 29.4C17.1 29.9 14 33.3 14 37.4C14 40 15.8 42 18 42Z"
          stroke="#0E2418"
          strokeWidth="1.5"
          strokeLinejoin="round"
          fill="#F7F4EC"
          animate={shouldReduceMotion ? undefined : { x: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {showRain &&
        [24, 33, 42].map((x, idx) => (
          <motion.line
            key={x}
            x1={x}
            y1="45"
            x2={x - 2}
            y2="52"
            stroke="#1F4D36"
            strokeWidth="1.5"
            strokeLinecap="round"
            animate={
              shouldReduceMotion ? undefined : { y: [0, 5], opacity: [0.2, 1, 0.2] }
            }
            transition={{
              duration: 1.1,
              delay: idx * 0.25,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
    </svg>
  );
}

/**
 * Editorial Weather page featuring 7-day thin-line forecasts,
 * Recharts rainfall probability chart, and concise field advisory notes.
 */
export function Weather() {
  const { t } = useTranslation();
  const regions = weatherRegions as RegionWeather[];
  const [selectedId, setSelectedId] = useState(regions[0].id);

  const region = regions.find((r) => r.id === selectedId) || regions[0];

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container space-y-14">
          {/* Header & Region Switch */}
          <div className="editorial-grid items-end gap-y-6 pb-8 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <Label accent>{t('weather.eyebrow')}</Label>
              <Display size="xl">{t('pages.weather')}</Display>
            </div>

            <div className="col-span-12 lg:col-span-5 flex flex-wrap lg:justify-end gap-2">
              {regions.map((r) => {
                const active = r.id === region.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    aria-pressed={active}
                    className={cn(
                      'min-h-[40px] px-4 py-2 rounded-pill border text-xs font-medium transition-colors duration-300 cursor-pointer',
                      active
                        ? 'bg-forest-900 text-ivory-50 border-forest-900'
                        : 'border-ink-900/20 text-ink-900 hover:border-forest-900'
                    )}
                  >
                    {r.region}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Conditions + Farming Advisory Note */}
          <div
            data-tour-id="tour-weather"
            className="editorial-grid gap-y-10 items-start pb-12 border-b border-ink-900/12"
          >
            <div className="col-span-12 lg:col-span-6 flex items-center gap-6">
              <div className="rounded-card border border-ink-900/12 p-5 shrink-0">
                <ThinWeatherIcon condition={region.current.condition} size="lg" />
              </div>

              <div className="space-y-2">
                <Label>{region.region}</Label>
                <p className="font-display text-5xl sm:text-6xl text-ink-900 tabular-nums">
                  {region.current.temp}°C
                </p>
                <p className="text-sm text-stone-500">
                  {region.current.label} · {t('weather.humidity')} {region.current.humidity}% · {t('weather.wind')}{' '}
                  {region.current.wind} · {t('weather.soil')} {region.current.soilMoisture}
                </p>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-6 rounded-card border border-ink-900/12 p-6 sm:p-8 space-y-3">
              <Label accent>{t('weather.advisoryEyebrow')}</Label>
              <Body tone="ink">{region.advisoryNote}</Body>
            </div>
          </div>

          {/* 7-Day Minimal Forecast Grid */}
          <section className="space-y-6">
            <Heading size="md">{t('weather.forecastHeading')}</Heading>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {region.forecast.map((day, idx) => (
                <div
                  key={`${region.id}-${day.day}`}
                  className={cn(
                    'rounded-card border p-4 flex flex-col justify-between space-y-4',
                    idx === 0
                      ? 'border-forest-900 bg-sage-300/15'
                      : 'border-ink-900/12'
                  )}
                >
                  <div>
                    <p className="font-display text-base text-ink-900">
                      {day.day}
                    </p>
                    <p className="text-[11px] text-stone-500">{day.date}</p>
                  </div>

                  <ThinWeatherIcon condition={day.condition} size="sm" />

                  <div className="space-y-1">
                    <p className="text-xs text-stone-500">{day.label}</p>
                    <p className="font-display text-lg text-ink-900 tabular-nums">
                      {day.high}°{' '}
                      <span className="font-sans text-xs text-stone-500">
                        / {day.low}°
                      </span>
                    </p>
                    <p className="text-[11px] text-forest-700 tabular-nums">
                      {t('weather.rainLabel')} {day.rainChance}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Rainfall Probability Chart */}
          <section className="pt-10 border-t border-ink-900/12 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-2">
                <Label accent>{t('weather.precipEyebrow')}</Label>
                <Heading size="md">{t('weather.precipHeading')}</Heading>
              </div>
              <span className="text-xs text-stone-500">{region.region}</span>
            </div>

            <div className="rounded-card border border-ink-900/12 p-5 sm:p-8">
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={region.forecast}>
                    <CartesianGrid
                      vertical={false}
                      stroke="#121212"
                      strokeOpacity={0.08}
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6B6B66', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6B6B66', fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(val) => [`${val}%`, t('weather.rainTooltip')]}
                      contentStyle={{
                        backgroundColor: '#F7F4EC',
                        border: '1px solid rgba(18,18,18,0.15)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="rainChance"
                      fill="#0E2418"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

export default Weather;
