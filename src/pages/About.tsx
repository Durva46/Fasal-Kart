import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarCheck2,
  Github,
  Languages,
  Linkedin,
  Mail,
  Mic,
  ShoppingBag,
  TrendingUp,
  Wifi,
} from 'lucide-react';
import { CREATOR_DATA, type CreatorFeatureId } from '../data/creator';
import { useLanguage, useLowDataMode } from '../hooks';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import { PageTransition, Display, Heading, Body, Label, Section } from '../components';

const CREATOR_ASSET_MAP = import.meta.glob('../assets/creator/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const FEATURE_ICONS: Record<CreatorFeatureId, typeof ShoppingBag> = {
  marketplace: ShoppingBag,
  marketPricesForecast: TrendingUp,
  cropCalendar: CalendarCheck2,
  kisanMitra: Mic,
  multilingual: Languages,
  lowData: Wifi,
};

function resolveCreatorPhoto(photoPath: string): string | null {
  if (!photoPath) return null;
  const fileName = photoPath.split('/').pop()?.toLowerCase();
  if (!fileName) return null;
  for (const [assetPath, resolvedUrl] of Object.entries(CREATOR_ASSET_MAP)) {
    if (assetPath.toLowerCase().endsWith(`/${fileName}`)) {
      return resolvedUrl;
    }
  }
  return null;
}

/**
 * Editorial "About the Creator" page reading profile data from src/data/creator.ts.
 */
export function About() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { isLowData } = useLowDataMode();
  const shouldReduceMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  const isEnglish = language === 'EN';
  const photoSrc = resolveCreatorPhoto(CREATOR_DATA.photo);
  const showPhoto = Boolean(photoSrc && !imgError);

  useEffect(() => {
    document.title = t('aboutCreator.pageTitle');
    const metaDesc = document.querySelector('meta[name="description"]');
    const previousContent = metaDesc?.getAttribute('content') || '';
    if (metaDesc) {
      metaDesc.setAttribute('content', t('aboutCreator.metaDescription'));
    }
    return () => {
      if (metaDesc && previousContent) {
        metaDesc.setAttribute('content', previousContent);
      }
    };
  }, [t]);

  const roleText = isEnglish
    ? CREATOR_DATA.role
    : t('aboutCreator.role', { defaultValue: CREATOR_DATA.role });

  const shortBioText = isEnglish
    ? CREATOR_DATA.shortBio
    : t('aboutCreator.shortBio', { defaultValue: CREATOR_DATA.shortBio });

  const whyText = isEnglish
    ? CREATOR_DATA.whyIBuiltThis
    : t('aboutCreator.whyIBuiltThis', { defaultValue: CREATOR_DATA.whyIBuiltThis });

  const learnedItems = isEnglish
    ? CREATOR_DATA.whatILearned
    : CREATOR_DATA.whatILearned.map((item, idx) =>
        t(`aboutCreator.learned.${idx}`, { defaultValue: item })
      );

  const contactLinks = [
    CREATOR_DATA.links.linkedin
      ? {
          id: 'linkedin',
          label: t('aboutCreator.contact.linkedin'),
          href: CREATOR_DATA.links.linkedin,
          icon: Linkedin,
          external: true,
        }
      : null,
    CREATOR_DATA.links.github
      ? {
          id: 'github',
          label: t('aboutCreator.contact.github'),
          href: CREATOR_DATA.links.github,
          icon: Github,
          external: true,
        }
      : null,
    CREATOR_DATA.links.email
      ? {
          id: 'email',
          label: CREATOR_DATA.links.email,
          href: `mailto:${CREATOR_DATA.links.email}`,
          icon: Mail,
          external: false,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 bg-ivory-50">
        {/* 1. Hero: Headline, Short Intro, Square Portrait / Monogram */}
        <Section reveal={false} className="pt-0 pb-16 lg:pb-24">
          <div className="editorial-grid items-center gap-y-10 pb-12 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-7 space-y-6">
              <Label accent>{t('aboutCreator.eyebrow')}</Label>
              <Display size="xl" reveal={!isLowData}>
                {t('aboutCreator.heroHeadline', { firstName: CREATOR_DATA.firstName })}
              </Display>
              <p className="font-sans text-sm sm:text-base font-medium text-forest-900">
                {roleText} · {CREATOR_DATA.university}
              </p>
              <Body size="lg" className="max-w-2xl">
                {shortBioText}
              </Body>
            </div>

            <div className="col-span-12 lg:col-span-5 flex lg:justify-end">
              <motion.div
                initial={
                  shouldReduceMotion
                    ? false
                    : isLowData
                    ? { opacity: 0 }
                    : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: isLowData ? 0.2 : EDITORIAL_DURATION.base,
                  ease: isLowData ? 'easeOut' : EDITORIAL_EASE,
                }}
                className={cn(
                  'shrink-0',
                  showPhoto
                    ? isLowData
                      ? 'w-40 h-40 sm:w-44 sm:h-44 rounded-card overflow-hidden border border-ink-900/12 bg-sage-300/20'
                      : 'w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-card overflow-hidden border border-ink-900/12 bg-sage-300/20'
                    : 'w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-forest-900 text-ivory-50 border border-ink-900/15 flex items-center justify-center'
                )}
              >
                {showPhoto ? (
                  <img
                    src={photoSrc as string}
                    alt={CREATOR_DATA.photoAlt}
                    width={isLowData ? 176 : 320}
                    height={isLowData ? 176 : 320}
                    loading="eager"
                    decoding="async"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span
                    role="img"
                    aria-label={CREATOR_DATA.photoAlt}
                    className="font-display text-5xl sm:text-6xl tracking-tight text-ivory-50 select-none"
                  >
                    {CREATOR_DATA.initials}
                  </span>
                )}
              </motion.div>
            </div>
          </div>
        </Section>

        {/* 2. Why I Built This */}
        <Section className="pt-4 pb-16 lg:pb-24">
          <div className="editorial-grid gap-y-6">
            <div className="col-span-12 lg:col-span-4 space-y-2">
              <Label accent>{t('aboutCreator.whySectionLabel')}</Label>
              <Heading size="md">{t('aboutCreator.whySectionTitle')}</Heading>
            </div>
            <div className="col-span-12 lg:col-span-8">
              <blockquote className="font-display text-2xl sm:text-3xl lg:text-[34px] text-ink-900 leading-[1.35] tracking-tight border-l-2 border-ochre-500 pl-6 sm:pl-8">
                &ldquo;{whyText}&rdquo;
              </blockquote>
            </div>
          </div>
        </Section>

        {/* 3. What I Built */}
        <Section divider>
          <div className="space-y-10">
            <div className="max-w-2xl space-y-3">
              <Label accent>{t('aboutCreator.builtSectionLabel')}</Label>
              <Heading size="lg">{t('aboutCreator.builtSectionTitle')}</Heading>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {CREATOR_DATA.features.map((feature) => {
                const Icon = FEATURE_ICONS[feature.id];
                const featureTitle = isEnglish
                  ? feature.title
                  : t(feature.titleKey, { defaultValue: feature.title });
                const featureDesc = isEnglish
                  ? feature.description
                  : t(feature.descriptionKey, { defaultValue: feature.description });

                return (
                  <Link
                    key={feature.id}
                    to={feature.to}
                    className="group rounded-card border border-ink-900/12 p-6 space-y-4 bg-ivory-50 hover:border-forest-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-900 transition-colors duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-full border border-ink-900/12 flex items-center justify-center text-forest-900">
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 text-stone-500 group-hover:text-forest-900 transition-colors"
                        strokeWidth={1.5}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Heading as="h3" size="sm">
                        {featureTitle}
                      </Heading>
                      <Body size="sm">{featureDesc}</Body>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </Section>

        {/* 4. Skills and Tools */}
        <Section divider>
          <div className="editorial-grid gap-y-8 items-start">
            <div className="col-span-12 lg:col-span-4 space-y-2">
              <Label accent>{t('aboutCreator.skillsSectionLabel')}</Label>
              <Heading size="md">{t('aboutCreator.skillsSectionTitle')}</Heading>
            </div>
            <div className="col-span-12 lg:col-span-8 flex flex-wrap gap-2.5">
              {CREATOR_DATA.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-4 py-2 rounded-pill border border-ink-900/15 bg-ivory-50 font-sans text-xs sm:text-sm font-medium text-ink-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </Section>

        {/* 5. What I Learned */}
        <Section divider>
          <div className="editorial-grid gap-y-10">
            <div className="col-span-12 lg:col-span-4 space-y-2">
              <Label accent>{t('aboutCreator.learnedSectionLabel')}</Label>
              <Heading size="md">{t('aboutCreator.learnedSectionTitle')}</Heading>
            </div>

            <div className="col-span-12 lg:col-span-8 divide-y divide-ink-900/12 border-y border-ink-900/12">
              {learnedItems.map((point, idx) => (
                <div key={idx} className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                  <div className="sm:col-span-2">
                    <Label accent>{`0${idx + 1}`}</Label>
                  </div>
                  <div className="sm:col-span-10">
                    <Body size="base" tone="ink">
                      {point}
                    </Body>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* 7. Acknowledgements (Rendered only when non-empty) */}
        {CREATOR_DATA.acknowledgements.length > 0 && (
          <Section divider>
            <div className="editorial-grid gap-y-8">
              <div className="col-span-12 lg:col-span-4 space-y-2">
                <Label accent>{t('aboutCreator.acknowledgementsLabel')}</Label>
                <Heading size="md">{t('aboutCreator.acknowledgementsTitle')}</Heading>
              </div>
              <div className="col-span-12 lg:col-span-8 divide-y divide-ink-900/12 border-y border-ink-900/12">
                {CREATOR_DATA.acknowledgements.map((ack) => (
                  <div key={ack.name} className="py-5 flex items-baseline justify-between gap-4">
                    <span className="font-display text-lg text-ink-900">{ack.name}</span>
                    {ack.role && <span className="text-sm text-stone-500">{ack.role}</span>}
                  </div>
                ))}
              </div>
            </div>
          </Section>
        )}

        {/* 6. Get in Touch + Closing Prototype Note */}
        <Section surface="forest">
          <div className="editorial-grid gap-y-8 items-end">
            <div className="col-span-12 lg:col-span-6 space-y-4">
              <Label className="text-sage-300" accent>
                {t('aboutCreator.contactSectionLabel')}
              </Label>
              <Heading size="lg" className="text-ivory-50">
                {t('aboutCreator.contactSectionTitle')}
              </Heading>
              <p className="text-sm text-sage-300">
                {CREATOR_DATA.name} · {CREATOR_DATA.university}
              </p>
            </div>

            <div className="col-span-12 lg:col-span-6 flex flex-wrap lg:justify-end gap-3">
              {contactLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="min-h-[44px] px-5 py-2.5 rounded-pill border border-ivory-50/30 bg-ivory-50/5 hover:bg-ivory-50 hover:text-forest-900 text-ivory-50 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory-50"
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>

            <div className="col-span-12 pt-8 border-t border-ivory-50/15">
              <p className="text-xs sm:text-sm text-sage-300/90">
                {t('aboutCreator.closingNote')}
              </p>
            </div>
          </div>
        </Section>
      </div>
    </PageTransition>
  );
}

export default About;
