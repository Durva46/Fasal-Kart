import { PageTransition, HeroSection } from '../components';
import {
  OfferSection,
  HowItWorksSection,
  FeaturedProductsSection,
  MandiTickerSection,
  WeatherPreviewSection,
  TestimonialsSection,
  CtaBannerSection,
} from '../components/home';

/**
 * FasalKart Home Page combining full-screen parallax hero with 7 scroll-animated sections.
 */
export function Home() {
  return (
    <PageTransition>
      <HeroSection />
      <OfferSection />
      <HowItWorksSection />
      <FeaturedProductsSection />
      <MandiTickerSection />
      <WeatherPreviewSection />
      <TestimonialsSection />
      <CtaBannerSection />
    </PageTransition>
  );
}

export default Home;
