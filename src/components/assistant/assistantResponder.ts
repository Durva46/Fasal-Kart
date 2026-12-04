import faqEntries from '../../data/assistantFaq.json';
import type { LanguageCode } from '../../hooks/useLanguage';
import type { CropCalendarTask, LocaleKey } from '../../lib/cropCalendar';
import {
  findForecastForQuery,
  getSavedForecastSelection,
  loadForecastsData,
  type CropMarketForecast,
} from '../../lib/forecastHelper';

export const MAX_ASSISTANT_INPUT_CHARS = 500;
const API_TIMEOUT_MS = 10_000;

export type AssistantTopic =
  | 'prices'
  | 'crop'
  | 'fertilizers'
  | 'weather'
  | 'sell_timing'
  | 'weekly_tasks'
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
  recommendedCategory?: string;
  source: 'api' | 'fallback';
}

interface FaqItem {
  id: string;
  keywords: string[];
  action: AssistantAction | null;
  question: Record<LocaleKey, string>;
  answer: Record<LocaleKey, string>;
}

const FAQ_DATA = faqEntries as FaqItem[];

const CHIP_FAQ_MAP: Partial<Record<AssistantTopic, string>> = {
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
  EN: 'I can guide you on sample mandi prices, price forecasts, crop calendar tasks, seeds and fertilizers, or weekly weather on FasalKart. For exact chemical doses or local farm decisions, please also confirm with your local agriculture officer or Krishi Vigyan Kendra.',
  HI: 'मैं आपको फ़सलकार्ट पर सैंपल मंडी भाव, मूल्य पूर्वानुमान, फसल कैलेंडर के कार्य, बीज-खाद और साप्ताहिक मौसम की जानकारी दे सकता हूँ। सटीक मात्रा के लिए कृपया स्थानीय कृषि अधिकारी या कृषि विज्ञान केंद्र से पुष्टि करें।',
  MR: 'मी तुम्हाला फसलकार्टवरील नमुना बाजार भाव, भाव अंदाज, पीक दिनदर्शिका कामे, बियाणे-खते आणि हवामानाबाबत मार्गदर्शन करू शकतो. अचूक प्रमाणासाठी कृषी अधिकारी किंवा कृषी विज्ञान केंद्राची खात्री घ्या.',
  GU: 'હું તમને ફસલકાર્ટ પર સેમ્પલ મંડી ભાવ, ભાવ અંદાજ, પાક કેલેન્ડર કાર્યો, બિયારણ-ખાતર અને હવામાન વિશે માર્ગદર્શન આપી શકું છું. ચોક્કસ માત્રા માટે કૃષિ અધિકારી કે કૃષિ વિજ્ઞાન કેન્દ્રની ખાતરી કરો.',
};

const FORECAST_CROP_ALIASES: Record<string, string[]> = {
  wheat: ['wheat', 'gehu', 'गहू', 'गेहूं', 'ઘઉં'],
  rice: ['rice', 'paddy', 'basmati', 'धान', 'भात', 'ડાંગર', 'ચોખા'],
  cotton: ['cotton', 'kapas', 'कपास', 'कापूस', 'કપાસ'],
  groundnut: ['groundnut', 'peanut', 'मूंगफली', 'भुईमूग', 'મગફળી'],
  tomato: ['tomato', 'टमाटर', 'टोमॅटो', 'ટામેટા'],
  onion: ['onion', 'pyaz', 'kanda', 'प्याज', 'प्याज़', 'कांदा', 'ડુંગળી'],
};

function getLocaleKey(language: LanguageCode): LocaleKey {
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

const CROP_LABELS: Record<string, Record<LanguageCode, string>> = {
  wheat: { EN: 'Wheat', HI: 'गेहूं', MR: 'गहू', GU: 'ઘઉં' },
  rice: { EN: 'Rice', HI: 'धान/चावल', MR: 'भात/तांदूळ', GU: 'ડાંગર/ચોખા' },
  cotton: { EN: 'Cotton', HI: 'कपास', MR: 'कापूस', GU: 'કપાસ' },
  groundnut: { EN: 'Groundnut', HI: 'मूंगफली', MR: 'भुईमूग', GU: 'મગફળી' },
  tomato: { EN: 'Tomato', HI: 'टमाटर', MR: 'टोमॅटो', GU: 'ટામેટા' },
  onion: { EN: 'Onion', HI: 'प्याज', MR: 'कांदा', GU: 'ડુંગળી' },
};

function detectForecastSellQuery(text: string): string | null {
  const lower = text.toLowerCase();
  const asksSellOrForecast =
    /\b(sell|wait|hold|forecast|predict|outlook)\b/.test(lower) ||
    /(बेच|रोक|रुख|अनुमान|पूर्वानुमान|विका|थांब|भाव अंदाज|વેચ|રાહ|અંદાજ)/.test(lower);

  if (!asksSellOrForecast) return null;

  for (const [crop, aliases] of Object.entries(FORECAST_CROP_ALIASES)) {
    if (aliases.some((alias) => lower.includes(alias))) {
      return crop;
    }
  }
  return getSavedForecastSelection()?.crop || 'wheat';
}

function isWeeklyTaskQuery(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /(what should i do|this week|today'?s task|my task|my crop|calendar|schedule|todo|to-do)/.test(
      lower
    ) ||
    /(इस सप्ताह|आज क्या|फसल कैलेंडर|मेरे कार्य|या आठवड्यात|आजचे काम|पीक दिनदर्शिका|આ અઠવાડિયે|આજનું કામ|પાક કેલેન્ડર)/.test(
      lower
    )
  );
}

function formatForecastReply(
  fc: CropMarketForecast,
  language: LanguageCode
): string {
  const pct = `${fc.expectedChangePercent > 0 ? '+' : ''}${fc.expectedChangePercent.toFixed(1)}%`;

  const verdictMap: Record<LanguageCode, Record<CropMarketForecast['recommendation'], string>> = {
    EN: {
      sell_now: 'Sell now',
      wait: 'Wait about 2 weeks',
      neutral: 'No strong signal either way',
    },
    HI: {
      sell_now: 'अभी बेचना बेहतर रहेगा',
      wait: 'लगभग 2 सप्ताह रुकना बेहतर रहेगा',
      neutral: 'अभी कोई बहुत तेज़ संकेत नहीं है',
    },
    MR: {
      sell_now: 'आता विकणे योग्य राहील',
      wait: 'सुमारे 2 आठवडे थांबणे फायदेशीर ठरू शकते',
      neutral: 'सध्या ठोस चढ-उताराचा संकेत नाही',
    },
    GU: {
      sell_now: 'અત્યારે વેચવું યોગ્ય રહેશે',
      wait: 'આશરે 2 અઠવાડિયા રાહ જોવી સારી રહેશે',
      neutral: 'હાલ કોઈ મજબૂત સંકેત નથી',
    },
  };

  const confMap: Record<LanguageCode, Record<CropMarketForecast['confidence'], string>> = {
    EN: { high: 'high confidence', medium: 'medium confidence', low: 'low confidence' },
    HI: { high: 'उच्च विश्वास (high confidence)', medium: 'मध्यम विश्वास (medium confidence)', low: 'कम विश्वास (low confidence)' },
    MR: { high: 'उच्च विश्वास (high confidence)', medium: 'मध्यम विश्वास (medium confidence)', low: 'कमी विश्वास (low confidence)' },
    GU: { high: 'ઉચ્ચ વિશ્વાસ (high confidence)', medium: 'મધ્યમ વિશ્વાસ (medium confidence)', low: 'ઓછો વિશ્વાસ (low confidence)' },
  };

  const verdict = verdictMap[language][fc.recommendation];
  const conf = confMap[language][fc.confidence];
  const localizedCrop =
    CROP_LABELS[fc.crop.toLowerCase()]?.[language] || fc.crop;

  switch (language) {
    case 'HI':
      return `${fc.market} में ${localizedCrop} के लिए सैंपल मूल्य पूर्वानुमान (${fc.bestModel}) अगले 4 सप्ताह में ${pct} बदलाव दिखाता है—सलाह: ${verdict} (${conf})। ध्यान दें कि यह सैंपल डेटा पर आधारित है, इसलिए बेचने से पहले मंडी में ताज़ा भाव ज़रूर जांचें।`;
    case 'MR':
      return `${fc.market} मधील ${localizedCrop} साठी नमुना भाव अंदाज (${fc.bestModel}) पुढील 4 आठवड्यांत ${pct} बदल दर्शवतो—सल्ला: ${verdict} (${conf}). हा अंदाज सॅम्पल डेटावर आधारित आहे, त्यामुळे विक्रीपूर्वी स्थानिक बाजार समितीचा दर तपासा.`;
    case 'GU':
      return `${fc.market} માં ${localizedCrop} માટે સેમ્પલ ભાવ અંદાજ (${fc.bestModel}) આગામી 4 અઠવાડિયામાં ${pct} ફેરફાર બતાવે છે—સલાહ: ${verdict} (${conf}). આ સેમ્પલ ડેટા પર આધારિત છે, તેથી વેચાણ પહેલાં મંડીના સાચા ભાવ જરૂર ચકાસો.`;
    case 'EN':
    default:
      return `For ${localizedCrop} at ${fc.market}, our ${fc.bestModel} forecast shows a ${pct} expected move over the next 4 weeks with ${conf}—recommendation: ${verdict}. Because this uses sample data, please use it as guidance and check your local mandi before selling.`;
  }
}

function formatWeeklyCalendarReply(
  tasks: CropCalendarTask[],
  language: LanguageCode
): { reply: string; recommendedCategory?: string } {
  const localeKey = getLocaleKey(language);
  const dueOrOverdue = tasks.filter(
    (item) => !item.completed && item.daysFromToday <= 7
  );

  if (dueOrOverdue.length === 0) {
    const emptyCopy: Record<LanguageCode, string> = {
      EN: 'You have no pending crop tasks scheduled for this week. Open your Crop Calendar to add a crop plot or view upcoming stages.',
      HI: 'इस सप्ताह के लिए आपका कोई बकाया फसल कार्य नहीं है। नई फसल जोड़ने या अगले चरण देखने के लिए फसल कैलेंडर खोलें।',
      MR: 'या आठवड्यासाठी तुमचे कोणतेही प्रलंबित पीक काम नाही. नवीन पीक जोडण्यासाठी किंवा पुढील टप्पे पाहण्यासाठी पीक दिनदर्शिका उघडा.',
      GU: 'આ અઠવાડિયા માટે તમારું કોઈ બાકી પાક કાર્ય નથી. નવો પાક ઉમેરવા કે આગામી તબક્કા જોવા માટે પાક કેલેન્ડર ખોલો.',
    };
    return { reply: emptyCopy[language] || emptyCopy.EN };
  }

  const top = dueOrOverdue.slice(0, 3);
  const summaryLines = top
    .map((item) => {
      const crop = item.cropName[localeKey] || item.cropName.en;
      const title = item.title[localeKey] || item.title.en;
      return `${crop}: ${title} (${item.dueDate})`;
    })
    .join('; ');

  const firstCategory = top.find((t) => t.recommendedCategory)?.recommendedCategory;

  switch (language) {
    case 'HI':
      return {
        reply: `इस सप्ताह आपके ${dueOrOverdue.length} प्रमुख कार्य हैं: ${summaryLines}। सभी चरण देखने या पूरा मार्क करने के लिए फसल कैलेंडर खोलें।`,
        recommendedCategory: firstCategory,
      };
    case 'MR':
      return {
        reply: `या आठवड्यात तुमची ${dueOrOverdue.length} कामे नियोजित आहेत: ${summaryLines}. सर्व टप्पे पाहण्यासाठी पीक दिनदर्शिका उघडा.`,
        recommendedCategory: firstCategory,
      };
    case 'GU':
      return {
        reply: `આ અઠવાડિયે તમારા ${dueOrOverdue.length} મુખ્ય કાર્યો છે: ${summaryLines}. બધા તબક્કા જોવા માટે પાક કેલેન્ડર ખોલો.`,
        recommendedCategory: firstCategory,
      };
    case 'EN':
    default:
      return {
        reply: `You have ${dueOrOverdue.length} crop task(s) due this week or overdue: ${summaryLines}. Open your Crop Calendar to mark them done or see tips.`,
        recommendedCategory: firstCategory,
      };
  }
}

/**
 * Matches a user query against the local 44-entry multilingual FAQ dataset.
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

  if (explicitTopic && CHIP_FAQ_MAP[explicitTopic]) {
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
 * Resolves live Crop Calendar and Price Forecast questions directly from local data,
 * calls /api/chat for general conversational AI answers, and falls back seamlessly to FAQ data.
 */
export async function askAssistant(params: {
  history: ConversationTurn[];
  latestMessage: string;
  language: LanguageCode;
  explicitTopic?: AssistantTopic;
  calendarTasks?: CropCalendarTask[];
  currentPathname?: string;
}): Promise<AssistantReplyResult> {
  const {
    history,
    latestMessage,
    language,
    explicitTopic,
    calendarTasks = [],
    currentPathname = '/',
  } = params;
  const clampedMessage = latestMessage.trim().slice(0, MAX_ASSISTANT_INPUT_CHARS);

  if (INJECTION_PATTERNS.some((pattern) => pattern.test(clampedMessage))) {
    return {
      reply: INJECTION_FALLBACK[language] || INJECTION_FALLBACK.EN,
      action: null,
      source: 'fallback',
    };
  }

  // 1. Live Crop Calendar weekly tasks integration
  if (explicitTopic === 'weekly_tasks' || isWeeklyTaskQuery(clampedMessage)) {
    const { reply, recommendedCategory } = formatWeeklyCalendarReply(
      calendarTasks,
      language
    );
    return {
      reply,
      action: { type: 'navigate', target: '/crop-calendar' },
      recommendedCategory,
      source: 'fallback',
    };
  }

  // 2. Live Price Forecast sell-timing integration ("Should I sell wheat now?")
  const forecastCrop =
    explicitTopic === 'sell_timing'
      ? 'wheat'
      : detectForecastSellQuery(clampedMessage);

  if (forecastCrop) {
    const forecasts = await loadForecastsData();
    const matched = findForecastForQuery(forecasts, forecastCrop);
    if (matched) {
      return {
        reply: formatForecastReply(matched, language),
        action:
          currentPathname === '/market-prices'
            ? { type: 'highlight', target: 'price-forecast' }
            : { type: 'navigate', target: '/market-prices#price-forecast' },
        source: 'fallback',
      };
    }
  }

  // 3. Serverless /api/chat call with 10s timeout and silent FAQ fallback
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
