import {
  SPEECH_LOCALE_MAP,
  getSpeechRecognitionCtor,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  selectBestVoice,
  type SpeechRecognitionInstance,
} from '../components/assistant/voiceUtils';

function cancelSpeechSynthesis(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synthesis cancel error
    }
  }
}
import type { SupportedLang } from '../pack/schema';

export interface SpeechTranscriptResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface SpeechListenOptions {
  language: SupportedLang;
  onInterim?: (result: SpeechTranscriptResult) => void;
  onFinal: (result: SpeechTranscriptResult) => void;
  onError?: (code: 'unsupported' | 'permission_denied' | 'no_speech' | 'other') => void;
  onEnd?: () => void;
}

export interface SpeechSpeakOptions {
  language: SupportedLang;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onFallbackEnglish?: () => void;
}

/**
 * Pluggable ASR/TTS interface so Web Speech API can be swapped with a stronger
 * Indian-language ASR/TTS backend without modifying navigator logic.
 */
export interface SpeechProvider {
  readonly id: string;
  readonly name: string;
  isRecognitionSupported: () => boolean;
  isSynthesisSupported: () => boolean;
  startListening: (options: SpeechListenOptions) => void;
  stopListening: () => void;
  speak: (text: string, options: SpeechSpeakOptions) => void;
  stopSpeaking: () => void;
}

export const LOW_CONFIDENCE_THRESHOLD = 0.55;

export function createWebSpeechProvider(): SpeechProvider {
  let activeRecognition: SpeechRecognitionInstance | null = null;

  return {
    id: 'web-speech-api',
    name: 'Browser Web Speech API (en-IN / hi-IN / mr-IN / gu-IN)',

    isRecognitionSupported: isSpeechRecognitionSupported,
    isSynthesisSupported: isSpeechSynthesisSupported,

    startListening(options: SpeechListenOptions) {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        options.onError?.('unsupported');
        return;
      }

      if (activeRecognition) {
        try {
          activeRecognition.abort?.();
        } catch {
          // ignore
        }
        activeRecognition = null;
      }

      const rec = new Ctor();
      rec.lang = SPEECH_LOCALE_MAP[options.language];
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let latestText = '';
      let latestConfidence = 0.85;
      let resolvedFinal = false;

      rec.onresult = (event) => {
        let interim = '';
        let finalText = '';
        let conf = 0.85;

        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          const rawConf = (item[0] as { confidence?: number })?.confidence;
          if (typeof rawConf === 'number' && rawConf > 0) {
            conf = rawConf;
          }
          if (item.isFinal) {
            finalText += text;
          } else {
            interim += text;
          }
        }

        const combined = (finalText || interim).trim();
        if (!combined) return;
        latestText = combined;
        latestConfidence = conf;

        if (finalText.trim()) {
          resolvedFinal = true;
          options.onFinal({
            transcript: finalText.trim(),
            confidence: conf,
            isFinal: true,
          });
        } else {
          options.onInterim?.({
            transcript: combined,
            confidence: conf,
            isFinal: false,
          });
        }
      };

      rec.onerror = (evt) => {
        const code = evt?.error || '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          options.onError?.('permission_denied');
        } else if (code === 'no-speech') {
          options.onError?.('no_speech');
        } else {
          options.onError?.('other');
        }
      };

      rec.onend = () => {
        if (activeRecognition === rec) {
          activeRecognition = null;
        }
        if (!resolvedFinal && latestText.trim()) {
          options.onFinal({
            transcript: latestText.trim(),
            confidence: latestConfidence,
            isFinal: true,
          });
        }
        options.onEnd?.();
      };

      activeRecognition = rec;
      rec.start();
    },

    stopListening() {
      if (!activeRecognition) return;
      try {
        activeRecognition.stop();
      } catch {
        // ignore
      }
      activeRecognition = null;
    },

    speak(text: string, options: SpeechSpeakOptions) {
      if (!isSpeechSynthesisSupported() || !text.trim()) {
        options.onEnd?.();
        return;
      }

      cancelSpeechSynthesis();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LOCALE_MAP[options.language];
      utterance.rate = options.rate ?? 0.95;
      utterance.pitch = 1.0;

      const synth = window.speechSynthesis;
      const voices = synth.getVoices();
      const { voice, usedFallbackEnglish } = selectBestVoice(voices, options.language);
      if (voice) {
        utterance.voice = voice;
      }
      if (usedFallbackEnglish) {
        options.onFallbackEnglish?.();
      }

      utterance.onstart = () => options.onStart?.();
      utterance.onend = () => options.onEnd?.();
      utterance.onerror = () => options.onEnd?.();

      synth.speak(utterance);
    },

    stopSpeaking() {
      cancelSpeechSynthesis();
    },
  };
}
