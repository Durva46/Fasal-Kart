import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import advisoriesData from '../data/cropAdvisory.json';
import { gsap } from '../lib/motion';
import { PageTransition, Display, Heading, Body, Label, Tag } from '../components';

interface AdvisoryStage {
  step: string;
  stage: string;
  window: string;
  summary: string;
  notes: string[];
}

interface CropAdvisoryItem {
  id: string;
  crop: string;
  season: string;
  duration: string;
  soilPh: string;
  expectedYield: string;
  stages: AdvisoryStage[];
}

const SEASONS = ['All', 'Rabi', 'Kharif', 'Zaid'] as const;

/**
 * Editorial Crop Advisory page: choose crop & season, then explore a 6-stage
 * vertical timeline whose Forest 900 spine draws itself as the user scrolls.
 */
export function Advisory() {
  const { t } = useTranslation();
  const advisories = advisoriesData as CropAdvisoryItem[];
  const shouldReduceMotion = useReducedMotion();

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);

  const [selectedSeason, setSelectedSeason] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(advisories[0].id);

  const visibleCrops = useMemo(() => {
    if (selectedSeason === 'All') return advisories;
    return advisories.filter((a) => a.season === selectedSeason);
  }, [advisories, selectedSeason]);

  const activeCrop = useMemo(
    () =>
      visibleCrops.find((a) => a.id === selectedId) ||
      visibleCrops[0] ||
      advisories[0],
    [visibleCrops, selectedId, advisories]
  );

  const handleSeasonChange = (season: string) => {
    setSelectedSeason(season);
    const matches =
      season === 'All'
        ? advisories
        : advisories.filter((a) => a.season === season);
    if (matches.length > 0) {
      setSelectedId(matches[0].id);
    }
  };

  useEffect(() => {
    if (shouldReduceMotion || !timelineRef.current || !spineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 72%',
            end: 'bottom 60%',
            scrub: true,
          },
        }
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [activeCrop.id, shouldReduceMotion]);

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container space-y-14">
          {/* Header */}
          <div className="editorial-grid items-end gap-y-6 pb-8 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <Label accent>{t('advisory.eyebrow')}</Label>
              <Display size="xl">{t('pages.advisory')}</Display>
            </div>
            <div className="col-span-12 lg:col-span-5">
              <Body size="sm">
                {t('advisory.subtitle')}
              </Body>
            </div>
          </div>

          {/* Season & Crop Controls */}
          <div
            data-tour-id="tour-advisory"
            className="editorial-grid gap-y-6 pb-10 border-b border-ink-900/12"
          >
            <div className="col-span-12 lg:col-span-4 space-y-3">
              <Label>{t('advisory.seasonStep')}</Label>
              <div className="flex flex-wrap gap-2">
                {SEASONS.map((season) => (
                  <Tag
                    key={season}
                    active={selectedSeason === season}
                    onClick={() => handleSeasonChange(season)}
                  >
                    {t(`advisory.seasons.${season}`, { defaultValue: season })}
                  </Tag>
                ))}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-8 space-y-3">
              <Label>{t('advisory.cultivarStep')}</Label>
              <div className="flex flex-wrap gap-2">
                {visibleCrops.map((item) => (
                  <Tag
                    key={item.id}
                    active={activeCrop.id === item.id}
                    onClick={() => setSelectedId(item.id)}
                  >
                    {item.crop} ·{' '}
                    {t(`advisory.seasons.${item.season}`, {
                      defaultValue: item.season,
                    })}
                  </Tag>
                ))}
              </div>
            </div>
          </div>

          {/* Agronomic Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-10 border-b border-ink-900/12">
            <div>
              <Label>{t('advisory.durationLabel')}</Label>
              <p className="font-display text-2xl text-ink-900 mt-1">
                {activeCrop.duration}
              </p>
            </div>
            <div>
              <Label>{t('advisory.soilPhLabel')}</Label>
              <p className="font-display text-2xl text-ink-900 mt-1 tabular-nums">
                {activeCrop.soilPh}
              </p>
            </div>
            <div>
              <Label accent>{t('advisory.yieldLabel')}</Label>
              <p className="font-display text-2xl text-forest-900 mt-1">
                {activeCrop.expectedYield}
              </p>
            </div>
          </div>

          {/* Scroll-Drawn Vertical 6-Stage Timeline */}
          <div ref={timelineRef} className="relative pl-8 sm:pl-14 space-y-12">
            {/* Background Hairline Track */}
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-5 top-2 bottom-2 w-px bg-ink-900/15"
            />

            {/* Self-Drawing Forest 900 Line */}
            <div
              ref={spineRef}
              aria-hidden="true"
              style={{
                transformOrigin: 'top center',
                transform: shouldReduceMotion ? 'scaleY(1)' : undefined,
              }}
              className="absolute left-[11.5px] sm:left-[19.5px] top-2 bottom-2 w-[2px] bg-forest-900 will-change-transform"
            />

            {activeCrop.stages.map((stage) => (
              <article
                key={`${activeCrop.id}-${stage.step}`}
                className="relative pb-10 border-b border-ink-900/12 last:border-b-0"
              >
                {/* Milestone Node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full bg-ivory-50 border-2 border-forest-900"
                />

                <div className="editorial-grid gap-y-4">
                  <div className="col-span-12 lg:col-span-4 space-y-1">
                    <Label accent>
                      {stage.step} · {stage.window}
                    </Label>
                    <Heading as="h2" size="md">
                      {stage.stage}
                    </Heading>
                  </div>

                  <div className="col-span-12 lg:col-span-8 space-y-4">
                    <Body tone="ink">{stage.summary}</Body>
                    <ul className="space-y-2 border-l border-ink-900/15 pl-4">
                      {stage.notes.map((note, idx) => (
                        <li key={idx} className="text-sm text-stone-500 leading-[1.6]">
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default Advisory;
