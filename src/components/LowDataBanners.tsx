import { useTranslation } from 'react-i18next';
import { WifiOff, X } from 'lucide-react';
import { useLowDataMode, useLanguage } from '../hooks';

function formatSavedTime(iso: string | null, lang: string): string {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString(lang.toLowerCase(), {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/**
 * Global status bars and compact indicator for:
 * 1. Offline status with saved data timestamp
 * 2. Slow-connection auto-detect banner offering Low Data Mode
 * 3. Compact "Low Data Mode on" indicator pill
 */
export function LowDataBanners() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const {
    isLowData,
    setLowData,
    detectedConnectionLabel,
    showSlowConnectionBanner,
    dismissSlowBanner,
    isOnline,
    lastSavedAt,
  } = useLowDataMode();

  const savedTimeText = formatSavedTime(lastSavedAt, language);

  return (
    <>
      {/* Top sticky alerts (Offline and/or Slow Connection prompt) */}
      {(!isOnline || showSlowConnectionBanner) && (
        <div
          className="fixed top-[72px] left-0 right-0 z-[55] px-4 pointer-events-none flex flex-col items-center gap-2"
          aria-live="polite"
        >
          {!isOnline && (
            <div className="pointer-events-auto max-w-2xl w-full rounded-pill bg-forest-900 text-ivory-50 border border-ochre-400/50 shadow-lg px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <WifiOff className="w-3.5 h-3.5 text-ochre-400 shrink-0" strokeWidth={1.75} />
                <span className="font-medium">{t('lowData.offlineBanner')}</span>
                {savedTimeText && (
                  <span className="text-ivory-50/75 tabular-nums">
                    {t('lowData.lastUpdated', { time: savedTimeText })}
                  </span>
                )}
              </div>
            </div>
          )}

          {showSlowConnectionBanner && (
            <div className="pointer-events-auto max-w-2xl w-full rounded-card sm:rounded-pill bg-ivory-50 text-ink-900 border border-forest-900/20 shadow-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-ochre-500 shrink-0" />
                <span className="leading-snug">
                  {t('lowData.slowBanner', {
                    connection: detectedConnectionLabel || '2G/3G',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLowData(true)}
                  className="px-3 py-1 rounded-pill bg-forest-900 text-ivory-50 font-medium hover:bg-forest-700 transition-colors cursor-pointer"
                >
                  {t('lowData.turnOn')}
                </button>
                <button
                  type="button"
                  onClick={dismissSlowBanner}
                  aria-label={t('lowData.dismiss')}
                  className="p-1 rounded-full text-stone-500 hover:text-ink-900 hover:bg-ink-900/5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Persistent small indicator pill when Low Data Mode is active */}
      {isLowData && (
        <div className="fixed bottom-5 left-5 z-[45] flex items-center gap-2 rounded-pill bg-forest-900/95 text-ivory-50 border border-ivory-50/20 shadow-md px-3 py-1.5 text-[11px] font-medium">
          <span className="w-2 h-2 rounded-full bg-ochre-400" />
          <span>{t('lowData.indicatorOn')}</span>
          <button
            type="button"
            onClick={() => setLowData(false)}
            aria-label={t('lowData.turnOff')}
            className="ml-1 text-ivory-50/75 hover:text-ivory-50 underline underline-offset-2 cursor-pointer"
          >
            {t('lowData.off')}
          </button>
        </div>
      )}
    </>
  );
}
