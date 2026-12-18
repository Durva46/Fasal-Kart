import type { SupportedLang } from '../pack/schema';

export type NavigatorJourneyState =
  | 'greeting'
  | 'understanding_need'
  | 'pathway_identified'
  | 'collecting_facts'
  | 'document_check'
  | 'confirming_facts'
  | 'case_file_ready'
  | 'escalated';

export interface AuditTurnEntry {
  id: string;
  timestamp: string;
  sessionId: string;
  turnNumber: number;
  userTranscript: string;
  language: SupportedLang;
  asrConfidence: number;
  extractedFacts: Record<string, unknown>;
  stateBefore: NavigatorJourneyState;
  stateAfter: NavigatorJourneyState;
  assistantReply: string;
  sourcesUsed: {
    id: string;
    sourceDocument: string;
    section: string;
  }[];
  refusalTriggered: boolean;
  escalationTriggered: boolean;
  escalationReason?: string;
  latencyMs: number;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    source: 'llm_api' | 'deterministic_fallback' | 'baseline_llm';
  };
}
