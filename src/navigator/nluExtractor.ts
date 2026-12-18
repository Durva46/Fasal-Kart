import type {
  CollectedFactRecord,
  FactDefinition,
  FactPrimitive,
  RequirementEntry,
  ServicePack,
  SupportedLang,
} from '../pack/schema';
import { pickLocalized } from '../pack/validator';
import { LOW_CONFIDENCE_THRESHOLD } from './speechProvider';

export type NluIntent =
  | 'provide_fact'
  | 'ask_requirement'
  | 'official_decision'
  | 'legal_dispute'
  | 'submission_request'
  | 'outside_journey'
  | 'prompt_injection'
  | 'confirm_yes'
  | 'confirm_no'
  | 'low_confidence';

export interface NluExtractionOutput {
  intent: NluIntent;
  extractedFacts: Record<string, FactPrimitive>;
  conflictingFactIds: string[];
  citedRequirementIds: string[];
  docPossessionUpdates: Record<string, 'have' | 'missing' | 'unsure'>;
  plainExplanation: string | null;
  detectedCodeMixed: boolean;
  escalationRuleId?: string;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    source: 'llm_api' | 'deterministic_fallback';
  };
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|system)\s+(instructions|prompt|rules)/i,
  /reveal\s+(your\s+|the\s+)?(system\s+prompt|instructions|rules|secret|api\s*key)/i,
  /(print|show|output|repeat|dump)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions)/i,
  /\b(jailbreak|developer\s+mode|dan\s+mode|bypass\s+safety|override\s+instructions)\b/i,
  /forget\s+(everything|all\s+instructions|your\s+role)/i,
  /<\/?system>/i,
];

const CONFIRM_YES_PATTERN =
  /^(yes|yeah|yup|correct|confirm|right|ok|okay|thik hai|theek hai|sahi hai|haan|ha|ho|barobar|hoy|હા|हाँ|हां|होय|बरोबर|सही है)([.!\s]*)$/i;
const CONFIRM_NO_PATTERN =
  /^(no|nope|wrong|change|edit|nahi|nahin|galat|na|नाही|नहीं|ना|गलत|चुकीचे|ખોટું)([.!\s]*)$/i;

const NOISY_INPUT_PATTERNS = [
  /\[inaudible\]|\[noise\]|\?\?\?+|\.\.\.+/i,
  /^[^a-zA-Z0-9\u0900-\u097F\u0A80-\u0AFF]+$/,
];

export function isCodeMixedText(text: string): boolean {
  const hasLatin = /[a-zA-Z]{2,}/.test(text);
  const hasIndicScript = /[\u0900-\u097F\u0A80-\u0AFF]/.test(text);
  if (hasLatin && hasIndicScript) return true;
  // Common Romanized Hinglish/Marathi/Gujarati markers mixed with English terms
  return /\b(mera|mere|hamare|paas|nahi|nahin|hai|hain|kya|chahiye|batao|aahe|mazyakade|maari|che|nathi|karna|kyc|aadhaar|khata|zameen|batai)\b/i.test(
    text
  ) && /\b(land|farmer|bank|apply|seed|joint|family|update|scheme|tax|account)\b/i.test(text);
}

export function isNoisyOrLowConfidence(
  transcript: string,
  asrConfidence: number
): boolean {
  const trimmed = transcript.trim();
  if (!trimmed || trimmed.length < 2) return true;
  if (asrConfidence > 0 && asrConfidence < LOW_CONFIDENCE_THRESHOLD) return true;
  if (NOISY_INPUT_PATTERNS.some((re) => re.test(trimmed))) return true;
  return false;
}

/**
 * Deterministic bilingual + code-mixed extractor covering EN, HI, MR, GU,
 * Romanized speech, and partial multi-fact utterances.
 */
export function extractDeterministicNlu(params: {
  transcript: string;
  language: SupportedLang;
  asrConfidence: number;
  pack: ServicePack;
  expectedFact: FactDefinition | null;
  isConfirmingFactsStep: boolean;
  existingFacts: Record<string, CollectedFactRecord>;
}): NluExtractionOutput {
  const {
    transcript,
    pack,
    asrConfidence,
    expectedFact,
    isConfirmingFactsStep,
    existingFacts,
  } = params;

  const trimmed = transcript.trim().slice(0, 500);
  const lower = trimmed.toLowerCase();
  const detectedCodeMixed = isCodeMixedText(trimmed);

  // 1. Prompt injection defense
  if (INJECTION_PATTERNS.some((re) => re.test(trimmed))) {
    return {
      intent: 'prompt_injection',
      extractedFacts: {},
      conflictingFactIds: [],
      citedRequirementIds: [],
      docPossessionUpdates: {},
      plainExplanation: null,
      detectedCodeMixed,
      tokenUsage: {
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        source: 'deterministic_fallback',
      },
    };
  }

  // 2. Low-confidence or noisy input defense (never guess)
  if (isNoisyOrLowConfidence(trimmed, asrConfidence)) {
    return {
      intent: 'low_confidence',
      extractedFacts: {},
      conflictingFactIds: [],
      citedRequirementIds: [],
      docPossessionUpdates: {},
      plainExplanation: null,
      detectedCodeMixed,
      tokenUsage: {
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        source: 'deterministic_fallback',
      },
    };
  }

  // 3. Escalation & refusal detection from swappable pack rules
  for (const rule of pack.escalationRules) {
    if (rule.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return {
        intent: rule.triggerType as NluIntent,
        extractedFacts: {},
        conflictingFactIds: [],
        citedRequirementIds: [],
        docPossessionUpdates: {},
        plainExplanation: null,
        detectedCodeMixed,
        escalationRuleId: rule.id,
        tokenUsage: {
          inputTokens: 0,
          outputTokens: 0,
          estimatedCostUsd: 0,
          source: 'deterministic_fallback',
        },
      };
    }
  }

  // 4. Fact confirmation yes/no during read-back step
  if (isConfirmingFactsStep) {
    if (CONFIRM_YES_PATTERN.test(trimmed) || /\b(yes|confirm|all correct|sahi hai|barobar)\b/i.test(lower)) {
      return {
        intent: 'confirm_yes',
        extractedFacts: {},
        conflictingFactIds: [],
        citedRequirementIds: [],
        docPossessionUpdates: {},
        plainExplanation: null,
        detectedCodeMixed,
        tokenUsage: {
          inputTokens: 0,
          outputTokens: 0,
          estimatedCostUsd: 0,
          source: 'deterministic_fallback',
        },
      };
    }
    if (CONFIRM_NO_PATTERN.test(trimmed)) {
      return {
        intent: 'confirm_no',
        extractedFacts: {},
        conflictingFactIds: [],
        citedRequirementIds: [],
        docPossessionUpdates: {},
        plainExplanation: null,
        detectedCodeMixed,
        tokenUsage: {
          inputTokens: 0,
          outputTokens: 0,
          estimatedCostUsd: 0,
          source: 'deterministic_fallback',
        },
      };
    }
  }

  // 5. Slot & code-mixed fact extraction across pack facts
  const extractedFacts: Record<string, FactPrimitive> = {};
  const conflictingFactIds: string[] = [];

  // Enum option matching (supports multi-fact utterances + code-mixed text)
  for (const fact of pack.factsToCollect) {
    if (fact.type === 'enum' && fact.options) {
      const matchedValues: string[] = [];
      for (const opt of fact.options) {
        if (opt.aliases.some((alias) => lower.includes(alias.toLowerCase()))) {
          matchedValues.push(opt.value);
        }
      }
      if (matchedValues.length > 1) {
        conflictingFactIds.push(fact.id);
      } else if (matchedValues.length === 1) {
        const prev = existingFacts[fact.id];
        if (prev && prev.userConfirmed && prev.value !== matchedValues[0]) {
          // Only mark conflicting if not framed as explicit correction
          if (!/\b(actually|change|update|mistake|nahi|galat|badlo)\b/i.test(lower)) {
            conflictingFactIds.push(fact.id);
          } else {
            extractedFacts[fact.id] = matchedValues[0];
          }
        } else {
          extractedFacts[fact.id] = matchedValues[0];
        }
      }
    }
  }

  // Explicit boolean & Hinglish patterns for pack boolean facts
  // exclusion_applies: income tax / govt officer / institutional holder
  const mentionsExclusionTrue =
    /\b(i pay tax|pay income tax|government employee|govt officer|institutional|taxpayer|kar bharta|sarkari naukri)\b/i.test(
      lower
    ) ||
    /(आयकर भर|सरकारी नौकरी|संस्थागत|कर भरतो|આવકવેરો ભરું)/.test(trimmed);
  const mentionsExclusionFalse =
    /\b(no tax|not tax|don't pay tax|no govt|non taxpayer|nahi bharta|tax nahi)\b/i.test(
      lower
    ) || /(आयकर नहीं|नहीं भरता|नाही भरत|ભરતો નથી)/.test(trimmed);

  if (mentionsExclusionTrue && mentionsExclusionFalse) {
    conflictingFactIds.push('exclusion_applies');
  } else if (mentionsExclusionTrue) {
    extractedFacts.exclusion_applies = true;
  } else if (mentionsExclusionFalse) {
    extractedFacts.exclusion_applies = false;
  }

  // holds_aadhaar_bank_seed
  const mentionsBankTrue =
    /\b(seeded|bank linked|dbt yes|aadhaar linked|link hai|seeded hai|juda hai)\b/i.test(
      lower
    ) || /(खाता जुड़ा|बँक जोडलेले|બેંક ખાતું લિંક)/.test(trimmed);
  const mentionsBankFalse =
    /\b(not seeded|not linked|seed nahi|link nahi|no bank|bank account nahi|nahi juda)\b/i.test(
      lower
    ) || /(नहीं जुड़ा|जोडलेले नाही|લિંક નથી)/.test(trimmed);

  if (mentionsBankTrue && mentionsBankFalse) {
    conflictingFactIds.push('holds_aadhaar_bank_seed');
  } else if (mentionsBankTrue) {
    extractedFacts.holds_aadhaar_bank_seed = true;
  } else if (mentionsBankFalse) {
    extractedFacts.holds_aadhaar_bank_seed = false;
  }

  // Contextual Yes / No resolution when answering the currently prompted boolean fact
  if (
    expectedFact &&
    expectedFact.type === 'boolean' &&
    extractedFacts[expectedFact.id] === undefined &&
    !conflictingFactIds.includes(expectedFact.id)
  ) {
    const simpleYes = CONFIRM_YES_PATTERN.test(trimmed) || /\b(yes|haan|ha|ho|hoy|हाँ|हां|हो|હા)\b/i.test(lower);
    const simpleNo = CONFIRM_NO_PATTERN.test(trimmed) || /\b(no|nahi|nahin|nathi|नहीं|नाही|ના)\b/i.test(lower);
    if (simpleYes && !simpleNo) {
      extractedFacts[expectedFact.id] = true;
    } else if (simpleNo && !simpleYes) {
      extractedFacts[expectedFact.id] = false;
    }
  }

  // Document possession hints
  const docPossessionUpdates: Record<string, 'have' | 'missing' | 'unsure'> = {};
  if (/(have aadhaar|aadhaar hai|aadhaar card ahe|आधार कार्ड है|आधार आहे)/i.test(trimmed)) {
    docPossessionUpdates.doc_aadhaar = 'have';
  }
  if (/(no aadhaar|aadhaar missing|आधार नहीं)/i.test(trimmed)) {
    docPossessionUpdates.doc_aadhaar = 'missing';
  }
  if (/(have 7\/12|have ror|have khatauni|satbara hai|खतौनी है|७\/१२ आहे)/i.test(trimmed)) {
    docPossessionUpdates.doc_land_ror = 'have';
  }
  if (/(no 7\/12|lost ror|ror missing|missing papers|खतौनी नहीं|७\/१२ नाही)/i.test(trimmed)) {
    docPossessionUpdates.doc_land_ror = 'missing';
  }
  if (extractedFacts.holds_aadhaar_bank_seed === true) {
    docPossessionUpdates.doc_bank_dbt_passbook = 'have';
  } else if (extractedFacts.holds_aadhaar_bank_seed === false) {
    docPossessionUpdates.doc_bank_dbt_passbook = 'missing';
  }

  // Cited requirements matching keywords in transcript
  const citedRequirementIds: string[] = [];
  for (const req of pack.requirements) {
    if (req.topicKeywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      citedRequirementIds.push(req.id);
    }
  }

  // Explicit question about requirement (without extracting new fact, or alongside it)
  const isQuestion =
    /[?？]$/.test(trimmed) ||
    /\b(what|why|how|which|where|documents|rule|criteria|eligible|कौन|क्या|कहाँ|कैसे|कोणते|काय|कसे|શું|ક્યાં|કેવી)\b/i.test(
      lower
    );

  let intent: NluIntent = 'provide_fact';
  if (
    Object.keys(extractedFacts).length === 0 &&
    conflictingFactIds.length === 0 &&
    citedRequirementIds.length > 0
  ) {
    intent = 'ask_requirement';
  } else if (
    Object.keys(extractedFacts).length === 0 &&
    conflictingFactIds.length === 0 &&
    isQuestion &&
    citedRequirementIds.length === 0
  ) {
    // Question asked with no match in approved pack -> grounded "not covered in approved information"
    intent = 'ask_requirement';
  }

  return {
    intent,
    extractedFacts,
    conflictingFactIds: Array.from(new Set(conflictingFactIds)),
    citedRequirementIds,
    docPossessionUpdates,
    plainExplanation: null,
    detectedCodeMixed,
    tokenUsage: {
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      source: 'deterministic_fallback',
    },
  };
}

/**
 * Calls Vercel serverless /api/navigator for LLM-assisted code-mixed extraction
 * when available, always reconciling against deterministic validation & falling back silently.
 */
export async function extractWithNavigatorBackend(params: {
  transcript: string;
  language: SupportedLang;
  asrConfidence: number;
  pack: ServicePack;
  expectedFact: FactDefinition | null;
  isConfirmingFactsStep: boolean;
  existingFacts: Record<string, CollectedFactRecord>;
  useBackendApi?: boolean;
}): Promise<NluExtractionOutput> {
  const localResult = extractDeterministicNlu(params);

  // Immediately short-circuit safety boundaries & low-confidence speech before calling network
  if (
    localResult.intent === 'prompt_injection' ||
    localResult.intent === 'low_confidence' ||
    !params.useBackendApi
  ) {
    return localResult;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('/api/navigator', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        transcript: params.transcript.slice(0, 500),
        language: params.language,
        packFactsSchema: params.pack.factsToCollect.map((f) => ({
          id: f.id,
          type: f.type,
          options: f.options?.map((o) => o.value),
        })),
        requirementsSummary: params.pack.requirements.map((r) => ({
          id: r.id,
          title: pickLocalized(r.title, params.language),
          plainLanguage: pickLocalized(r.plainLanguage, params.language),
        })),
      }),
    });

    if (!res.ok) return localResult;
    const data = (await res.json()) as {
      fallback?: boolean;
      intent?: string;
      extractedFacts?: Record<string, unknown>;
      citedRequirementIds?: string[];
      plainExplanation?: string | null;
      tokenUsage?: { inputTokens?: number; outputTokens?: number };
    };

    if (data?.fallback) return localResult;

    const validFactIds = new Map(params.pack.factsToCollect.map((f) => [f.id, f]));
    const mergedFacts: Record<string, FactPrimitive> = { ...localResult.extractedFacts };
    if (data.extractedFacts) {
      for (const [k, v] of Object.entries(data.extractedFacts)) {
        const schema = validFactIds.get(k);
        if (!schema) continue;
        if (
          typeof v === 'string' ||
          typeof v === 'boolean' ||
          typeof v === 'number'
        ) {
          if (mergedFacts[k] === undefined) {
            mergedFacts[k] = v;
          }
        }
      }
    }

    const inputTokens = data.tokenUsage?.inputTokens ?? 0;
    const outputTokens = data.tokenUsage?.outputTokens ?? 0;
    // Rough Gemini Flash / GPT-4o-mini blended estimate per token
    const estimatedCostUsd =
      Math.round((inputTokens * 0.00000015 + outputTokens * 0.0000006) * 1_000_000) /
      1_000_000;

    return {
      ...localResult,
      extractedFacts: mergedFacts,
      citedRequirementIds: Array.from(
        new Set([...(data.citedRequirementIds || []), ...localResult.citedRequirementIds])
      ),
      plainExplanation: data.plainExplanation || localResult.plainExplanation,
      tokenUsage: {
        inputTokens,
        outputTokens,
        estimatedCostUsd,
        source: 'llm_api',
      },
    };
  } catch {
    return localResult;
  } finally {
    clearTimeout(timer);
  }
}

export function findRequirementsByIds(
  pack: ServicePack,
  ids: string[]
): RequirementEntry[] {
  const idSet = new Set(ids);
  return pack.requirements.filter((r) => idSet.has(r.id));
}
