import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Droplets,
  Wind,
  CloudRain,
  ArrowRight,
  Sprout,
} from 'lucide-react';
import weatherPreview from '../../data/weatherPreview.json';
import { SectionHeading } from '../ui/SectionHeading';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

const RAINDROPS = [
  { x: 56, delay: 0 },
  { x: 74, delay: 0.35 },
  { x: 92, delay: 0.7 },
  { x: 110, delay: 0.2 },
];

/**
 * Custom animated SVG showing sun, drifting cloud, and/or animated falling raindrops.
 */
function AnimatedWeatherIcon({ modeId }) {
  const showSun = modeId === 'sunny' || modeId === 'partly-rain';
  const showCloud = modeId === 'partly-rain' || modeId === 'rain';
  const showRain = modeId === 'partly-rain' || modeId === 'rain';

  return (
    <svg
      viewBox="0 0 160 140"
      className="w-36 h-32 sm:w-44 sm:h-36 mx-auto"
      fill="none"
      aria-hidden="true"
    >
      {/* Sun */}
      {showSun && (
        <motion.g
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45 }}
        >
          <motion.g
            style={{ originX: '104px', originY: '48px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={i}
                x1="104"
                y1="14"
                x2="104"
                y2="22"
                stroke="#F9A825"
                strokeWidth="3.5"
                strokeLinecap="round"
                transform={`rotate(${i * 45} 104 48)`}
              />
            ))}
          </motion.g>
          <motion.circle
            cx="104"
            cy="48"
            r="22"
            fill="#FBC02D"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      )}

      {/* Cloud */}
      {showCloud && (
        <motion.g
          animate={{ x: [-4, 5, -4] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M44 90C31.8497 90 22 80.598 22 69C22 58.318 30.3694 49.506 41.1862 48.1715C45.8365 43.4415 52.4166 40.5 59.7857 40.5C70.9746 40.5 80.5122 47.2642 84.303 56.8138C87.2727 55.0303 90.7667 54 94.5133 54C104.699 54 113.079 61.5614 114.343 71.3258C115.888 70.7912 117.546 70.5 119.257 70.5C127.975 70.5 135.043 77.5515 135.043 86.25C135.043 87.5308 134.889 88.7759 134.598 89.9693L44 90Z"
            fill={modeId === 'rain' ? '#CFD8DC' : '#FFFFFF'}
            stroke="#5D4037"
            strokeOpacity="0.12"
            strokeWidth="2"
          />
        </motion.g>
      )}

      {/* Animated Raindrops */}
      {showRain &&
        RAINDROPS.map((drop, i) => (
          <motion.line
            key={i}
            x1={drop.x}
            y1="95"
            x2={drop.x - 4}
            y2="108"
            stroke="#29B6F6"
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={{ y: [0, 22], opacity: [0, 1, 0] }}
            transition={{
              duration: modeId === 'rain' ? 0.85 : 1.15,
              delay: drop.delay,
              repeat: Infinity,
              ease: 'easeIn',
            }}
          />
        ))}
    </svg>
  );
}

/**
 * Weather widget preview section with interactive animated rain/sun icon.
 */
export function WeatherPreviewSection() {
  const { t } = useTranslation();
  const [selectedModeId, setSelectedModeId] = useState(
    weatherPreview.modes[0].id
  );
  const current =
    weatherPreview.modes.find((m) => m.id === selectedModeId) ||
    weatherPreview.modes[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-70px' }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 space-y-6"
        >
          <SectionHeading
            eyebrow={t('home.weatherEyebrow')}
            title={t('home.weatherTitle')}
            subtitle="Village-level rain alerts, wind speed, and soil-moisture advisories tailored to your crop stage."
            animate={false}
          />

          <div className="flex flex-wrap gap-2">
            {weatherPreview.modes.map((mode) => {
              const active = mode.id === selectedModeId;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSelectedModeId(mode.id)}
                  className={[
                    'min-h-[44px] px-4 py-2 rounded-2xl text-sm font-heading font-semibold border transition-all cursor-pointer',
                    active
                      ? 'bg-deep text-white border-deep shadow-soft'
                      : 'bg-card text-soil border-soil/15 hover:border-fresh',
                  ].join(' ')}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <Link to="/weather" className="inline-block">
            <Button
              variant="primary"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View 7-Day Farm Forecast
            </Button>
          </Link>
        </motion.div>

        {/* Right Interactive Weather Widget Card */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-70px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-7"
        >
          <Card
            padding="lg"
            className="bg-gradient-to-br from-white via-cream-soft to-deep-50/60 border-soil/10 shadow-soft-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-soil/10">
              <div className="flex items-center gap-2 text-deep font-heading font-semibold">
                <MapPin className="w-4 h-4 text-fresh-dark" />
                <span>{weatherPreview.location}</span>
              </div>
              <Badge variant="green" dot pulse>
                {weatherPreview.updated}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center py-6">
              {/* Animated SVG Weather Icon */}
              <div className="flex flex-col items-center justify-center bg-cream/70 rounded-3xl p-4 border border-soil/10">
                <AnimatedWeatherIcon modeId={current.id} />
                <span className="font-heading text-sm font-semibold text-soil mt-1">
                  {current.label}
                </span>
              </div>

              {/* Temperature & Metrics */}
              <div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-heading text-5xl font-extrabold text-deep tabular-nums">
                        {current.temp}°C
                      </span>
                      <span className="text-sm text-soil/75">
                        Feels like {current.feelsLike}°C
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 mt-5">
                      <div className="bg-cream-soft rounded-2xl p-3 border border-soil/10 text-center">
                        <Droplets className="w-4 h-4 text-sky-600 mx-auto mb-1" />
                        <p className="text-xs text-soil/70">Humidity</p>
                        <p className="font-heading text-sm font-bold text-deep">
                          {current.humidity}%
                        </p>
                      </div>
                      <div className="bg-cream-soft rounded-2xl p-3 border border-soil/10 text-center">
                        <Wind className="w-4 h-4 text-fresh-dark mx-auto mb-1" />
                        <p className="text-xs text-soil/70">Wind</p>
                        <p className="font-heading text-sm font-bold text-deep">
                          {current.wind}
                        </p>
                      </div>
                      <div className="bg-cream-soft rounded-2xl p-3 border border-soil/10 text-center">
                        <CloudRain className="w-4 h-4 text-deep mx-auto mb-1" />
                        <p className="text-xs text-soil/70">Rain</p>
                        <p className="font-heading text-sm font-bold text-deep">
                          {current.rainChance}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Farm Advisory Tip */}
            <div className="rounded-2xl bg-fresh/10 border border-fresh/25 p-4 flex items-start gap-3">
              <Sprout className="w-5 h-5 text-deep shrink-0 mt-0.5" />
              <p className="text-sm text-soil leading-relaxed">
                <span className="font-heading font-semibold text-deep">
                  Field Tip:{' '}
                </span>
                {current.advisory}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

export default WeatherPreviewSection;
