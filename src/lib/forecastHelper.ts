export interface ForecastHistoryPoint {
  date: string;
  value: number;
}

export interface ForecastPredictionPoint {
  date: string;
  value: number;
  lower: number;
  upper: number;
}

export type ForecastTrend = 'up' | 'down' | 'flat';
export type ForecastRecommendation = 'sell_now' | 'wait' | 'neutral';
export type ForecastConfidence = 'low' | 'medium' | 'high';

export interface CropMarketForecast {
  crop: string;
  market: string;
  lastUpdated: string;
  history: ForecastHistoryPoint[];
  forecast: ForecastPredictionPoint[];
  bestModel: string;
  mape: number;
  trend: ForecastTrend;
  expectedChangePercent: number;
  recommendation: ForecastRecommendation;
  confidence: ForecastConfidence;
}

export interface SelectedForecastContext {
  crop: string;
  market: string;
}

const FORECAST_SELECTION_STORAGE_KEY = 'fasalkart_selected_forecast';

let cachedForecasts: CropMarketForecast[] | null = null;
let inflightPromise: Promise<CropMarketForecast[]> | null = null;

export async function loadForecastsData(): Promise<CropMarketForecast[]> {
  if (cachedForecasts) return cachedForecasts;
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch('/data/forecasts.json')
    .then(async (res) => {
      if (!res.ok) return [];
      const data = (await res.json()) as unknown;
      if (!Array.isArray(data)) return [];
      cachedForecasts = data as CropMarketForecast[];
      return cachedForecasts;
    })
    .catch(() => [])
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function getSavedForecastSelection(): SelectedForecastContext | null {
  try {
    const raw = localStorage.getItem(FORECAST_SELECTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SelectedForecastContext>;
    if (typeof parsed.crop === 'string' && typeof parsed.market === 'string') {
      return { crop: parsed.crop, market: parsed.market };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveForecastSelection(selection: SelectedForecastContext): void {
  try {
    localStorage.setItem(
      FORECAST_SELECTION_STORAGE_KEY,
      JSON.stringify(selection)
    );
  } catch {
    // Ignore storage quota restrictions
  }
}

export function findForecastForQuery(
  forecasts: CropMarketForecast[],
  cropQuery: string
): CropMarketForecast | null {
  if (forecasts.length === 0) return null;
  const saved = getSavedForecastSelection();
  const normalizedCrop = cropQuery.trim().toLowerCase();

  if (saved) {
    const exactSaved = forecasts.find(
      (f) =>
        f.crop.toLowerCase() === normalizedCrop &&
        f.market.toLowerCase() === saved.market.toLowerCase()
    );
    if (exactSaved) return exactSaved;
  }

  const cropMatch = forecasts.find(
    (f) => f.crop.toLowerCase() === normalizedCrop
  );
  if (cropMatch) return cropMatch;

  if (saved) {
    const marketMatch = forecasts.find(
      (f) => f.market.toLowerCase() === saved.market.toLowerCase()
    );
    if (marketMatch) return marketMatch;
  }

  return forecasts[0];
}
