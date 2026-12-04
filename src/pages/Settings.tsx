import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useLanguage, useLowDataMode, LANGUAGE_OPTIONS, type LanguageCode } from '../hooks';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Checkbox,
  Select,
  Button,
} from '../components';

/**
 * Protected Settings page managing notification toggles, language, and session sign-out.
 */
export function Settings() {
  const { t } = useTranslation();
  const { user, updatePreferences, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { isLowData, setLowData } = useLowDataMode();
  const navigate = useNavigate();

  const [savedNotice, setSavedNotice] = useState(false);

  const prefs = user?.preferences || {
    mandiAlerts: true,
    weatherAlerts: true,
    bidAlerts: true,
    smsReceipts: true,
  };

  const togglePref = (key: keyof typeof prefs, val: boolean) => {
    updatePreferences({ [key]: val });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSignOut = () => {
    logout();
    navigate('/sign-in');
  };

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container max-w-3xl space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-ink-900/12">
            <div className="space-y-3">
              <Label accent>{t('settings.eyebrow')}</Label>
              <Display size="lg">{t('settings.title')}</Display>
              <Body size="sm">
                {t('settings.subtitle')}
              </Body>
            </div>
            <Button variant="text" to="/dashboard">
              {t('common.backToDashboard')}
            </Button>
          </div>

          {/* Language Preference */}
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

          {/* Low Data Mode Preference */}
          <section className="space-y-4 pb-10 border-b border-ink-900/12">
            <Heading size="md">{t('settings.lowDataHeading')}</Heading>
            <Checkbox
              label={t('settings.lowDataLabel')}
              description={t('settings.lowDataDesc')}
              checked={isLowData}
              onChange={(v) => {
                setLowData(v);
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 1800);
              }}
            />
          </section>

          {/* Notification Preferences */}
          <section className="space-y-6 pb-10 border-b border-ink-900/12">
            <div className="flex items-baseline justify-between">
              <Heading size="md">{t('settings.alertsHeading')}</Heading>
              {savedNotice && (
                <span role="status" className="text-xs text-forest-700">
                  {t('settings.savedNotice')}
                </span>
              )}
            </div>

            <div className="space-y-5">
              <Checkbox
                label={t('settings.mandiAlerts')}
                description={t('settings.mandiAlertsDesc')}
                checked={prefs.mandiAlerts}
                onChange={(v) => togglePref('mandiAlerts', v)}
              />
              <Checkbox
                label={t('settings.weatherAlerts')}
                description={t('settings.weatherAlertsDesc')}
                checked={prefs.weatherAlerts}
                onChange={(v) => togglePref('weatherAlerts', v)}
              />
              <Checkbox
                label={t('settings.bidAlerts')}
                description={t('settings.bidAlertsDesc')}
                checked={prefs.bidAlerts}
                onChange={(v) => togglePref('bidAlerts', v)}
              />
              <Checkbox
                label={t('settings.smsReceipts')}
                description={t('settings.smsReceiptsDesc')}
                checked={prefs.smsReceipts}
                onChange={(v) => togglePref('smsReceipts', v)}
              />
            </div>
          </section>

          {/* Session Sign Out */}
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Heading as="h3" size="sm">
                {t('settings.sessionHeading')}
              </Heading>
              <Body size="sm">
                +91 {user?.phone} ({user?.role === 'Buyer' ? t('auth.roleBuyer') : t('auth.roleFarmer')})
              </Body>
            </div>
            <Button variant="secondary" arrow="none" onClick={handleSignOut}>
              {t('settings.signOutAction')}
            </Button>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

export default Settings;
