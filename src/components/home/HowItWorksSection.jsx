import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SearchCheck, ShieldCheck, Banknote } from 'lucide-react';
import { SectionHeading } from '../ui/SectionHeading';

const STEPS = [
  {
    number: '01',
    title: 'Choose Inputs or List Crop',
    description:
      'Pick certified seeds, fertilizers, and tools in your language—or post your harvest lot in under 60 seconds.',
    icon: SearchCheck,
    accent: 'bg-fresh/15 text-deep border-fresh/30',
  },
  {
    number: '02',
    title: 'Quality Check & Mandi Match',
    description:
      'We verify batch quality for inputs and match your produce directly with nearby mandis and trusted bulk buyers.',
    icon: ShieldCheck,
    accent: 'bg-harvest/20 text-soil-dark border-harvest/40',
  },
  {
    number: '03',
    title: 'Doorstep Delivery & Instant Pay',
    description:
      'Receive inputs right at your village gate and get transparent digital bank payouts within 24 hours of pickup.',
    icon: Banknote,
    accent: 'bg-deep/10 text-deep border-deep/25',
  },
];

/**
 * "How it works" 3-step timeline with an animated line that draws itself on scroll.
 */
export function HowItWorksSection() {
  const { t } = useTranslation();
  const timelineRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 55%'],
  });

  const lineProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="bg-cream-soft border-y border-soil/10 py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={t('home.howEyebrow')}
          title={t('home.howTitle')}
          subtitle="Designed for effortless mobile use—no paperwork, no middlemen commissions, complete transparency."
          align="center"
          className="mb-14"
        />

        <div ref={timelineRef} className="relative">
          {/* Desktop horizontal connecting track + scroll-drawn line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[16%] right-[16%] h-1.5 rounded-full bg-soil/10 overflow-hidden"
          >
            <motion.div
              style={{ scaleX: lineProgress }}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-deep via-fresh to-harvest"
            />
          </div>

          {/* Mobile vertical connecting track + scroll-drawn line */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute top-10 bottom-10 left-7 w-1.5 rounded-full bg-soil/10 overflow-hidden"
          >
            <motion.div
              style={{ scaleY: lineProgress }}
              className="w-full h-full origin-top rounded-full bg-gradient-to-b from-deep via-fresh to-harvest"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: index * 0.14 }}
                  className="relative pl-16 lg:pl-0 lg:text-center flex flex-col lg:items-center"
                >
                  {/* Step Icon Node */}
                  <div
                    className={[
                      'absolute left-0 top-0 lg:relative lg:mb-6 w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl',
                      'bg-card border-2 shadow-soft flex items-center justify-center z-10',
                      step.accent,
                    ].join(' ')}
                  >
                    <Icon className="w-7 h-7 sm:w-9 sm:h-9" />
                    <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-deep text-white font-heading text-xs font-bold flex items-center justify-center shadow-sm border-2 border-cream-soft">
                      {step.number}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="bg-card rounded-3xl p-6 border border-soil/10 shadow-card w-full h-full">
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-deep mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-soil/80 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
