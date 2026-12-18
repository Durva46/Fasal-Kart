import { CheckCircle2, Edit3 } from 'lucide-react';
import type { CollectedFactRecord, ServicePack, SupportedLang } from '../../pack/schema';
import { pickLocalized } from '../../pack/validator';
import { formatFactValueForReadback } from '../../navigator/stateMachine';

interface ReadBackConfirmCardProps {
  pack: ServicePack;
  facts: Record<string, CollectedFactRecord>;
  language: SupportedLang;
  confirmLabel: string;
  title: string;
  subtitle: string;
  onConfirmAll: () => void;
  onEditFact: (factId: string) => void;
}

/**
 * Interactive read-back confirmation panel displayed before generating the final Case File.
 */
export function ReadBackConfirmCard({
  pack,
  facts,
  language,
  confirmLabel,
  title,
  subtitle,
  onConfirmAll,
  onEditFact,
}: ReadBackConfirmCardProps) {
  const entries = Object.values(facts);
  if (entries.length === 0) return null;

  return (
    <div className="rounded-card border-2 border-forest-900 bg-white p-4 space-y-3 shadow-sm">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
          {title}
        </p>
        <p className="text-xs text-stone-600 leading-relaxed">{subtitle}</p>
      </div>

      <div className="space-y-1.5">
        {entries.map((rec) => {
          const def = pack.factsToCollect.find((f) => f.id === rec.factId);
          return (
            <div
              key={rec.factId}
              className="flex items-center justify-between gap-2 rounded-[8px] bg-ivory-50 px-3 py-2 border border-ink-900/10 text-xs"
            >
              <div className="min-w-0">
                <span className="font-medium text-ink-900">
                  {def ? pickLocalized(def.label, language) : rec.factId}:{' '}
                </span>
                <span className="text-forest-900 font-semibold">
                  {formatFactValueForReadback(pack, rec.factId, rec.value, language)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onEditFact(rec.factId)}
                className="min-h-[36px] px-2.5 rounded-pill border border-ink-900/15 hover:border-forest-900 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Edit3 className="w-3 h-3" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onConfirmAll}
        className="w-full min-h-[44px] px-4 py-2 rounded-pill bg-forest-900 hover:bg-forest-700 text-ivory-50 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
        <span>{confirmLabel}</span>
      </button>
    </div>
  );
}
