import type { LanguageCode } from '../../hooks/useLanguage';

export const SPEECH_LOCALE_MAP: Record<LanguageCode, string> = {
  EN: 'en-IN',
  HI: 'hi-IN',
  MR: 'mr-IN',
  GU: 'gu-IN',
};

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  0: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike {
  error?: string;
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

const MALE_VOICE_HINTS = [
  'male',
  'ravi',
  'hemant',
  'prabhat',
  'madhur',
  'niranjan',
  'aarav',
  'arjun',
  'vikram',
  'raj',
  'rishi',
  'daniel',
  'david',
  'mark',
  'george',
  'guy',
  'ryan',
  'andrew',
  'brian',
];

const FEMALE_VOICE_HINTS = [
  'female',
  'kalpana',
  'swara',
  'heera',
  'lekha',
  'neerja',
  'dhwani',
  'geet',
  'ananya',
  'priya',
  'zira',
  'samantha',
  'victoria',
  'aria',
  'jenny',
  'susan',
];

function scoreVoice(
  voice: SpeechSynthesisVoice,
  targetLocale: string,
  baseLang: string
): number {
  const voiceLang = (voice.lang || '').toLowerCase();
  const targetLower = targetLocale.toLowerCase();
  const voiceName = (voice.name || '').toLowerCase();

  let score = 0;

  if (voiceLang === targetLower) {
    score += 100;
  } else if (voiceLang.startsWith(`${baseLang}-`) || voiceLang === baseLang) {
    score += 65;
  } else {
    return -1;
  }

  if (MALE_VOICE_HINTS.some((hint) => voiceName.includes(hint))) {
    score += 30;
  } else if (FEMALE_VOICE_HINTS.some((hint) => voiceName.includes(hint))) {
    score -= 10;
  }

  if (voiceName.includes('natural') || voiceName.includes('google')) {
    score += 8;
  }
  if (voice.localService) {
    score += 3;
  }

  return score;
}

export interface SelectedVoiceResult {
  voice: SpeechSynthesisVoice | null;
  usedFallbackEnglish: boolean;
}

/**
 * Picks the best available SpeechSynthesisVoice for the requested language,
 * preferring exact locale matches and male voices, with English fallback when unavailable.
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  language: LanguageCode
): SelectedVoiceResult {
  if (!voices || voices.length === 0) {
    return { voice: null, usedFallbackEnglish: false };
  }

  const targetLocale = SPEECH_LOCALE_MAP[language];
  const baseLang = targetLocale.split('-')[0].toLowerCase();

  let bestMatch: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    const s = scoreVoice(voice, targetLocale, baseLang);
    if (s > bestScore) {
      bestScore = s;
      bestMatch = voice;
    }
  }

  if (bestMatch) {
    return { voice: bestMatch, usedFallbackEnglish: false };
  }

  // Fallback to English voice when target Indian language voice is unavailable
  if (language !== 'EN') {
    let bestEn: SpeechSynthesisVoice | null = null;
    let bestEnScore = -1;
    for (const voice of voices) {
      const s = scoreVoice(voice, 'en-IN', 'en');
      if (s > bestEnScore) {
        bestEnScore = s;
        bestEn = voice;
      }
    }
    if (bestEn) {
      return { voice: bestEn, usedFallbackEnglish: true };
    }
  }

  return { voice: voices[0] ?? null, usedFallbackEnglish: language !== 'EN' };
}
