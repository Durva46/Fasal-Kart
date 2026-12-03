import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth, type UserRole } from '../hooks/useAuth';
import {
  PageTransition,
  Display,
  Body,
  Label,
  Input,
  Select,
  Button,
} from '../components';

/**
 * Protected Profile page with editable farmer/buyer account details.
 */
export function Profile() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    role: (user?.role || 'Farmer') as UserRole,
    phone: user?.phone || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    farmSize: user?.farmSize || '',
    primaryCrops: user?.primaryCrops || '',
    upiId: user?.upiId || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container max-w-3xl space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-ink-900/12">
            <div className="space-y-3">
              <Label accent>{t('profile.eyebrow')}</Label>
              <Display size="lg">{t('profile.title')}</Display>
              <Body size="sm">
                {t('profile.subtitle')}
              </Body>
            </div>
            <Button variant="text" to="/dashboard">
              {t('common.backToDashboard')}
            </Button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                label={t('profile.fullName')}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Select
                label={t('profile.role')}
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as UserRole })
                }
                options={[
                  { value: 'Farmer', label: t('auth.roleFarmer') },
                  { value: 'Buyer', label: t('auth.roleBuyer') },
                ]}
              />
              <Input
                label={t('profile.phone')}
                type="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
              <Input
                label={t('profile.upiId')}
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              />
              <Input
                label={t('profile.village')}
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
              <Input
                label={t('profile.district')}
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />
              <Input
                label={t('profile.state')}
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              <Input
                label={t('profile.farmSize')}
                value={form.farmSize}
                onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
              />
            </div>

            <Input
              label={t('profile.primaryCrops')}
              value={form.primaryCrops}
              onChange={(e) =>
                setForm({ ...form, primaryCrops: e.target.value })
              }
            />

            <div className="pt-4 border-t border-ink-900/12 flex items-center justify-between gap-4">
              {saved ? (
                <p role="status" className="text-xs text-forest-700 font-medium">
                  {t('profile.savedMessage')}
                </p>
              ) : (
                <span />
              )}
              <Button type="submit" variant="primary" size="lg">
                {t('common.saveChanges')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}

export default Profile;
