import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { PageTransition } from '../components';
import { useLowDataMode } from '../hooks/useLowDataMode';
import { ScrollTrigger } from '../lib/motion';
import { HeroSection } from '../sections/HeroSection';

// Lazy-load everything below the fold so initial page payload stays lean
const IntroStatementSection = lazy(() =>
  import('../sections/IntroStatementSection').then((m) => ({
    default: m.IntroStatementSection,
  }))
);
const PillarsSection = lazy(() =>
  import('../sections/PillarsSection').then((m) => ({
    default: m.PillarsSection,
  }))
);
const FeaturedProductsSection = lazy(() =>
  import('../sections/FeaturedProductsSection').then((m) => ({
    default: m.FeaturedProductsSection,
  }))
);
const MarketPricesTickerSection = lazy(() =>
  import('../sections/MarketPricesTickerSection').then((m) => ({
    default: m.MarketPricesTickerSection,
  }))
);
const FarmerStoriesSection = lazy(() =>
  import('../sections/FarmerStoriesSection').then((m) => ({
    default: m.FarmerStoriesSection,
  }))
);
const ClosingCtaSection = lazy(() =>
  import('../sections/ClosingCtaSection').then((m) => ({
    default: m.ClosingCtaSection,
  }))
);

function BelowFoldGate({
  defer,
  placeholderHeight = 'min-h-[360px]',
  children,
}: {
  defer: boolean;
  placeholderHeight?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(!defer);

  useEffect(() => {
    if (!defer) {
      setVisible(true);
      return;
    }
    if (visible || !ref.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [defer, visible]);

  return (
    <div ref={ref} className={visible ? undefined : placeholderHeight}>
      {visible ? children : null}
    </div>
  );
}

/**
 * Editorial Home Page combining the hero with lazy-loaded below-the-fold sections.
 */
export function Home() {
  const { isLowData } = useLowDataMode();

  useEffect(() => {
    if (isLowData) return;
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [isLowData]);

  return (
    <PageTransition>
      <HeroSection />
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[340px]">
        <Suspense fallback={<div className="min-h-[340px] bg-ivory-50" />}>
          <IntroStatementSection />
        </Suspense>
      </BelowFoldGate>
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[520px]">
        <Suspense fallback={<div className="min-h-[520px] bg-ivory-50" />}>
          <PillarsSection />
        </Suspense>
      </BelowFoldGate>
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[480px]">
        <Suspense fallback={<div className="min-h-[480px] bg-ivory-50" />}>
          <FeaturedProductsSection />
        </Suspense>
      </BelowFoldGate>
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[280px]">
        <Suspense fallback={<div className="min-h-[280px] bg-ivory-50" />}>
          <MarketPricesTickerSection />
        </Suspense>
      </BelowFoldGate>
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[420px]">
        <Suspense fallback={<div className="min-h-[420px] bg-ivory-50" />}>
          <FarmerStoriesSection />
        </Suspense>
      </BelowFoldGate>
      <BelowFoldGate defer={isLowData} placeholderHeight="min-h-[320px]">
        <Suspense fallback={<div className="min-h-[320px] bg-forest-900" />}>
          <ClosingCtaSection />
        </Suspense>
      </BelowFoldGate>
    </PageTransition>
  );
}

export default Home;
