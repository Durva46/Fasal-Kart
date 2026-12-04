import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import featuredProducts from '../data/featuredProducts.json';
import { gsap } from '../lib/motion';
import { getOptimizedImageProps } from '../lib/imageOptimizer';
import { useCart, useLowDataMode } from '../hooks';
import { Button } from '../components/ui/Button';
import { Heading, Label } from '../components/ui/Typography';

/**
 * GSAP ScrollTrigger horizontal gallery of featured inputs with
 * large imagery, product name, price, and 1px hairline dividers.
 */
export function FeaturedProductsSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const { addItem, openDrawer } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (shouldReduceMotion || isLowData || !sectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current;
        if (!track) return;

        const getDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 96);

        gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${getDistance() + 240}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [shouldReduceMotion, isLowData]);

  const handleQuickAdd = (product: (typeof featuredProducts)[number]) => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
      },
      1
    );
    setAddedId(product.id);
    openDrawer();
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      ref={sectionRef}
      className="bg-ivory-50 hairline-divider overflow-hidden py-section-sm lg:py-0 lg:min-h-screen flex flex-col justify-center"
    >
      {/* Header Row */}
      <div className="editorial-container w-full mb-10 lg:mb-12">
        <div className="editorial-grid items-end">
          <div className="col-span-12 lg:col-span-7 space-y-3">
            <Label accent>{t('home.featuredLabel')}</Label>
            <Heading size="lg">{t('home.featuredTitle')}</Heading>
          </div>
          <div className="col-span-12 lg:col-span-5 mt-4 lg:mt-0 lg:text-right">
            <Button variant="text" to="/marketplace">
              {t('home.featuredCta')}
            </Button>
          </div>
        </div>
      </div>

      {/* Horizontal Track (GSAP scrubbed on lg+, horizontal scroll-snap on mobile/tablet or Low Data Mode) */}
      <div
        className={
          isLowData
            ? 'w-full overflow-x-auto px-5 sm:px-8 lg:px-12 pb-4'
            : 'w-full overflow-x-auto lg:overflow-visible px-5 sm:px-8 lg:px-12 pb-4 lg:pb-0'
        }
      >
        <div
          ref={trackRef}
          className="flex gap-6 lg:gap-8 w-max will-change-transform"
        >
          {featuredProducts.map((product) => {
            const isAdded = addedId === product.id;
            const imgProps = getOptimizedImageProps(product.image, {
              isLowData,
              widthNormal: 900,
              widthLow: 360,
              sizes: '(max-width: 640px) 300px, 420px',
            });
            return (
              <article
                key={product.id}
                className="group w-[300px] sm:w-[360px] lg:w-[420px] shrink-0 rounded-card border border-ink-900/12 bg-ivory-50 overflow-hidden transition-colors duration-500 ease-editorial hover:border-ink-900/25"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="block aspect-[16/11] w-full overflow-hidden border-b border-ink-900/10 bg-sage-300/20"
                >
                  <img
                    {...imgProps}
                    alt={product.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                  />
                </Link>

                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <Label>{product.category}</Label>
                    <span className="text-xs text-stone-500 truncate">
                      {product.origin}
                    </span>
                  </div>

                  <Link to={`/product/${product.id}`} className="block">
                    <h3 className="font-display text-2xl text-ink-900 leading-snug tracking-tight group-hover:text-forest-700 transition-colors duration-300">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Hairline Divider + Price & Action */}
                  <div className="pt-4 border-t border-ink-900/12 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-xl text-ink-900 tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-stone-500">{product.unit}</p>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      arrow="none"
                      onClick={() => handleQuickAdd(product)}
                    >
                      {isAdded ? t('common.added') : t('common.addToCart')}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
