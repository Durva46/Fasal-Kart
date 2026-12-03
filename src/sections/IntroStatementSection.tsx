import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import { gsap } from '../lib/motion';
import { Label } from '../components/ui/Typography';

/**
 * Editorial statement where each word scrubs via GPU-composited opacity
 * from muted gray to Ink 900 as the user scrolls.
 */
export function IntroStatementSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const statement = t('home.premiseText');
  const words = statement.split(' ');

  useEffect(() => {
    if (shouldReduceMotion || !sectionRef.current) return;

    const validWords = wordsRef.current.filter(
      (el): el is HTMLSpanElement => el !== null
    );
    if (validWords.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        validWords,
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            end: 'bottom 52%',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, statement]);

  return (
    <section
      id="home-content"
      ref={sectionRef}
      className="editorial-section bg-ivory-50 hairline-divider"
    >
      <div className="editorial-container">
        <div className="editorial-grid">
          <div className="col-span-12 lg:col-span-3 mb-8 lg:mb-0">
            <Label accent>{t('home.premiseLabel')}</Label>
          </div>

          <div className="col-span-12 lg:col-span-9">
            <p className="font-display text-3xl sm:text-4xl lg:text-[46px] leading-[1.24] tracking-tight text-ink-900">
              {words.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  ref={(el) => {
                    wordsRef.current[index] = el;
                  }}
                  style={{ opacity: shouldReduceMotion ? 1 : 0.18 }}
                  className="inline-block mr-[0.26em] will-change-[opacity]"
                >
                  {word}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
