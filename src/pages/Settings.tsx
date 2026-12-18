import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Checkbox,
  Select,
} from '../components';
import { useLanguage, useLowDataMode, LANGUAGE_OPTIONS, type LanguageCode } from '../hooks';

/**
 * Settings page for language preference and Low Data Mode on techathon-navigator.
 */
export function Settings() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { isLowData, setLowData } = useLowDataMode();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLowDataToggle = (val: boolean) => {
    setLowData(val);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <PageTransition>
      <div className="pt-28 pb-20 editorial-container max-w-3xl space-y-10">
        <div className="space-y-3 border-b border-ink-900/12 pb-8">
          <Label accent>{t('settings.eyebrow')}</Label>
          <Display size="lg">{t('settings.title')}</Display>
          <Body>{t('settings.subtitle')}</Body>
          {savedNotice && (
            <p className="text-xs font-medium text-forest-700">
              {t('settings.savedNotice')}
            </p>
          )}
        </div>

        <section className="space-y-4 pb-10 border-b border-ink-900/12">
          <Heading size="md">{t('settings.languageHeading')}</Heading>
          <div className="max-w-xs">
            <Select
              label={t('settings.preferredLanguage')}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              options={LANGUAGE_OPTIONS.map((opt) => ({
                value: opt.code,
                label: `${opt.nativeName} (${opt.shortLabel})`,
              }))}
            />
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="md">{t('settings.lowDataHeading')}</Heading>
          <Checkbox
            label={t('settings.lowDataLabel')}
            description={t('settings.lowDataDesc')}
            checked={isLowData}
            onChange={handleLowDataToggle}
          />
        </section>
      </div>
    </PageTransition>
  );
}

export default Settings;
