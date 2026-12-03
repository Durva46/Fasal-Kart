import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star, MapPin } from 'lucide-react';
import testimonials from '../../data/testimonials.json';
import { SectionHeading } from '../ui/SectionHeading';
import { Badge } from '../ui/Badge';

/**
 * Farmer photo with automatic initials avatar fallback if external photo cannot load.
 */
function FarmerPhoto({ src, name, initials }) {
  const [imgError, setImgError] = useState(false);

  if (imgError || !src) {
    return (
      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-forest-gradient text-white font-heading text-2xl font-bold flex items-center justify-center shadow-soft shrink-0">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} — Indian farmer`}
      loading="lazy"
      decoding="async"
      onError={() => setImgError(true)}
      className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-cream-warm shadow-soft shrink-0"
    />
  );
}

/**
 * Interactive farmer testimonials slider with photos, names, villages, and smooth transitions.
 */
export function TestimonialsSection() {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const current = testimonials[activeIndex];

  const goTo = (nextIndex, dir) => {
    const total = testimonials.length;
    setDirection(dir);
    setActiveIndex((nextIndex + total) % total);
  };

  return (
    <section className="bg-cream-soft border-y border-soil/10 py-16 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={t('home.testimonialsEyebrow')}
          title={t('home.testimonialsTitle')}
          subtitle="Real stories from farmers saving costs on inputs and earning better prices on every quintal."
          align="center"
          className="mb-12"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="relative bg-card rounded-4xl p-6 sm:p-10 border border-soil/10 shadow-soft-lg overflow-hidden"
        >
          {/* Decorative Quote Icon */}
          <Quote
            aria-hidden="true"
            className="absolute top-6 right-6 w-14 h-14 text-harvest/20 pointer-events-none"
          />

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8"
            >
              <FarmerPhoto
                src={current.avatar}
                name={current.name}
                initials={current.initials}
              />

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-0.5 text-harvest">
                    {Array.from({ length: current.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-harvest" />
                    ))}
                  </div>
                  <Badge variant="green" size="sm">
                    {current.crop}
                  </Badge>
                </div>

                <blockquote className="text-base sm:text-xl text-deep font-medium leading-relaxed">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="pt-1">
                  <p className="font-heading text-base font-bold text-deep">
                    {current.name}
                  </p>
                  <p className="text-sm text-soil/75 inline-flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-fresh-dark" />
                    <span>
                      {current.village}, {current.state}
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="mt-8 pt-6 border-t border-soil/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1">
              {testimonials.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View testimonial from ${item.name}`}
                    aria-pressed={isActive}
                    onClick={() => goTo(idx, idx > activeIndex ? 1 : -1)}
                    className="min-h-[44px] px-1.5 inline-flex items-center justify-center cursor-pointer"
                  >
                    <span
                      className={[
                        'h-2.5 rounded-full transition-all duration-300',
                        isActive
                          ? 'w-8 bg-deep'
                          : 'w-2.5 bg-soil/25 hover:bg-fresh',
                      ].join(' ')}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => goTo(activeIndex - 1, -1)}
                className="min-h-[44px] min-w-[44px] rounded-2xl bg-cream-soft border border-soil/15 text-deep hover:bg-deep hover:text-white inline-flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => goTo(activeIndex + 1, 1)}
                className="min-h-[44px] min-w-[44px] rounded-2xl bg-cream-soft border border-soil/15 text-deep hover:bg-deep hover:text-white inline-flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
