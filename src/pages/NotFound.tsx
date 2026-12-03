import { useTranslation } from 'react-i18next';
import { PageTransition, Display, Body, Label, Button } from '../components';

/**
 * Refined typography-only 404 Not Found page.
 */
export function NotFound() {
  const { t } = useTranslation();

  return (
    <PageTransition>
      <div className="pt-32 lg:pt-44 pb-section-lg bg-ivory-50">
        <div className="editorial-container">
          <div className="editorial-grid items-end hairline-divider pt-10 gap-y-8">
            <div className="col-span-12 lg:col-span-7 space-y-5">
              <Label accent>{t('notFound.eyebrow')}</Label>
              <Display size="2xl">404</Display>
              <Display size="lg">{t('notFound.title')}</Display>
            </div>

            <div className="col-span-12 lg:col-span-5 space-y-6">
              <Body>{t('notFound.body')}</Body>
              <div className="flex flex-wrap items-center gap-6">
                <Button variant="primary" to="/">
                  {t('common.returnHome')}
                </Button>
                <Button variant="text" to="/marketplace">
                  {t('common.exploreMarketplace')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default NotFound;
