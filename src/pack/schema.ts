export type SupportedLang = 'EN' | 'HI' | 'MR' | 'GU';

export type LocalizedText = Record<SupportedLang, string>;

export type FactValueType = 'boolean' | 'enum' | 'number' | 'text';

export type FactPrimitive = string | number | boolean;

export type ConditionOperator =
  | 'eq'
  | 'neq'
  | 'in'
  | 'not_in'
  | 'gt'
  | 'lt'
  | 'exists';

export interface FactCondition {
  factId: string;
  op: ConditionOperator;
  value?: FactPrimitive | FactPrimitive[];
}

export interface FactOption {
  value: string;
  label: LocalizedText;
  aliases: string[];
}

export interface FactDefinition {
  id: string;
  label: LocalizedText;
  question: LocalizedText;
  whyNeeded: LocalizedText;
  type: FactValueType;
  required: boolean;
  promptOrder: number;
  askWhen?: FactCondition[];
  options?: FactOption[];
  sensitiveDataNote?: LocalizedText;
}

export interface PathwayDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  priority: number;
  isEscalationPathway?: boolean;
  applicabilityRules: FactCondition[];
  ambiguousWhen?: FactCondition[];
  ambiguityReason?: LocalizedText;
  recommendedNextAction: LocalizedText;
  referralId: string;
}

export interface RequirementEntry {
  id: string;
  linkedPathwayIds: string[];
  topicKeywords: string[];
  title: LocalizedText;
  plainLanguage: LocalizedText;
  sourceDocument: string;
  section: string;
  exactPassage: string;
}

export interface DocumentRule {
  id: string;
  name: LocalizedText;
  pathways: string[];
  requiredWhen: FactCondition[];
  conditionalWhen?: FactCondition[];
  conditionalNote?: LocalizedText;
  linkedRequirementId: string;
}

export type EscalationTriggerType =
  | 'official_decision'
  | 'legal_dispute'
  | 'outside_journey'
  | 'submission_request'
  | 'ambiguous_facts'
  | 'low_confidence'
  | 'prompt_injection';

export interface EscalationRule {
  id: string;
  triggerType: EscalationTriggerType;
  keywords: string[];
  reason: LocalizedText;
  userMessage: LocalizedText;
  referralId: string;
}

export interface ReferralContact {
  id: string;
  officeName: LocalizedText;
  role: LocalizedText;
  phone: string;
  hours: string;
  channel: string;
  note: LocalizedText;
}

export interface JourneyMetadata {
  id: string;
  name: LocalizedText;
  isSample: boolean;
  sampleLabel: string;
  purpose: LocalizedText;
  authorityBoundaries: {
    canDo: LocalizedText[];
    cannotDo: LocalizedText[];
  };
  officialDisclaimer: LocalizedText;
}

export interface ServicePack {
  schemaVersion: string;
  packId: string;
  lastUpdated: string;
  journey: JourneyMetadata;
  factsToCollect: FactDefinition[];
  pathways: PathwayDefinition[];
  requirements: RequirementEntry[];
  documents: DocumentRule[];
  escalationRules: EscalationRule[];
  referralContacts: ReferralContact[];
}

export type FactConfidence = 'confirmed' | 'uncertain' | 'conflicting';

export interface CollectedFactRecord {
  factId: string;
  value: FactPrimitive;
  rawTranscriptSnippet: string;
  confidence: FactConfidence;
  userConfirmed: boolean;
  documentPossession?: 'have' | 'missing' | 'unsure';
}

export type DocumentStatus = 'have' | 'missing' | 'conditional';

export interface ChecklistDocumentItem {
  id: string;
  name: LocalizedText;
  status: DocumentStatus;
  conditionalNote?: LocalizedText;
  sourceRequirement?: RequirementEntry;
}

export interface DeterministicAssessment {
  matchedPathway: PathwayDefinition | null;
  candidatePathways: PathwayDefinition[];
  missingRequiredFactIds: string[];
  nextFactToAsk: FactDefinition | null;
  unresolvedItems: {
    code: string;
    message: LocalizedText;
    referral: ReferralContact | null;
  }[];
  supportingRequirements: RequirementEntry[];
  checklist: ChecklistDocumentItem[];
  referral: ReferralContact | null;
  cautiousStatusText: LocalizedText;
  isAmbiguousOrConflicting: boolean;
}
