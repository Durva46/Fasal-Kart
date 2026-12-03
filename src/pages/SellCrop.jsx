import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wheat,
  Upload,
  ImagePlus,
  X,
  IndianRupee,
  MapPin,
  Sparkles,
  PlusCircle,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react';
import {
  PageTransition,
  SectionHeading,
  Card,
  Input,
  Button,
  Badge,
} from '../components';

const QUICK_CROPS = [
  'Sharbati Wheat',
  'Red Onion',
  'Soybean',
  'Cotton (Narma)',
  'Basmati Paddy',
  'Hybrid Tomato',
];

const SAMPLE_CROP_IMAGE =
  'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80';

const INITIAL_LISTINGS = [
  {
    id: 'LOT-48102',
    crop: 'Red Onion (N-53)',
    quantity: 25,
    unit: 'Quintals',
    price: 2240,
    location: 'Niphad, Nashik',
    grade: 'Grade A',
    image:
      'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
    listedAt: 'Today, 9:15 AM',
  },
];

/**
 * Sell Your Crop page: interactive produce listing form with live photo upload preview
 * and animated success celebration.
 */
export function SellCrop() {
  const [crop, setCrop] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('Quintals');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [grade, setGrade] = useState('Grade A');
  const [photoPreview, setPhotoPreview] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedLot, setSubmittedLot] = useState(null);
  const [listings, setListings] = useState(INITIAL_LISTINGS);

  const estimatedTotal =
    Number(quantity) > 0 && Number(price) > 0
      ? Number(quantity) * Number(price)
      : 0;

  const handlePhotoUpload = (e) => {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!crop.trim() || !quantity || !price || !location.trim()) {
      setFormError('Please enter crop name, quantity, expected price, and village/mandi.');
      return;
    }

    setFormError('');
    const newLot = {
      id: `LOT-${Math.floor(10000 + Math.random() * 90000)}`,
      crop: crop.trim(),
      quantity: Number(quantity),
      unit,
      price: Number(price),
      location: location.trim(),
      grade,
      image: photoPreview || SAMPLE_CROP_IMAGE,
      listedAt: 'Just now',
    };

    setListings((prev) => [newLot, ...prev]);
    setSubmittedLot(newLot);
  };

  const handleListAnother = () => {
    setSubmittedLot(null);
    setCrop('');
    setQuantity('');
    setPrice('');
    setPhotoPreview('');
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <SectionHeading
          eyebrow="Zero-Commission Direct Trade"
          title="Sell Your Crop Directly to Verified Buyers"
          subtitle="List your fresh harvest in under a minute, upload a crop photo, and receive direct offers with 24-hour bank payouts."
          as="h1"
          animate={false}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form or Animated Success State */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {submittedLot ? (
                <motion.div
                  key="sell-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                >
                  <Card padding="lg" className="text-center shadow-soft-lg space-y-5">
                    <div className="relative w-24 h-24 mx-auto rounded-full bg-fresh/15 border-4 border-fresh/30 flex items-center justify-center shadow-glow-green">
                      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
                        <motion.path
                          d="M18 33L28 43L46 23"
                          stroke="#1B5E20"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                      </svg>
                    </div>

                    <Badge variant="green">
                      Listing Live · #{submittedLot.id}
                    </Badge>

                    <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-deep">
                      Your Harvest is Listed on FasalKart!
                    </h2>
                    <p className="text-soil/80 max-w-md mx-auto">
                      Verified buyers within 120 km of{' '}
                      <strong>{submittedLot.location}</strong> can now send
                      direct purchase bids for your{' '}
                      <strong>
                        {submittedLot.quantity} {submittedLot.unit} of{' '}
                        {submittedLot.crop}
                      </strong>
                      .
                    </p>

                    <div className="bg-cream-soft rounded-2xl p-4 border border-soil/10 max-w-md mx-auto flex items-center justify-between text-sm">
                      <span className="text-soil/75">Expected Lot Value</span>
                      <span className="font-heading text-xl font-extrabold text-deep tabular-nums">
                        ₹
                        {(
                          submittedLot.quantity * submittedLot.price
                        ).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="pt-2">
                      <Button
                        variant="primary"
                        size="lg"
                        leftIcon={<PlusCircle className="w-5 h-5" />}
                        onClick={handleListAnother}
                      >
                        List Another Crop
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  key="sell-form"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <Card padding="lg">
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Quick Crop Chips */}
                      <div>
                        <p className="font-heading text-sm font-bold text-soil mb-2">
                          Quick Select Crop
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {QUICK_CROPS.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setCrop(item)}
                              className={[
                                'min-h-[44px] px-4 py-1.5 rounded-full text-xs font-heading font-semibold border transition-colors cursor-pointer',
                                crop === item
                                  ? 'bg-deep text-white border-deep'
                                  : 'bg-cream-soft text-soil border-soil/15 hover:border-fresh',
                              ].join(' ')}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      <Input
                        label="Crop Name & Variety"
                        placeholder="e.g. Sharbati Wheat (MP-306)"
                        value={crop}
                        onChange={(e) => setCrop(e.target.value)}
                        leftIcon={<Wheat className="w-4 h-4 text-fresh-dark" />}
                        required
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Input
                          label="Quantity"
                          type="number"
                          min="1"
                          placeholder="e.g. 30"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          required
                        />

                        <div>
                          <label className="block font-heading text-sm font-semibold text-soil mb-2">
                            Unit
                          </label>
                          <select
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-body text-base text-soil cursor-pointer"
                          >
                            <option value="Quintals">Quintals (100 kg)</option>
                            <option value="Kg">Kilograms (Kg)</option>
                            <option value="Tonnes">Metric Tonnes</option>
                          </select>
                        </div>

                        <Input
                          label={`Expected Price (₹/${unit === 'Kg' ? 'kg' : unit === 'Tonnes' ? 'tonne' : 'qtl'})`}
                          type="number"
                          min="1"
                          placeholder="e.g. 2700"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          leftIcon={
                            <IndianRupee className="w-4 h-4 text-fresh-dark" />
                          }
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          label="Village / Nearest Mandi"
                          placeholder="e.g. Sehore, Madhya Pradesh"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          leftIcon={<MapPin className="w-4 h-4 text-fresh-dark" />}
                          required
                        />

                        <div>
                          <label className="block font-heading text-sm font-semibold text-soil mb-2">
                            Quality Grade
                          </label>
                          <select
                            value={grade}
                            onChange={(e) => setGrade(e.target.value)}
                            className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-card border-2 border-soil/15 focus:border-fresh focus:outline-none font-body text-base text-soil cursor-pointer"
                          >
                            <option value="Grade A">Grade A (Clean & Graded)</option>
                            <option value="Organic Certified">
                              Organic Certified
                            </option>
                            <option value="FAQ Standard">FAQ Standard</option>
                          </select>
                        </div>
                      </div>

                      {/* Photo Upload Preview */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="font-heading text-sm font-semibold text-soil">
                            Crop Lot Photo (Builds Buyer Trust)
                          </label>
                          <button
                            type="button"
                            onClick={() => setPhotoPreview(SAMPLE_CROP_IMAGE)}
                            className="text-xs font-heading font-semibold text-deep hover:text-fresh-dark inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-harvest-dark" />
                            Use Sample Photo
                          </button>
                        </div>

                        {photoPreview ? (
                          <div className="relative rounded-3xl overflow-hidden border-2 border-fresh/40 bg-cream-soft h-52">
                            <img
                              src={photoPreview}
                              alt="Uploaded crop preview"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => setPhotoPreview('')}
                              aria-label="Remove uploaded photo"
                              className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-2xl bg-white/90 text-deep hover:bg-red-50 hover:text-red-600 inline-flex items-center justify-center shadow-sm cursor-pointer"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-40 rounded-3xl border-2 border-dashed border-soil/25 hover:border-fresh bg-cream-soft/80 cursor-pointer transition-colors p-6 text-center">
                            <div className="w-12 h-12 rounded-2xl bg-fresh/15 text-deep flex items-center justify-center mb-2">
                              <ImagePlus className="w-6 h-6" />
                            </div>
                            <p className="font-heading text-sm font-bold text-deep">
                              Tap to Upload Crop Photo
                            </p>
                            <p className="text-xs text-soil/70 mt-0.5">
                              JPG or PNG · Clear daylight photo recommended
                            </p>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      {estimatedTotal > 0 && (
                        <div className="rounded-2xl bg-deep-50/70 border border-fresh/30 p-4 flex items-center justify-between">
                          <span className="text-sm font-heading font-semibold text-deep">
                            Estimated Total Payout
                          </span>
                          <span className="font-heading text-2xl font-extrabold text-deep tabular-nums">
                            ₹{estimatedTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      {formError && (
                        <p
                          role="alert"
                          className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3"
                        >
                          {formError}
                        </p>
                      )}

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        leftIcon={<Upload className="w-5 h-5" />}
                      >
                        Publish Crop Listing
                      </Button>
                    </form>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Active Harvest Listings */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-deep flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-fresh-dark" />
                <span>Your Active Harvest Lots</span>
              </h2>
              <Badge variant="green" size="sm">
                {listings.length} Live
              </Badge>
            </div>

            <div className="space-y-4">
              {listings.map((lot) => (
                <motion.div
                  key={lot.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card padding="md" className="flex gap-4">
                    <img
                      src={lot.image}
                      alt={lot.crop}
                      loading="lazy"
                      decoding="async"
                      className="w-20 h-20 rounded-2xl object-cover border border-soil/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-heading font-bold text-fresh-dark">
                          #{lot.id}
                        </span>
                        <Badge variant="green" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                          {lot.grade}
                        </Badge>
                      </div>
                      <h3 className="font-heading text-base font-bold text-deep truncate mt-0.5">
                        {lot.crop}
                      </h3>
                      <p className="text-xs text-soil/75">
                        {lot.quantity} {lot.unit} · {lot.location}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-heading text-sm font-extrabold text-deep tabular-nums">
                          ₹{lot.price.toLocaleString('en-IN')} /{' '}
                          {lot.unit === 'Kg' ? 'kg' : lot.unit === 'Tonnes' ? 't' : 'qtl'}
                        </span>
                        <span className="text-[11px] text-soil/60">
                          {lot.listedAt}
                        </span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default SellCrop;
