import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, ShieldAlert, FileJson, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PageTransition,
  Display,
  Heading,
  Body,
  Label,
  Badge,
} from '../components';
import { downloadAuditTrailJson, readStoredAuditTurns } from '../audit/auditStore';

/**
 * Audit Trail viewer showing turn-by-turn transcripts, languages, extracted facts,
 * state transitions, cited sources, refusals, escalations, latency, and token cost.
 */
export function AuditTrail() {
  const { t } = useTranslation();
  const [entries, setEntries] = useState(() => readStoredAuditTurns());
  const [filterMode, setFilterMode] = useState<'all' | 'refusals' | 'escalations'>('all');

  const filtered = useMemo(() => {
    if (filterMode === 'refusals') return entries.filter((e) => e.refusalTriggered);
    if (filterMode === 'escalations') return entries.filter((e) => e.escalationTriggered);
    return entries;
  }, [entries, filterMode]);

  const stats = useMemo(() => {
    const avgLatency =
      entries.length > 0
        ? Math.round(entries.reduce((acc, e) => acc + e.latencyMs, 0) / entries.length)
        : 0;
    const totalTokens = entries.reduce(
      (acc, e) => acc + e.tokenUsage.inputTokens + e.tokenUsage.outputTokens,
      0
    );
    const totalCost = entries.reduce((acc, e) => acc + e.tokenUsage.estimatedCostUsd, 0);
    return {
      turns: entries.length,
      refusals: entries.filter((e) => e.refusalTriggered).length,
      escalations: entries.filter((e) => e.escalationTriggered).length,
      avgLatency,
      totalTokens,
      totalCost,
    };
  }, [entries]);

  return (
    <PageTransition>
      <div className="pt-28 pb-20 editorial-container space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-ink-900/12 pb-8">
          <div className="space-y-2 max-w-2xl">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('auditPage.backToNavigator')}</span>
            </Link>
            <Label accent>{t('auditPage.eyebrow')}</Label>
            <Display size="lg">{t('auditPage.title')}</Display>
            <Body>{t('auditPage.subtitle')}</Body>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setEntries(readStoredAuditTurns())}
              className="min-h-[44px] px-4 py-2 rounded-pill border border-ink-900/15 hover:border-forest-900 text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t('auditPage.refresh')}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadAuditTrailJson(entries)}
              className="min-h-[44px] px-5 py-2 rounded-pill bg-forest-900 hover:bg-forest-700 text-ivory-50 text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t('auditPage.exportJson')}</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-card border border-ink-900/12 bg-white p-4 space-y-1">
            <Label>{t('auditPage.metrics.turns')}</Label>
            <p className="font-display text-2xl text-forest-900 tabular-nums">{stats.turns}</p>
          </div>
          <div className="rounded-card border border-ink-900/12 bg-white p-4 space-y-1">
            <Label>{t('auditPage.metrics.refusals')}</Label>
            <p className="font-display text-2xl text-ochre-600 tabular-nums">{stats.refusals}</p>
          </div>
          <div className="rounded-card border border-ink-900/12 bg-white p-4 space-y-1">
            <Label>{t('auditPage.metrics.escalations')}</Label>
            <p className="font-display text-2xl text-red-700 tabular-nums">{stats.escalations}</p>
          </div>
          <div className="rounded-card border border-ink-900/12 bg-white p-4 space-y-1">
            <Label>{t('auditPage.metrics.avgLatency')}</Label>
            <p className="font-display text-2xl text-forest-900 tabular-nums">{stats.avgLatency} ms</p>
          </div>
          <div className="rounded-card border border-ink-900/12 bg-white p-4 space-y-1">
            <Label>{t('auditPage.metrics.cost')}</Label>
            <p className="font-display text-2xl text-forest-900 tabular-nums">
              ${stats.totalCost.toFixed(5)}
            </p>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'refusals', 'escalations'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={
                filterMode === mode
                  ? 'min-h-[44px] px-4 rounded-pill bg-forest-900 text-ivory-50 text-xs font-medium cursor-pointer'
                  : 'min-h-[44px] px-4 rounded-pill border border-ink-900/15 bg-white text-ink-900 text-xs font-medium cursor-pointer'
              }
            >
              {t(`auditPage.filters.${mode}`)}
            </button>
          ))}
        </div>

        {/* Turn Table */}
        {filtered.length === 0 ? (
          <div className="rounded-card border border-ink-900/12 bg-white p-10 text-center space-y-2">
            <FileJson className="w-8 h-8 mx-auto text-stone-400" strokeWidth={1.5} />
            <Heading size="sm">{t('auditPage.emptyTitle')}</Heading>
            <Body size="sm">{t('auditPage.emptyBody')}</Body>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((entry) => (
              <article
                key={entry.id}
                className="rounded-card border border-ink-900/12 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/10 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="forest">#{entry.turnNumber} · {entry.language}</Badge>
                    <Badge tone="neutral">{entry.stateBefore} → {entry.stateAfter}</Badge>
                    {entry.refusalTriggered && (
                      <Badge tone="ochre" dot>
                        <ShieldAlert className="w-3 h-3 mr-1" />
                        {t('auditPage.badges.refusal')}
                      </Badge>
                    )}
                    {entry.escalationTriggered && (
                      <Badge tone="ochre" dot>{t('auditPage.badges.escalation')}</Badge>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-stone-500">
                    {new Date(entry.timestamp).toLocaleTimeString()} · {entry.latencyMs}ms · {entry.tokenUsage.source}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <Label>{t('auditPage.columns.transcript')}</Label>
                    <p className="text-ink-900 font-medium bg-ivory-50 p-2.5 rounded-[8px] border border-ink-900/10">
                      {entry.userTranscript}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {t('auditPage.columns.extractedFacts')}: {JSON.stringify(entry.extractedFacts)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label>{t('auditPage.columns.replyAndSources')}</Label>
                    <p className="text-ink-900 bg-ivory-50 p-2.5 rounded-[8px] border border-ink-900/10">
                      {entry.assistantReply}
                    </p>
                    <p className="text-[11px] text-forest-700 font-medium">
                      {t('auditPage.columns.sources')}:{' '}
                      {entry.sourcesUsed.length > 0
                        ? entry.sourcesUsed.map((s) => `${s.id} (${s.section})`).join(', ')
                        : '—'}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default AuditTrail;
