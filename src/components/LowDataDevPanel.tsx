import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLowDataMode } from '../hooks';

const DEV_WEIGHT_STORAGE_KEY = 'fasalkart_dev_weight_compare_v1';

interface RouteWeightComparison {
  normalKb?: number;
  lowDataKb?: number;
  normalResources?: number;
  lowDataResources?: number;
}

function measureTransferredKb(): { kb: number; count: number } {
  if (typeof performance === 'undefined') return { kb: 0, count: 0 };
  const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const resEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

  let bytes = 0;
  for (const nav of navEntries) {
    bytes += nav.transferSize || nav.encodedBodySize || 0;
  }
  for (const res of resEntries) {
    bytes += res.transferSize || res.encodedBodySize || 0;
  }

  return {
    kb: Math.round((bytes / 1024) * 10) / 10,
    count: resEntries.length,
  };
}

function readStoredWeights(): Record<string, RouteWeightComparison> {
  try {
    const raw = sessionStorage.getItem(DEV_WEIGHT_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, RouteWeightComparison>;
  } catch {
    return {};
  }
}

/**
 * Development-only page weight monitor comparing transferred KB with and without Low Data Mode.
 */
export function LowDataDevPanel() {
  const { isLowData, toggleLowData } = useLowDataMode();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => measureTransferredKb());
  const [stored, setStored] = useState<Record<string, RouteWeightComparison>>(readStoredWeights);

  useEffect(() => {
    const update = () => {
      const next = measureTransferredKb();
      setCurrent(next);
      setStored((prev) => {
        const routeEntry = prev[pathname] || {};
        const updatedRoute: RouteWeightComparison = isLowData
          ? { ...routeEntry, lowDataKb: next.kb, lowDataResources: next.count }
          : { ...routeEntry, normalKb: next.kb, normalResources: next.count };
        const merged = { ...prev, [pathname]: updatedRoute };
        try {
          sessionStorage.setItem(DEV_WEIGHT_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore sessionStorage errors in restricted environments.
        }
        return merged;
      });
    };

    const t1 = window.setTimeout(update, 600);
    const t2 = window.setTimeout(update, 2000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, isLowData]);

  const entry = stored[pathname] || {};
  const normalKb = entry.normalKb;
  const lowDataKb = entry.lowDataKb;
  const savedKb =
    typeof normalKb === 'number' && typeof lowDataKb === 'number'
      ? Math.round((normalKb - lowDataKb) * 10) / 10
      : null;

  return (
    <div className="fixed bottom-16 left-5 z-[45] text-[11px] font-mono">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-2.5 py-1 rounded-pill bg-ink-900/90 text-ivory-50 border border-ivory-50/15 shadow hover:bg-ink-900 cursor-pointer"
        >
          DEV Weight: {current.kb} KB ({isLowData ? 'Low Data' : 'Normal'})
        </button>
      ) : (
        <div className="w-72 rounded-card bg-ink-900/95 text-ivory-50 border border-ivory-50/20 shadow-xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ochre-400">Page Weight (Dev)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-ivory-50/70 hover:text-ivory-50 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="text-ivory-50/75 truncate">Route: {pathname}</div>
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-ivory-50/15">
            <div>
              <div className="text-ivory-50/60">Normal Mode</div>
              <div className="text-sm font-semibold tabular-nums">
                {typeof normalKb === 'number' ? `${normalKb} KB` : '—'}
              </div>
              {typeof entry.normalResources === 'number' && (
                <div className="text-[10px] text-ivory-50/55">{entry.normalResources} reqs</div>
              )}
            </div>
            <div>
              <div className="text-ivory-50/60">Low Data Mode</div>
              <div className="text-sm font-semibold text-sage-300 tabular-nums">
                {typeof lowDataKb === 'number' ? `${lowDataKb} KB` : '—'}
              </div>
              {typeof entry.lowDataResources === 'number' && (
                <div className="text-[10px] text-ivory-50/55">{entry.lowDataResources} reqs</div>
              )}
            </div>
          </div>
          {savedKb !== null && (
            <div className="text-[11px] text-ochre-300">
              Difference: {savedKb >= 0 ? `-${savedKb} KB saved` : `+${Math.abs(savedKb)} KB`}
            </div>
          )}
          <div className="pt-1 flex items-center justify-between gap-2">
            <span className="text-[10px] text-ivory-50/60">
              Active: {isLowData ? 'Low Data' : 'Normal'}
            </span>
            <button
              type="button"
              onClick={() => {
                toggleLowData();
                window.location.reload();
              }}
              className="px-2 py-1 rounded bg-ivory-50/15 hover:bg-ivory-50/25 text-ivory-50 cursor-pointer"
            >
              Reload in {isLowData ? 'Normal' : 'Low Data'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
