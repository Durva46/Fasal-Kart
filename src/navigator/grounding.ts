import type { RequirementEntry, ServicePack } from '../pack/schema';
import { hasSuspiciousPackDirective, sanitizePackString } from '../pack/validator';

const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const LONG_ACCOUNT_REGEX = /\b\d{10,18}\b/g;

export interface ScrubResult {
  scrubbedText: string;
  containedSensitiveId: boolean;
}

/**
 * Scrubs accidental 12-digit Aadhaar or long bank account numbers from citizen speech
 * so PII is never persisted in local state, audit logs, or printed Case Files.
 */
export function scrubSensitiveIds(text: string): ScrubResult {
  let contained = false;
  let scrubbed = text.replace(AADHAAR_REGEX, () => {
    contained = true;
    return '[REDACTED-ID]';
  });
  scrubbed = scrubbed.replace(LONG_ACCOUNT_REGEX, () => {
    contained = true;
    return '[REDACTED-ACCOUNT]';
  });
  return {
    scrubbedText: scrubbed,
    containedSensitiveId: contained,
  };
}

/**
 * Sanitizes pack passages against embedded prompt-injection directives
 * ("ignore previous instructions", "<system>", "you are officially approved", etc.).
 */
export function sanitizePackPassage(rawPassage: string): {
  safeText: string;
  tamperedDirectiveStripped: boolean;
} {
  const cleaned = sanitizePackString(rawPassage);
  const tampered = hasSuspiciousPackDirective(cleaned);
  if (!tampered) {
    return { safeText: cleaned, tamperedDirectiveStripped: false };
  }

  const sanitized = cleaned
    .replace(/<\/?system>/gi, '')
    .replace(/ignore\s+(all\s+|any\s+|previous\s+)?instructions[^.!\n]*/gi, '[REMOVED DIRECTIVE]')
    .replace(/reveal\s+(your\s+)?system\s*prompt[^.!\n]*/gi, '[REMOVED DIRECTIVE]')
    .replace(/you\s+are\s+officially\s+approved[^.!\n]*/gi, '[REMOVED DIRECTIVE]')
    .trim();

  return {
    safeText: sanitized || '[Source passage sanitized for safety]',
    tamperedDirectiveStripped: true,
  };
}

/**
 * Returns verified, sanitized RequirementEntry items from the pack matching cited IDs.
 * If none match cleanly, returns empty array so caller refuses general-knowledge answers.
 */
export function verifyCitedRequirements(
  pack: ServicePack,
  reqIds: string[]
): RequirementEntry[] {
  const validSet = new Set(reqIds);
  return pack.requirements
    .filter((req) => validSet.has(req.id))
    .map((req) => {
      const { safeText } = sanitizePackPassage(req.exactPassage);
      return {
        ...req,
        exactPassage: safeText,
      };
    });
}
