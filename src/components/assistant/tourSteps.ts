export interface TourStep {
  id:
    | 'home'
    | 'marketplace'
    | 'market-prices'
    | 'weather'
    | 'advisory'
    | 'sell'
    | 'dashboard';
  route: string;
  targetId: string;
  titleKey: string;
  bodyKey: string;
  guestBodyKey?: string;
}

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'home',
    route: '/',
    targetId: 'tour-home',
    titleKey: 'assistant.tour.steps.home.title',
    bodyKey: 'assistant.tour.steps.home.body',
  },
  {
    id: 'marketplace',
    route: '/marketplace',
    targetId: 'tour-marketplace',
    titleKey: 'assistant.tour.steps.marketplace.title',
    bodyKey: 'assistant.tour.steps.marketplace.body',
  },
  {
    id: 'market-prices',
    route: '/market-prices',
    targetId: 'tour-market-prices',
    titleKey: 'assistant.tour.steps.marketPrices.title',
    bodyKey: 'assistant.tour.steps.marketPrices.body',
  },
  {
    id: 'weather',
    route: '/weather',
    targetId: 'tour-weather',
    titleKey: 'assistant.tour.steps.weather.title',
    bodyKey: 'assistant.tour.steps.weather.body',
  },
  {
    id: 'advisory',
    route: '/advisory',
    targetId: 'tour-advisory',
    titleKey: 'assistant.tour.steps.advisory.title',
    bodyKey: 'assistant.tour.steps.advisory.body',
  },
  {
    id: 'sell',
    route: '/sell',
    targetId: 'tour-sell',
    titleKey: 'assistant.tour.steps.sell.title',
    bodyKey: 'assistant.tour.steps.sell.body',
  },
  {
    id: 'dashboard',
    route: '/dashboard',
    targetId: 'tour-dashboard',
    titleKey: 'assistant.tour.steps.dashboard.title',
    bodyKey: 'assistant.tour.steps.dashboard.body',
    guestBodyKey: 'assistant.tour.steps.dashboard.guestBody',
  },
] as const;
