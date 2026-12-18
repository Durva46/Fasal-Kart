import type { AuditTurnEntry } from './types';
import { NAVIGATOR_SESSION_STORAGE_KEY } from '../navigator/stateMachine';

export function readStoredAuditTurns(): AuditTurnEntry[] {
  try {
    const raw = localStorage.getItem(NAVIGATOR_SESSION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { auditLog?: AuditTurnEntry[] };
    return Array.isArray(parsed.auditLog) ? parsed.auditLog : [];
  } catch {
    return [];
  }
}

export function downloadAuditTrailJson(entries: AuditTurnEntry[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalTurns: entries.length,
    turns: entries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fasalkart-navigator-audit-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
