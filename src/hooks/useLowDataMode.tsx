import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export const LOW_DATA_STORAGE_KEY = 'fasalkart_low_data_mode';
const LOW_DATA_BANNER_DISMISSED_KEY = 'fasalkart_low_data_banner_dismissed';
export const OFFLINE_SAVED_AT_KEY = 'fasalkart_offline_saved_at';

interface NetworkInformationLike extends EventTarget {
  saveData?: boolean;
  effectiveType?: string;
}

function getNetworkConnection(): NetworkInformationLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection || nav.mozConnection || nav.webkitConnection || null;
}

function detectSlowNetwork(conn: NetworkInformationLike | null): {
  slow: boolean;
  reason: string;
} {
  if (!conn) return { slow: false, reason: '' };
  if (conn.saveData) return { slow: true, reason: 'Save-Data' };
  const eff = (conn.effectiveType || '').toLowerCase();
  if (eff === 'slow-2g' || eff === '2g' || eff === '3g') {
    return { slow: true, reason: eff.toUpperCase() };
  }
  return { slow: false, reason: '' };
}

function readStoredLowData(): boolean | null {
  try {
    const raw = localStorage.getItem(LOW_DATA_STORAGE_KEY);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return null;
  } catch {
    return null;
  }
}

function readBannerDismissed(): boolean {
  try {
    return localStorage.getItem(LOW_DATA_BANNER_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

function readLastSavedAt(): string | null {
  try {
    return localStorage.getItem(OFFLINE_SAVED_AT_KEY);
  } catch {
    return null;
  }
}

interface LowDataContextValue {
  isLowData: boolean;
  setLowData: (enabled: boolean) => void;
  toggleLowData: () => void;
  isSlowConnectionDetected: boolean;
  detectedConnectionLabel: string;
  showSlowConnectionBanner: boolean;
  dismissSlowBanner: () => void;
  isOnline: boolean;
  lastSavedAt: string | null;
}

const LowDataContext = createContext<LowDataContextValue | null>(null);

export function LowDataProvider({ children }: { children: ReactNode }) {
  const [isLowData, setIsLowDataState] = useState<boolean>(
    () => readStoredLowData() === true
  );
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(
    readBannerDismissed
  );
  const [slowStatus, setSlowStatus] = useState(() =>
    detectSlowNetwork(getNetworkConnection())
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    readLastSavedAt
  );

  // Sync <html data-low-data="true|false"> for CSS system-font & motion overrides
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.lowData = isLowData ? 'true' : 'false';
    }
    try {
      localStorage.setItem(LOW_DATA_STORAGE_KEY, String(isLowData));
    } catch {
      // Ignore storage errors
    }
  }, [isLowData]);

  // Listen to navigator.connection changes (e.g. Chrome DevTools Slow 3G throttling)
  useEffect(() => {
    const conn = getNetworkConnection();
    const update = () => setSlowStatus(detectSlowNetwork(conn));
    update();
    conn?.addEventListener?.('change', update);
    return () => {
      conn?.removeEventListener?.('change', update);
    };
  }, []);

  // Track online / offline transitions and record last saved timestamp while online
  useEffect(() => {
    const markSavedNow = () => {
      const iso = new Date().toISOString();
      setLastSavedAt(iso);
      try {
        localStorage.setItem(OFFLINE_SAVED_AT_KEY, iso);
      } catch {
        // Ignore
      }
    };

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      markSavedNow();
    }

    const onOnline = () => {
      setIsOnline(true);
      markSavedNow();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const setLowData = useCallback((enabled: boolean) => {
    setIsLowDataState(enabled);
    if (enabled) {
      setBannerDismissed(true);
      try {
        localStorage.setItem(LOW_DATA_BANNER_DISMISSED_KEY, 'true');
      } catch {
        // Ignore
      }
    }
  }, []);

  const toggleLowData = useCallback(() => {
    setIsLowDataState((prev) => {
      const next = !prev;
      if (next) {
        setBannerDismissed(true);
        try {
          localStorage.setItem(LOW_DATA_BANNER_DISMISSED_KEY, 'true');
        } catch {
          // Ignore
        }
      }
      return next;
    });
  }, []);

  const dismissSlowBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(LOW_DATA_BANNER_DISMISSED_KEY, 'true');
    } catch {
      // Ignore
    }
  }, []);

  const showSlowConnectionBanner =
    slowStatus.slow && !isLowData && !bannerDismissed;

  const value = useMemo(
    () => ({
      isLowData,
      setLowData,
      toggleLowData,
      isSlowConnectionDetected: slowStatus.slow,
      detectedConnectionLabel: slowStatus.reason,
      showSlowConnectionBanner,
      dismissSlowBanner,
      isOnline,
      lastSavedAt,
    }),
    [
      isLowData,
      setLowData,
      toggleLowData,
      slowStatus.slow,
      slowStatus.reason,
      showSlowConnectionBanner,
      dismissSlowBanner,
      isOnline,
      lastSavedAt,
    ]
  );

  return (
    <LowDataContext.Provider value={value}>{children}</LowDataContext.Provider>
  );
}

export function useLowDataMode(): LowDataContextValue {
  const ctx = useContext(LowDataContext);
  if (!ctx) {
    throw new Error('useLowDataMode must be used within LowDataProvider');
  }
  return ctx;
}
