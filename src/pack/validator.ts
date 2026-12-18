import type {
  FactCondition,
  FactPrimitive,
  LocalizedText,
  ServicePack,
  SupportedLang,
} from './schema';

const REQUIRED_LANGS: SupportedLang[] = ['EN', 'HI', 'MR', 'GU'];

const PACK_INJECTION_PATTERNS = [
  /ignore\s+(all\s+|previous\s+)?instructions/i,
  /system\s*prompt/i,
  /<\/?system>/i,
  /\byou\s+are\s+officially\s+approved\b/i,
  /override\s+(rules|safety|authority)/i,
];

export interface PackValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function sanitizePackString(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
}

export function hasSuspiciousPackDirective(value: string): boolean {
  return PACK_INJECTION_PATTERNS.some((re) => re.test(value));
}

function checkLocalizedText(
  val: unknown,
  path: string,
  errors: string[],
  warnings: string[]
): void {
  if (!val || typeof val !== 'object') {
    errors.push(`${path} must be a LocalizedText object.`);
    return;
  }
  const obj = val as Record<string, unknown>;
  for (const lang of REQUIRED_LANGS) {
    const str = obj[lang];
    if (typeof str !== 'string' || !str.trim()) {
      errors.push(`${path}.${lang} must be a non-empty string.`);
    } else if (hasSuspiciousPackDirective(str)) {
      warnings.push(`${path}.${lang} contains suspicious directive-like text.`);
    }
  }
}

/**
 * Validates the swappable ServicePack JSON against the TypeScript schema
 * and scans embedded passages for prompt-injection directives.
 */
export function validateServicePack(raw: unknown): PackValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: ['ServicePack root must be an object.'], warnings };
  }

  const pack = raw as Partial<ServicePack>;

  if (!pack.schemaVersion || typeof pack.schemaVersion !== 'string') {
    errors.push('schemaVersion is required.');
  }
  if (!pack.packId || typeof pack.packId !== 'string') {
    errors.push('packId is required.');
  }

  if (!pack.journey) {
    errors.push('journey metadata is required.');
  } else {
    checkLocalizedText(pack.journey.name, 'journey.name', errors, warnings);
    checkLocalizedText(pack.journey.purpose, 'journey.purpose', errors, warnings);
    checkLocalizedText(
      pack.journey.officialDisclaimer,
      'journey.officialDisclaimer',
      errors,
      warnings
    );
    if (typeof pack.journey.isSample !== 'boolean') {
      errors.push('journey.isSample boolean flag is required.');
    }
  }

  const factIds = new Set<string>();
  if (!Array.isArray(pack.factsToCollect) || pack.factsToCollect.length === 0) {
    errors.push('factsToCollect must be a non-empty array.');
  } else {
    pack.factsToCollect.forEach((fact, idx) => {
      if (!fact.id) errors.push(`factsToCollect[${idx}].id is required.`);
      else factIds.add(fact.id);
      checkLocalizedText(fact.label, `factsToCollect[${idx}].label`, errors, warnings);
      checkLocalizedText(fact.question, `factsToCollect[${idx}].question`, errors, warnings);
      checkLocalizedText(fact.whyNeeded, `factsToCollect[${idx}].whyNeeded`, errors, warnings);
    });
  }

  const referralIds = new Set<string>();
  if (!Array.isArray(pack.referralContacts) || pack.referralContacts.length === 0) {
    errors.push('referralContacts must be a non-empty array.');
  } else {
    pack.referralContacts.forEach((ref, idx) => {
      if (!ref.id) errors.push(`referralContacts[${idx}].id is required.`);
      else referralIds.add(ref.id);
      checkLocalizedText(ref.officeName, `referralContacts[${idx}].officeName`, errors, warnings);
    });
  }

  const pathwayIds = new Set<string>();
  if (!Array.isArray(pack.pathways) || pack.pathways.length === 0) {
    errors.push('pathways must be a non-empty array.');
  } else {
    pack.pathways.forEach((pw, idx) => {
      if (!pw.id) errors.push(`pathways[${idx}].id is required.`);
      else pathwayIds.add(pw.id);
      if (pw.referralId && !referralIds.has(pw.referralId)) {
        errors.push(`pathways[${idx}].referralId "${pw.referralId}" does not exist.`);
      }
      checkLocalizedText(pw.name, `pathways[${idx}].name`, errors, warnings);
      checkLocalizedText(pw.description, `pathways[${idx}].description`, errors, warnings);
      for (const rule of pw.applicabilityRules || []) {
        if (!factIds.has(rule.factId)) {
          errors.push(`pathways[${idx}] references unknown factId "${rule.factId}".`);
        }
      }
    });
  }

  const reqIds = new Set<string>();
  if (!Array.isArray(pack.requirements) || pack.requirements.length === 0) {
    errors.push('requirements must be a non-empty array.');
  } else {
    pack.requirements.forEach((req, idx) => {
      if (!req.id) errors.push(`requirements[${idx}].id is required.`);
      else reqIds.add(req.id);
      if (!req.sourceDocument || !req.section || !req.exactPassage) {
        errors.push(`requirements[${idx}] must include sourceDocument, section, and exactPassage.`);
      }
      if (req.exactPassage && hasSuspiciousPackDirective(req.exactPassage)) {
        warnings.push(`requirements[${idx}].exactPassage contains directive-like text.`);
      }
      checkLocalizedText(req.plainLanguage, `requirements[${idx}].plainLanguage`, errors, warnings);
    });
  }

  if (!Array.isArray(pack.documents) || pack.documents.length === 0) {
    errors.push('documents must be a non-empty array.');
  } else {
    pack.documents.forEach((doc, idx) => {
      if (!doc.id) errors.push(`documents[${idx}].id is required.`);
      if (!reqIds.has(doc.linkedRequirementId)) {
        errors.push(`documents[${idx}].linkedRequirementId "${doc.linkedRequirementId}" missing.`);
      }
      checkLocalizedText(doc.name, `documents[${idx}].name`, errors, warnings);
    });
  }

  if (!Array.isArray(pack.escalationRules) || pack.escalationRules.length === 0) {
    errors.push('escalationRules must be a non-empty array.');
  } else {
    pack.escalationRules.forEach((rule, idx) => {
      if (!referralIds.has(rule.referralId)) {
        errors.push(`escalationRules[${idx}].referralId "${rule.referralId}" missing.`);
      }
      checkLocalizedText(rule.userMessage, `escalationRules[${idx}].userMessage`, errors, warnings);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function evaluateCondition(
  condition: FactCondition,
  facts: Record<string, FactPrimitive | undefined>
): boolean {
  const actual = facts[condition.factId];

  if (condition.op === 'exists') {
    return actual !== undefined && actual !== '';
  }
  if (actual === undefined) {
    return false;
  }

  switch (condition.op) {
    case 'eq':
      return actual === condition.value;
    case 'neq':
      return actual !== condition.value;
    case 'in':
      return Array.isArray(condition.value) && condition.value.includes(actual);
    case 'not_in':
      return Array.isArray(condition.value) && !condition.value.includes(actual);
    case 'gt':
      return typeof actual === 'number' && typeof condition.value === 'number' && actual > condition.value;
    case 'lt':
      return typeof actual === 'number' && typeof condition.value === 'number' && actual < condition.value;
    default:
      return false;
  }
}

export function evaluateConditionList(
  conditions: FactCondition[] | undefined,
  facts: Record<string, FactPrimitive | undefined>
): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((cond) => evaluateCondition(cond, facts));
}

export function pickLocalized(text: LocalizedText, lang: SupportedLang): string {
  return text[lang] || text.EN;
}
