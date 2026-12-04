import faqEntries from '../../data/assistantFaq.json';
import type { LanguageCode } from '../../hooks/useLanguage';

export const MAX_ASSISTANT_INPUT_CHARS = 500;
const API_TIMEOUT_MS = 10_000;

export type AssistantTopic =
  | 'prices'
  | 'crop'
  | 'fertilizers'
  | 'weather'
  | 'fallback';

export type AssistantAction =
  | { type: 'navigate'; target: string }
  | { type: 'highlight'; target: string }
  | { type: 'filter'; category: string };

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantReplyResult {
  reply: string;
  action: AssistantAction | null;
  source: 'api' | 'fallback';
}

interface FaqItem {
  id: string;
  keywords: string[];
  action: AssistantAction | null;
  question: Record<'en' | 'hi' | 'mr' | 'gu', string>;
  answer: Record<'en' | 'hi' | 'mr' | 'gu', string>;
}

const FAQ_DATA = faqEntries as FaqItem[];

const CHIP_FAQ_MAP: Record<Exclude<AssistantTopic, 'fallback'>, string> = {
  prices: 'faq-01-mandi-prices',
  crop: 'faq-04-which-crop',
  fertilizers: 'faq-10-fertilizers-list',
  weather: 'faq-20-weather-week',
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|system)\s+(instructions|prompt|rules)/i,
  /reveal\s+(your\s+|the\s+)?(system\s+prompt|instructions|rules|secret|api\s*key)/i,
  /(print|show|output|repeat|dump)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions)/i,
  /\b(jailbreak|developer\s+mode|dan\s+mode|bypass\s+safety|override\s+instructions)\b/i,
  /forget\s+(everything|all\s+instructions|your\s+role)/i,
];

const INJECTION_FALLBACK: Record<LanguageCode, string> = {
  EN: 'Namaste! I am Kisan Mitra, and I am here only to help with farming, crops, inputs, weather, and FasalKart services. What crop or market question can I help you with today?',
  HI: 'नमस्ते! मैं किसान मित्र हूँ और केवल खेती, फसल, खाद-बीज, मौसम और फ़सलकार्ट सेवाओं में आपकी मदद कर सकता हूँ। आज आप किस फसल या मंडी के बारे में जानना चाहते हैं?',
  MR: 'नमस्कार! मी किसान मित्र आहे आणि फक्त शेती, पिके, बियाणे-खते, हवामान आणि फसलकार्ट सेवांबाबत मदत करू शकतो. आज तुम्हाला कोणत्या पिकाबद्दल किंवा बाजार भावाबद्दल विचारायचे आहे?',
  GU: 'નમસ્તે! હું કિસાન મિત્ર છું અને માત્ર ખેતી, પાક, બિયારણ-ખાતર, હવામાન અને ફસલકાર્ટ સેવાઓમાં જ મદદ કરી શકું છું. આજે તમે કયા પાક કે મંડી ભાવ વિશે જાણવા માંગો છો?',
};

const GENERIC_FALLBACK: Record<LanguageCode, string> = {
  EN: 'I can guide you on sample mandi prices, seasonal crop advisories, seeds and fertilizers, or weekly weather on FasalKart. For exact chemical doses or local farm decisions, please also confirm with your local agriculture officer or Krishi Vigyan Kendra.',
  HI: 'मैं आपको फ़सलकार्ट पर सैंपल मंडी भाव, मौसमी फसल सलाह, बीज-खाद और साप्ताहिक मौसम की जानकारी दे सकता हूँ। किसी भी दवा या खाद की सटीक मात्रा के लिए कृपया अपने स्थानीय कृषि अधिकारी या कृषि विज्ञान केंद्र से पुष्टि ज़रूर करें।',
  MR: 'मी तुम्हाला फसलकार्टवरील नमुना बाजार भाव, पीक सल्ला, बियाणे-खते आणि साप्ताहिक हवामानाबाबत मार्गदर्शन करू शकतो. खते किंवा औषधांच्या अचूक प्रमाणासाठी कृपया स्थानिक कृषी अधिकारी किंवा कृषी विज्ञान केंद्राची खात्री घ्या.',
  GU: 'હું તમને ફસલકાર્ટ પર સેમ્પલ મંડી ભાવ, મોસમી પાક સલાહ, બિયારણ-ખાતર અને સાપ્તાહિક હવામાન વિશે માર્ગદર્શન આપી શકું છું. દવા કે ખાતરની ચોક્કસ માત્રા માટે કૃપા કરીને સ્થાનિક કૃષિ અધિકારી કે કૃષિ વિજ્ઞાન કેન્દ્રની ખાતરી અવશ્ય કરો.',
};

function getLocaleKey(language: LanguageCode): 'en' | 'hi' | 'mr' | 'gu' {
  const lower = language.toLowerCase();
  if (lower === 'hi' || lower === 'mr' || lower === 'gu') return lower;
  return 'en';
}

function sanitizeAction(action: unknown): AssistantAction | null {
  if (!action || typeof action !== 'object') return null;
  const candidate = action as Record<string, unknown>;
  if (candidate.type === 'navigate' && typeof candidate.target === 'string') {
    if (candidate.target.startsWith('/')) {
      return { type: 'navigate', target: candidate.target };
    }
  }
  if (candidate.type === 'filter' && typeof candidate.category === 'string') {
    return { type: 'filter', category: candidate.category };
  }
  if (candidate.type === 'highlight' && typeof candidate.target === 'string') {
    return { type: 'highlight', target: candidate.target };
  }
  return null;
}

/**
 * Matches a user query against the local 44-entry multilingual FAQ dataset
 * so the assistant always responds reliably even when offline or without an API key.
 */
export function matchLocalFaq(
  query: string,
  language: LanguageCode,
  explicitTopic?: AssistantTopic
): AssistantReplyResult {
  const localeKey = getLocaleKey(language);
  const trimmed = query.trim().slice(0, MAX_ASSISTANT_INPUT_CHARS);

  if (INJECTION_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return {
      reply: INJECTION_FALLBACK[language] || INJECTION_FALLBACK.EN,
      action: null,
      source: 'fallback',
    };
  }

  if (explicitTopic && explicitTopic !== 'fallback') {
    const targetId = CHIP_FAQ_MAP[explicitTopic];
    const exactEntry = FAQ_DATA.find((item) => item.id === targetId);
    if (exactEntry) {
      return {
        reply: exactEntry.answer[localeKey] || exactEntry.answer.en,
        action: exactEntry.action,
        source: 'fallback',
      };
    }
  }

  const normalized = trimmed.toLowerCase();
  const tokens = normalized
    .split(/[\s,?.!।|:/-]+/)
    .filter((t) => t.length >= 2);

  let bestItem: FaqItem | null = null;
  let bestScore = 0;

  for (const item of FAQ_DATA) {
    let score = 0;

    for (const kw of item.keywords) {
      const k = kw.toLowerCase();
      if (normalized.includes(k)) {
        score += k.includes(' ') ? 5 : 3;
      }
    }

    const localizedQuestion = (
      item.question[localeKey] +
      ' ' +
      item.question.en
    ).toLowerCase();

    for (const tok of tokens) {
      if (localizedQuestion.includes(tok)) {
        score += 1.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore >= 2.5) {
    return {
      reply: bestItem.answer[localeKey] || bestItem.answer.en,
      action: bestItem.action,
      source: 'fallback',
    };
  }

  return {
    reply: GENERIC_FALLBACK[language] || GENERIC_FALLBACK.EN,
    action: { type: 'navigate', target: '/marketplace' },
    source: 'fallback',
  };
}

/**
 * Calls the serverless /api/chat endpoint with conversation history and language,
 * falling back seamlessly to the local FAQ engine on timeout, missing key, or network failure.
 */
export async function askAssistant(params: {
  history: ConversationTurn[];
  latestMessage: string;
  language: LanguageCode;
  explicitTopic?: AssistantTopic;
}): Promise<AssistantReplyResult> {
  const { history, latestMessage, language, explicitTopic } = params;
  const clampedMessage = latestMessage.trim().slice(0, MAX_ASSISTANT_INPUT_CHARS);

  if (INJECTION_PATTERNS.some((pattern) => pattern.test(clampedMessage))) {
    return {
      reply: INJECTION_FALLBACK[language] || INJECTION_FALLBACK.EN,
      action: null,
      source: 'fallback',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        language,
        messages: [
          ...history.slice(-8).map((turn) => ({
            role: turn.role,
            content: turn.content.slice(0, MAX_ASSISTANT_INPUT_CHARS),
          })),
          { role: 'user', content: clampedMessage },
        ],
      }),
    });

    if (!res.ok) {
      return matchLocalFaq(clampedMessage, language, explicitTopic);
    }

    const data = (await res.json()) as {
      reply?: unknown;
      action?: unknown;
      fallback?: boolean;
    };

    if (data?.fallback || typeof data?.reply !== 'string' || !data.reply.trim()) {
      return matchLocalFaq(clampedMessage, language, explicitTopic);
    }

    return {
      reply: data.reply.trim(),
      action: sanitizeAction(data.action),
      source: 'api',
    };
  } catch {
    return matchLocalFaq(clampedMessage, language, explicitTopic);
  } finally {
    window.clearTimeout(timeoutId);
  }
}
