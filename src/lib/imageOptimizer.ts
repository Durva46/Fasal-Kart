export interface OptimizedImageOptions {
  isLowData: boolean;
  widthNormal?: number;
  widthLow?: number;
  qualityNormal?: number;
  qualityLow?: number;
  sizes?: string;
}

function buildUnsplashVariant(
  rawUrl: string,
  width: number,
  quality: number
): string {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname.includes('images.unsplash.com')) return rawUrl;
    parsed.searchParams.set('auto', 'format');
    parsed.searchParams.set('fit', 'crop');
    parsed.searchParams.set('fm', 'webp');
    parsed.searchParams.set('w', String(width));
    parsed.searchParams.set('q', String(quality));
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Returns WebP-optimized src and responsive srcSet attributes,
 * dropping resolution and compression aggressively when Low Data Mode is active.
 */
export function getOptimizedImageProps(
  rawUrl: string,
  {
    isLowData,
    widthNormal = 900,
    widthLow = 380,
    qualityNormal = 80,
    qualityLow = 48,
    sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  }: OptimizedImageOptions
): {
  src: string;
  srcSet?: string;
  sizes?: string;
} {
  if (!rawUrl || !rawUrl.includes('images.unsplash.com')) {
    return { src: rawUrl };
  }

  if (isLowData) {
    const w1 = Math.max(240, Math.round(widthLow * 0.75));
    const w2 = widthLow;
    const w3 = Math.min(640, Math.round(widthLow * 1.4));
    return {
      src: buildUnsplashVariant(rawUrl, w2, qualityLow),
      srcSet: [
        `${buildUnsplashVariant(rawUrl, w1, qualityLow)} ${w1}w`,
        `${buildUnsplashVariant(rawUrl, w2, qualityLow)} ${w2}w`,
        `${buildUnsplashVariant(rawUrl, w3, qualityLow)} ${w3}w`,
      ].join(', '),
      sizes,
    };
  }

  const w1 = Math.max(400, Math.round(widthNormal * 0.55));
  const w2 = widthNormal;
  const w3 = Math.round(widthNormal * 1.35);

  return {
    src: buildUnsplashVariant(rawUrl, w2, qualityNormal),
    srcSet: [
      `${buildUnsplashVariant(rawUrl, w1, qualityNormal)} ${w1}w`,
      `${buildUnsplashVariant(rawUrl, w2, qualityNormal)} ${w2}w`,
      `${buildUnsplashVariant(rawUrl, w3, qualityNormal)} ${w3}w`,
    ].join(', '),
    sizes,
  };
}
