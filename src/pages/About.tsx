import { useTranslation } from 'react-i18next';
import { PageTransition, Display, Heading, Body, Label, Button, Section } from '../components';

const PRINCIPLES = [
  {
    index: '01',
    titleKey: 'about.p1Title',
    textKey: 'about.p1Text',
  },
  {
    index: '02',
    titleKey: 'about.p2Title',
    textKey: 'about.p2Text',
  },
  {
    index: '03',
    titleKey: 'about.p3Title',
    textKey: 'about.p3Text',
  },
];

/**
 * Editorial About page detailing FasalKart mission, cooperative standards, and support desk.
 */
export function About() {
  const { t } = useTranslation();

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 bg-ivory-50">
        <Section reveal={false} className="pt-0 pb-16 lg:pb-24">
          <div className="editorial-grid items-end gap-y-8 pb-10 border-b border-ink-900/12">
            <div className="col-span-12 lg:col-span-8 space-y-5">
              <Label accent>{t('about.eyebrow')}</Label>
              <Display size="xl" reveal>
                {t('about.headline')}
              </Display>
            </div>
            <div className="col-span-12 lg:col-span-4 space-y-4">
              <Body>
                {t('about.intro')}
              </Body>
              <Button variant="text" to="/marketplace">
                {t('common.exploreMarketplace')}
              </Button>
            </div>
          </div>
        </Section>

        <Section divider className="pt-16">
          <div className="editorial-grid gap-y-12">
            <div className="col-span-12 lg:col-span-4 space-y-2">
              <Label accent>{t('about.principlesEyebrow')}</Label>
              <Heading size="md">{t('about.principlesHeading')}</Heading>
            </div>

            <div className="col-span-12 lg:col-span-8 divide-y divide-ink-900/12 border-y border-ink-900/12">
              {PRINCIPLES.map((item) => (
                <div key={item.index} className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-2">
                    <Label>{item.index}</Label>
                  </div>
                  <div className="sm:col-span-10 space-y-2">
                    <Heading as="h3" size="sm">
                      {t(item.titleKey)}
                    </Heading>
                    <Body size="sm">{t(item.textKey)}</Body>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section surface="forest">
          <div className="editorial-grid gap-y-8 items-end">
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <Label className="text-sage-300" accent>
                {t('about.deskEyebrow')}
              </Label>
              <Heading size="lg" className="text-ivory-50">
                {t('about.deskHeading')}
              </Heading>
            </div>
            <div className="col-span-12 lg:col-span-5 space-y-2 text-sm text-sage-300 lg:text-right">
              <p className="font-display text-2xl text-ivory-50">1800-123-4567</p>
              <p>namaste@fasalkart.in · {t('about.deskHours')}</p>
              <p>Pune · Nashik · Indore · Ludhiana</p>
            </div>
          </div>
        </Section>
      </div>
    </PageTransition>
  );
}

export default About;
