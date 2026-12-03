import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Phone,
  MapPin,
  Sprout,
  CreditCard,
  Save,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  PageTransition,
  SectionHeading,
  Card,
  Input,
  Button,
  Badge,
} from '../components';

/**
 * Protected Profile page with editable farmer/buyer account details persisted via AuthContext.
 */
export function Profile() {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    role: user?.role || 'Farmer',
    phone: user?.phone || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    farmSize: user?.farmSize || '',
    primaryCrops: user?.primaryCrops || '',
    upiId: user?.upiId || '',
  });
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const initials = (form.name || 'FK')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionHeading
            eyebrow="Account Settings"
            title="Your FasalKart Profile"
            subtitle="Keep your farm location and payout UPI handle up to date for faster settlements."
            as="h1"
            animate={false}
          />
          <Link to="/dashboard">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Summary Banner */}
        <Card variant="cream" padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-forest-gradient text-white font-heading text-2xl font-bold flex items-center justify-center shadow-soft shrink-0">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-bold text-deep">
                    {form.name || 'Kisan Member'}
                  </h2>
                  <Badge
                    variant="green"
                    size="sm"
                    icon={<ShieldCheck className="w-3.5 h-3.5" />}
                  >
                    KYC Verified
                  </Badge>
                </div>
                <p className="text-sm text-soil/75 mt-1">
                  {form.role} · +91 {form.phone} · {form.village},{' '}
                  {form.district}
                </p>
              </div>
            </div>

            <Badge variant="gold">{form.role} Account</Badge>
          </div>
        </Card>

        {/* Editable Form */}
        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                leftIcon={<User className="w-4 h-4 text-fresh-dark" />}
                required
              />

              <div>
                <label className="block font-heading text-sm font-semibold text-soil mb-2">
                  Account Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-body text-base text-soil cursor-pointer"
                >
                  <option value="Farmer">Farmer / Kisan</option>
                  <option value="Buyer">Buyer / Mandi Trader</option>
                </select>
              </div>

              <Input
                label="Mobile Number"
                type="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                leftIcon={<Phone className="w-4 h-4 text-fresh-dark" />}
                required
              />

              <Input
                label="Payout UPI ID"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                leftIcon={<CreditCard className="w-4 h-4 text-fresh-dark" />}
              />

              <Input
                label="Village / Town"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                leftIcon={<MapPin className="w-4 h-4 text-fresh-dark" />}
              />

              <Input
                label="District"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />

              <Input
                label="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />

              <Input
                label="Farm Land / Business Size"
                value={form.farmSize}
                onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
              />
            </div>

            <Input
              label="Primary Crops Grown / Traded"
              value={form.primaryCrops}
              onChange={(e) =>
                setForm({ ...form, primaryCrops: e.target.value })
              }
              leftIcon={<Sprout className="w-4 h-4 text-fresh-dark" />}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <AnimatePresence>
                {savedToast && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-fresh/15 text-deep font-heading text-sm font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4 text-fresh-dark" />
                    <span>Profile details saved!</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Save className="w-5 h-5" />}
                className="ml-auto"
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageTransition>
  );
}

export default Profile;
