import { BookOpenCheck } from 'lucide-react';
import type { RequirementEntry, SupportedLang } from '../../pack/schema';
import { pickLocalized } from '../../pack/validator';
import { sanitizePackPassage } from '../../navigator/grounding';

interface SourceCardProps {
  requirement: RequirementEntry;
  language: SupportedLang;
  compact?: boolean;
}

/**
 * Displays grounded ServicePack citation (Document, Section, Exact Passage)
 * for every material explanation or checklist rule.
 */
export function SourceCard({ requirement, language, compact = false }: SourceCardProps) {
  const { safeText } = sanitizePackPassage(requirement.exactPassage);

  return (
    <div className="rounded-[10px] border border-forest-900/15 bg-ivory-50 p-3 space-y-1.5 text-left">
      <div className="flex items-start gap-2">
        <BookOpenCheck
          className="w-4 h-4 text-forest-700 shrink-0 mt-0.5"
          strokeWidth={1.75}
        />
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-semibold text-forest-900 leading-snug">
            {pickLocalized(requirement.title, language)}
          </p>
          <p className="text-[11px] font-medium text-ochre-600 leading-snug">
            {requirement.sourceDocument} · {requirement.section}
          </p>
        </div>
      </div>

      {!compact && (
        <p className="text-xs text-ink-900/85 leading-relaxed">
          {pickLocalized(requirement.plainLanguage, language)}
        </p>
      )}

      <blockquote className="pl-2.5 border-l-2 border-ochre-500/70 text-[11px] text-stone-600 italic leading-relaxed">
        “{safeText}”
      </blockquote>
    </div>
  );
}
