import { useEffect } from 'react';
import { PageTransition } from '../components';
import { ScrollTrigger } from '../lib/motion';
import {
  HeroSection,
  IntroStatementSection,
  PillarsSection,
  FeaturedProductsSection,
  MarketPricesTickerSection,
  FarmerStoriesSection,
  ClosingCtaSection,
} from '../sections';

/**
 * Editorial Home Page combining the cinematic hero with 6 GSAP/Framer Motion storytelling sections.
 */
export function Home() {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <PageTransition>
      <HeroSection />
      <IntroStatementSection />
      <PillarsSection />
      <FeaturedProductsSection />
      <MarketPricesTickerSection />
      <FarmerStoriesSection />
      <ClosingCtaSection />
    </PageTransition>
  );
}

export default Home;
