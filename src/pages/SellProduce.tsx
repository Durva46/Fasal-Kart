import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Upload, X } from 'lucide-react';
import { EDITORIAL_DURATION, EDITORIAL_EASE } from '../lib/motion';
import { cn } from '../lib/cn';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Input,
  Select,
  Tag,
  Button,
} from '../components';

const CROP_PRESETS = [
  'Sharbati Wheat',
  'Red Onion N-53',
  'Soybean JS-9560',
  'Basmati 1121',
  'Cotton Shankar-6',
];

const SAMPLE_PRODUCE_PHOTO =
  'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=1000&q=85';

const FORM_STEPS = [
  { num: 1, title: 'Crop Details' },
  { num: 2, title: 'Pricing & Photography' },
  { num: 3, title: 'Review & Publish' },
];

/**
 * Multi-step editorial Produce Listing form with progress bar,
 * image upload preview, and drawn-checkmark confirmation state.
 */
export function SellProduce() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const [step, setStep] = useState(1);
  const [crop, setCrop] = useState('Sharbati Wheat');
  const [grade, setGrade] = useState('Grade A');
  const [quantity, setQuantity] = useState('35');
  const [unit, setUnit] = useState('Quintals');
  const [price, setPrice] = useState('2740');
  const [location, setLocation] = useState('Sehore, Madhya Pradesh');
  const [photoPreview, setPhotoPreview] = useState('');
  const [lotId, setLotId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const estimatedTotal =
    Number(quantity) > 0 && Number(price) > 0
      ? Number(quantity) * Number(price)
      : 0;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const goNext = () => {
    setError('');
    if (step === 1) {
      if (!crop.trim() || Number(quantity) <= 0) {
        setError('Please enter a valid crop name and quantity.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (Number(price) <= 0 || !location.trim()) {
        setError('Please enter an expected rate and village / market location.');
        return;
      }
      setStep(3);
    }
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    setLotId(`LOT-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  const resetForm = () => {
    setLotId(null);
    setStep(1);
    setPhotoPreview('');
    setError('');
  };

  if (lotId) {
    return (
      <PageTransition>
        <div className="pt-28 lg:pt-40 pb-section-sm lg:pb-section-lg bg-ivory-50">
          <div className="editorial-container max-w-2xl space-y-8">
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
              <motion.circle
                cx="32"
                cy="32"
                r="29"
                stroke="#0E2418"
                strokeWidth="1.75"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: EDITORIAL_DURATION.base, ease: EDITORIAL_EASE }}
              />
              <motion.path
                d="M20 33L28 41L44 24"
                stroke="#0E2418"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: EDITORIAL_DURATION.fast,
                  delay: shouldReduceMotion ? 0 : 0.35,
                  ease: EDITORIAL_EASE,
                }}
              />
            </svg>

            <div className="space-y-4 pb-8 border-b border-ink-900/12">
              <Label accent>Lot Published · #{lotId}</Label>
              <Display size="lg">Your harvest lot is now live.</Display>
              <Body>
                Verified institutional buyers near <strong>{location}</strong>{' '}
                can now place direct bids for your{' '}
                <strong>
                  {quantity} {unit} of {crop}
                </strong>
                .
              </Body>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" onClick={resetForm}>
                List Another Lot
              </Button>
              <Button variant="text" to="/market-prices">
                Check Market Prices
              </Button>
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="pt-28 lg:pt-36 pb-section-sm lg:pb-section-lg bg-ivory-50">
        <div className="editorial-container max-w-4xl space-y-12">
          {/* Header + Progress Bar */}
          <div className="space-y-8 pb-8 border-b border-ink-900/12">
            <div className="space-y-4">
              <Label accent>Direct Trade</Label>
              <Display size="xl">{t('pages.sellProduce')}</Display>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {FORM_STEPS.map((s) => {
                const active = step >= s.num;
                return (
                  <div key={s.num} className="space-y-2">
                    <div
                      className={cn(
                        'h-[2px] w-full transition-colors duration-500 ease-editorial',
                        active ? 'bg-forest-900' : 'bg-ink-900/15'
                      )}
                    />
                    <p
                      className={cn(
                        'text-xs font-sans',
                        active ? 'text-ink-900 font-medium' : 'text-stone-500'
                      )}
                    >
                      0{s.num} · {s.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handlePublish} className="space-y-10">
            {/* Step 1: Crop Details */}
            {step === 1 && (
              <div className="space-y-8">
                <div className="space-y-3">
                  <Label>Select Crop</Label>
                  <div className="flex flex-wrap gap-2">
                    {CROP_PRESETS.map((preset) => (
                      <Tag
                        key={preset}
                        active={crop === preset}
                        onClick={() => setCrop(preset)}
                      >
                        {preset}
                      </Tag>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label="Crop Name & Variety"
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    required
                  />
                  <Select
                    label="Quality Grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    options={[
                      { value: 'Grade A', label: 'Grade A (Cleaned & Graded)' },
                      { value: 'Organic Certified', label: 'Organic Certified' },
                      { value: 'FAQ Standard', label: 'FAQ Standard' },
                    ]}
                  />
                  <Input
                    label="Quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                  <Select
                    label="Unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    options={[
                      { value: 'Quintals', label: 'Quintals (100 kg)' },
                      { value: 'Tonnes', label: 'Metric Tonnes' },
                      { value: 'Kg', label: 'Kilograms (Kg)' },
                    ]}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Pricing & Image Upload Preview */}
            {step === 2 && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label={`Expected Rate (₹ / ${unit})`}
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                  <Input
                    label="Village / Nearest Mandi"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>

                {estimatedTotal > 0 && (
                  <div className="py-5 border-y border-ink-900/12 flex items-baseline justify-between">
                    <Label>Estimated Lot Value</Label>
                    <span className="font-display text-3xl text-ink-900 tabular-nums">
                      ₹{estimatedTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Produce Photograph</Label>
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(SAMPLE_PRODUCE_PHOTO)}
                      className="text-xs font-medium text-forest-900 hover:underline cursor-pointer"
                    >
                      Use sample photograph
                    </button>
                  </div>

                  {photoPreview ? (
                    <div className="relative aspect-[16/9] rounded-card overflow-hidden border border-ink-900/15">
                      <img
                        src={photoPreview}
                        alt="Uploaded crop preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoPreview('')}
                        aria-label="Remove uploaded image"
                        className="absolute top-3 right-3 w-10 h-10 rounded-pill bg-ivory-50/95 border border-ink-900/15 inline-flex items-center justify-center text-ink-900 cursor-pointer"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-44 rounded-card border border-dashed border-ink-900/25 hover:border-forest-900 cursor-pointer transition-colors p-6 text-center">
                      <Upload className="w-5 h-5 text-stone-500 mb-3" strokeWidth={1.5} />
                      <p className="font-sans text-sm font-medium text-ink-900">
                        Select a clear daylight crop photo
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        JPG or PNG recommended
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Review & Publish */}
            {step === 3 && (
              <div className="space-y-6">
                <Heading size="md">Review Harvest Ledger</Heading>
                <div className="divide-y divide-ink-900/12 border-y border-ink-900/12 text-sm">
                  <div className="py-4 flex justify-between">
                    <span className="text-stone-500">Crop &amp; Grade</span>
                    <span className="font-medium text-ink-900">
                      {crop} · {grade}
                    </span>
                  </div>
                  <div className="py-4 flex justify-between">
                    <span className="text-stone-500">Quantity</span>
                    <span className="font-medium text-ink-900">
                      {quantity} {unit}
                    </span>
                  </div>
                  <div className="py-4 flex justify-between">
                    <span className="text-stone-500">Target Rate</span>
                    <span className="font-medium text-ink-900 tabular-nums">
                      ₹{Number(price).toLocaleString('en-IN')} / {unit}
                    </span>
                  </div>
                  <div className="py-4 flex justify-between">
                    <span className="text-stone-500">Origin Location</span>
                    <span className="font-medium text-ink-900">{location}</span>
                  </div>
                  <div className="py-4 flex justify-between items-baseline">
                    <span className="text-stone-500">Estimated Total</span>
                    <span className="font-display text-2xl text-forest-900 tabular-nums">
                      ₹{estimatedTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-ink-900/12 flex items-center justify-between gap-4">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="text"
                  arrow="none"
                  onClick={() => setStep((s) => s - 1)}
                >
                  Back
                </Button>
              ) : (
                <span />
              )}

              {step < 3 ? (
                <Button type="button" variant="primary" size="lg" onClick={goNext}>
                  Continue
                </Button>
              ) : (
                <Button type="submit" variant="primary" size="lg">
                  Publish Harvest Lot
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}

export default SellProduce;
