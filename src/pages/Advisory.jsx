import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout,
  Droplets,
  FlaskConical,
  Wheat,
  CalendarDays,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import advisories from '../data/cropAdvisory.json';
import {
  PageTransition,
  SectionHeading,
  Card,
  Badge,
} from '../components';

const SEASONS = ['All', 'Kharif', 'Rabi', 'Zaid'];

const STAGE_ICONS = {
  Sowing: Sprout,
  Irrigation: Droplets,
  Fertilizer: FlaskConical,
  Harvest: Wheat,
};

const STAGE_COLORS = {
  Sowing: 'bg-fresh/15 text-deep border-fresh/40',
  Irrigation: 'bg-sky-50 text-sky-700 border-sky-200',
  Fertilizer: 'bg-harvest/20 text-soil-dark border-harvest/45',
  Harvest: 'bg-deep text-white border-deep',
};

/**
 * Crop Advisory page: select crop + season to explore an animated
 * step-by-step growth timeline (Sowing, Irrigation, Fertilizer, Harvest).
 */
export function Advisory() {
  const [selectedSeason, setSelectedSeason] = useState('All');
  const [selectedId, setSelectedId] = useState(advisories[0].id);

  const visibleCrops = useMemo(() => {
    if (selectedSeason === 'All') return advisories;
    return advisories.filter((c) => c.season === selectedSeason);
  }, [selectedSeason]);

  const activeAdvisory = useMemo(() => {
    return (
      visibleCrops.find((c) => c.id === selectedId) ||
      visibleCrops[0] ||
      advisories[0]
    );
  }, [visibleCrops, selectedId]);

  const handleSeasonSelect = (season) => {
    setSelectedSeason(season);
    const matching =
      season === 'All'
        ? advisories
        : advisories.filter((c) => c.season === season);
    if (matching.length > 0) {
      setSelectedId(matching[0].id);
    }
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <SectionHeading
          eyebrow="Kisan Crop Calendar"
          title="Step-by-Step Crop Care Advisory"
          subtitle="Pick your season and crop to view stage-wise sowing, irrigation, fertilizer, and harvest guidance."
          as="h1"
          animate={false}
        />

        {/* Season & Crop Selector Card */}
        <Card padding="lg" variant="cream" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Season Pills */}
            <div className="lg:col-span-4 space-y-2.5">
              <p className="font-heading text-sm font-bold text-deep flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-fresh-dark" />
                <span>1. Select Season</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {SEASONS.map((season) => {
                  const active = selectedSeason === season;
                  return (
                    <button
                      key={season}
                      type="button"
                      onClick={() => handleSeasonSelect(season)}
                      className={[
                        'min-h-[44px] px-4 py-2 rounded-2xl font-heading text-sm font-semibold border transition-all cursor-pointer',
                        active
                          ? 'bg-deep text-white border-deep shadow-sm'
                          : 'bg-card text-soil border-soil/15 hover:border-fresh',
                      ].join(' ')}
                    >
                      {season}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Crop Pills */}
            <div className="lg:col-span-8 space-y-2.5">
              <p className="font-heading text-sm font-bold text-deep flex items-center gap-2">
                <Sprout className="w-4 h-4 text-fresh-dark" />
                <span>2. Select Crop</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {visibleCrops.map((item) => {
                  const active = item.id === activeAdvisory.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={[
                        'min-h-[46px] px-4 py-2.5 rounded-2xl font-heading text-sm font-semibold border inline-flex items-center gap-2 transition-all cursor-pointer',
                        active
                          ? 'bg-harvest text-soil-dark border-harvest-dark/30 shadow-soft'
                          : 'bg-card text-deep border-soil/15 hover:border-fresh',
                      ].join(' ')}
                    >
                      <span>{item.crop}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/75 text-soil">
                        {item.season}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Crop Agronomic Overview */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeAdvisory.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card padding="md">
                <p className="text-xs text-soil/70 font-medium">Crop Duration</p>
                <p className="font-heading text-lg font-bold text-deep mt-1">
                  {activeAdvisory.duration}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs text-soil/70 font-medium">Ideal Soil pH</p>
                <p className="font-heading text-lg font-bold text-deep mt-1">
                  {activeAdvisory.idealPh}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs text-soil/70 font-medium">Water Schedule</p>
                <p className="font-heading text-lg font-bold text-deep mt-1">
                  {activeAdvisory.waterNeed}
                </p>
              </Card>
              <Card padding="md" className="bg-deep-50/60 border-fresh/25">
                <p className="text-xs text-fresh-dark font-semibold">
                  Expected Yield
                </p>
                <p className="font-heading text-lg font-extrabold text-deep mt-1">
                  {activeAdvisory.expectedYield}
                </p>
              </Card>
            </div>

            {/* Animated Step-by-Step Growth Timeline */}
            <div className="relative pl-6 sm:pl-10 space-y-6">
              {/* Vertical Animated Progress Spine */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="origin-top absolute left-3 sm:left-5 top-4 bottom-4 w-1.5 rounded-full bg-gradient-to-b from-fresh via-harvest to-deep"
              />

              {activeAdvisory.stages.map((step, idx) => {
                const Icon = STAGE_ICONS[step.stage] || Sparkles;
                const badgeStyle =
                  STAGE_COLORS[step.stage] || STAGE_COLORS.Sowing;

                return (
                  <motion.div
                    key={`${activeAdvisory.id}-${step.stage}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.42, delay: idx * 0.12 }}
                    className="relative"
                  >
                    {/* Timeline Dot */}
                    <div
                      className={[
                        'absolute -left-6 sm:-left-10 top-6 w-7 h-7 sm:w-10 sm:h-10 rounded-full border-2 shadow-soft flex items-center justify-center z-10',
                        badgeStyle,
                      ].join(' ')}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                    </div>

                    <Card padding="lg" className="ml-3 sm:ml-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <Badge variant="green" size="sm">
                            Stage {idx + 1}: {step.stage}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs font-heading font-semibold text-soil/75">
                            <Clock className="w-3.5 h-3.5 text-harvest-dark" />
                            {step.window}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-heading text-lg sm:text-xl font-bold text-deep mb-2">
                        {step.headline}
                      </h3>
                      <p className="text-sm sm:text-base text-soil/85 leading-relaxed mb-4">
                        {step.summary}
                      </p>

                      <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10 space-y-2">
                        {step.tips.map((tip, tipIdx) => (
                          <div
                            key={tipIdx}
                            className="flex items-start gap-2.5 text-sm text-soil"
                          >
                            <CheckCircle2 className="w-4 h-4 text-fresh-dark shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}

export default Advisory;
