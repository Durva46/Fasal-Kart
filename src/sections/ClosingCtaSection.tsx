import { useTranslation } from 'react-i18next';
import { Section } from '../components/ui/Section';
import { Display, Body, Label } from '../components/ui/Typography';
import { Button } from '../components/ui/Button';

/**
 * Full-width Forest 900 closing call to action with an oversized headline and single CTA.
 */
export function ClosingCtaSection() {
  const { t } = useTranslation();

  return (
    <Section surface="forest" className="border-t border-ivory-50/15">
      <div className="editorial-grid">
        <div className="col-span-12 lg:col-span-10 space-y-8">
          <Label className="text-sage-300" accent>
            {t('home.closingLabel')}
          </Label>

          <Display size="2xl" reveal className="text-ivory-50">
            {t('home.closingTitle')}
          </Display>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
            <Body size="lg" tone="ivory" className="max-w-md text-sage-300">
              {t('home.closingBody')}
            </Body>

            <Button
              variant="primary"
              size="lg"
              to="/marketplace"
              className="bg-ivory-50 text-forest-900 border-ivory-50 hover:bg-sage-300 hover:border-sage-300 shrink-0"
            >
              {t('hero.exploreCta')}
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
