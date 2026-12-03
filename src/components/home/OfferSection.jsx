import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Sprout, FlaskConical, Tractor, Wheat, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../ui/SectionHeading';

const OFFERS = [
  {
    title: 'Seeds',
    description:
      'High-germination certified Kharif & Rabi seeds tested for local Indian soils.',
    count: '180+ Varieties',
    to: '/marketplace?category=Seeds',
    icon: Sprout,
    iconBg: 'bg-fresh/15 text-deep',
    glowClass: 'hover:shadow-glow-green',
    borderGlow: 'hover:border-fresh/50',
  },
  {
    title: 'Fertilizers',
    description:
      'Organic bio-fertilizers, neem-coated nutrients, and soil-health boosters.',
    count: '120+ Formulas',
    to: '/marketplace?category=Fertilizers',
    icon: FlaskConical,
    iconBg: 'bg-harvest/20 text-soil-dark',
    glowClass: 'hover:shadow-glow-gold',
    borderGlow: 'hover:border-harvest/60',
  },
  {
    title: 'Equipment',
    description:
      'Solar sprayers, drip irrigation kits, and durable farm tools built to last.',
    count: '95+ Tools',
    to: '/marketplace?category=Equipment',
    icon: Tractor,
    iconBg: 'bg-deep/10 text-deep',
    glowClass: 'hover:shadow-glow-green',
    borderGlow: 'hover:border-deep/40',
  },
  {
    title: 'Sell Produce',
    description:
      'List your harvest directly to verified bulk buyers with 24-hour bank payouts.',
    count: 'Zero Commission',
    to: '/sell',
    icon: Wheat,
    iconBg: 'bg-harvest/25 text-harvest-dark',
    glowClass: 'hover:shadow-glow-gold',
    borderGlow: 'hover:border-harvest/60',
  },
];

/**
 * Interactive 3D hover-tilt card with subtle organic glow.
 */
function TiltOfferCard({ offer, index }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const Icon = offer.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.48, delay: index * 0.1, ease: 'easeOut' }}
      style={{ perspective: 900 }}
    >
      <Link to={offer.to} className="block h-full">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          whileHover={{ y: -6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className={[
            'group relative h-full bg-card rounded-3xl p-6 sm:p-7 border border-soil/10 shadow-card',
            'transition-shadow duration-300 flex flex-col justify-between will-change-transform',
            offer.glowClass,
            offer.borderGlow,
          ].join(' ')}
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <motion.div
                whileHover={{ rotate: [0, -8, 8, 0], scale: 1.06 }}
                transition={{ duration: 0.45 }}
                className={`w-14 h-14 rounded-2xl ${offer.iconBg} flex items-center justify-center shadow-sm`}
              >
                <Icon className="w-7 h-7" strokeWidth={2.1} />
              </motion.div>

              <span className="text-xs font-heading font-semibold px-3 py-1 rounded-full bg-cream-warm text-soil">
                {offer.count}
              </span>
            </div>

            <h3 className="font-heading text-xl font-bold text-deep mb-2 group-hover:text-fresh-dark transition-colors">
              {offer.title}
            </h3>
            <p className="text-sm sm:text-base text-soil/80 leading-relaxed">
              {offer.description}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-soil/10 flex items-center justify-between text-sm font-heading font-semibold text-deep">
            <span>Explore {offer.title}</span>
            <span className="w-8 h-8 rounded-full bg-deep/5 group-hover:bg-deep group-hover:text-white inline-flex items-center justify-center transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

/**
 * "What we offer" section with 4 animated tilt-and-glow category cards.
 */
export function OfferSection() {
  const { t } = useTranslation();

  return (
    <section
      id="after-hero"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
    >
      <SectionHeading
        eyebrow={t('home.offerEyebrow')}
        title={t('home.offerTitle')}
        subtitle={t('home.offerSubtitle')}
        align="center"
        className="mb-12"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {OFFERS.map((offer, index) => (
          <TiltOfferCard key={offer.title} offer={offer} index={index} />
        ))}
      </div>
    </section>
  );
}

export default OfferSection;
