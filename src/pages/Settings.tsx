import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLanguage, LANGUAGE_OPTIONS, type LanguageCode } from '../hooks';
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
  const { user, updatePreferences, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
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
              <Label accent>Preferences</Label>
              <Display size="lg">Settings</Display>
              <Body size="sm">
                Configure regional language, mandi alerts, and session security.
              </Body>
            </div>
            <Button variant="text" to="/dashboard">
              Back to Dashboard
            </Button>
          </div>

          {/* Language Preference */}
          <section className="space-y-4 pb-10 border-b border-ink-900/12">
            <Heading size="md">Interface Language</Heading>
            <div className="max-w-xs">
              <Select
                label="Preferred Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                options={LANGUAGE_OPTIONS.map((opt) => ({
                  value: opt.code,
                  label: `${opt.nativeName} (${opt.shortLabel})`,
                }))}
              />
            </div>
          </section>

          {/* Notification Preferences */}
          <section className="space-y-6 pb-10 border-b border-ink-900/12">
            <div className="flex items-baseline justify-between">
              <Heading size="md">Dispatches &amp; Alerts</Heading>
              {savedNotice && (
                <span role="status" className="text-xs text-forest-700">
                  Preference updated
                </span>
              )}
            </div>

            <div className="space-y-5">
              <Checkbox
                label="Daily APMC Mandi Spreads"
                description="Receive morning price alerts for crops in your registered district."
                checked={prefs.mandiAlerts}
                onChange={(v) => togglePref('mandiAlerts', v)}
              />
              <Checkbox
                label="Micro-Climate Rain Advisories"
                description="Notify 24 hours ahead of rainfall windows impacting foliar sprays."
                checked={prefs.weatherAlerts}
                onChange={(v) => togglePref('weatherAlerts', v)}
              />
              <Checkbox
                label="Institutional Buyer Bids"
                description="Immediate alerts when a buyer submits an offer on an active crop lot."
                checked={prefs.bidAlerts}
                onChange={(v) => togglePref('bidAlerts', v)}
              />
              <Checkbox
                label="SMS Settlement Receipts"
                description="Send confirmation SMS messages upon IMPS payout release."
                checked={prefs.smsReceipts}
                onChange={(v) => togglePref('smsReceipts', v)}
              />
            </div>
          </section>

          {/* Session Sign Out */}
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Heading as="h3" size="sm">
                Active Session
              </Heading>
              <Body size="sm">
                Signed in as +91 {user?.phone} ({user?.role})
              </Body>
            </div>
            <Button variant="secondary" arrow="none" onClick={handleSignOut}>
              Sign out of FasalKart
            </Button>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

export default Settings;
