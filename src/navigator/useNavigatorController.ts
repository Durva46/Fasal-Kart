import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { SERVICE_PACK, type FactPrimitive, type SupportedLang } from '../pack';
import type { KisanMitraState } from '../components/assistant/constants';
import { evaluateServiceJourney } from './deterministicEngine';
import {
  createWebSpeechProvider,
  type SpeechProvider,
} from './speechProvider';
import {
  NAVIGATOR_SESSION_STORAGE_KEY,
  createInitialSessionState,
  getGreetingText,
  processNavigatorTurn,
  type NavigatorSessionState,
} from './stateMachine';

const MUTE_STORAGE_KEY = 'fasalkart_navigator_muted_v1';

function readInitialSession(lang: SupportedLang): NavigatorSessionState {
  try {
    const raw = localStorage.getItem(NAVIGATOR_SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NavigatorSessionState;
      if (parsed && typeof parsed.sessionId === 'string' && Array.isArray(parsed.messages)) {
        return { ...parsed, language: lang };
      }
    }
  } catch {
    // ignore corrupted session storage
  }
  return createInitialSessionState(SERVICE_PACK, lang);
}

export function useNavigatorController(customSpeechProvider?: SpeechProvider) {
  const { language, setLanguage } = useLanguage();
  const speech = useMemo(
    () => customSpeechProvider ?? createWebSpeechProvider(),
    [customSpeechProvider]
  );

  const [session, setSession] = useState<NavigatorSessionState>(() =>
    readInitialSession(language)
  );
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceErrorKey, setVoiceErrorKey] = useState<string | null>(null);
  const [voiceFallbackNotice, setVoiceFallbackNotice] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const mutedRef = useRef(isMuted);
  mutedRef.current = isMuted;

  // Persist conversation state cleanly across refreshes & language switches
  useEffect(() => {
    try {
      localStorage.setItem(NAVIGATOR_SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore storage quota
    }
  }, [session]);

  // Keep session language aligned with navbar / switcher without wiping facts
  useEffect(() => {
    setSession((prev) => {
      if (prev.language === language) return prev;
      // If still only greeting exists, update greeting text cleanly in new language
      if (prev.turnCount === 0 && prev.messages.length === 1) {
        return {
          ...prev,
          language,
          messages: [
            {
              ...prev.messages[0],
              language,
              text: getGreetingText(SERVICE_PACK, language),
            },
          ],
        };
      }
      return { ...prev, language };
    });
  }, [language]);

  const assessment = useMemo(
    () => evaluateServiceJourney(SERVICE_PACK, session.facts, session.docPossession),
    [session.facts, session.docPossession]
  );

  const speakAssistantReply = useCallback(
    (text: string, lang: SupportedLang) => {
      if (mutedRef.current || !speech.isSynthesisSupported()) return;
      setVoiceFallbackNotice(false);
      speech.speak(text, {
        language: lang,
        rate: 0.95,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onFallbackEnglish: () => setVoiceFallbackNotice(true),
      });
    },
    [speech]
  );

  const stopSpeaking = useCallback(() => {
    speech.stopSpeaking();
    setIsSpeaking(false);
  }, [speech]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {}
      if (next) speech.stopSpeaking();
      setIsSpeaking(false);
      return next;
    });
  }, [speech]);

  const sendTranscript = useCallback(
    async (transcript: string, asrConfidence = 0.92, useBackendApi = true) => {
      const cleaned = transcript.trim();
      if (!cleaned || isProcessing) return;

      setVoiceErrorKey(null);
      speech.stopSpeaking();
      setIsProcessing(true);

      try {
        const res = await processNavigatorTurn({
          session: sessionRef.current,
          pack: SERVICE_PACK,
          transcript: cleaned,
          asrConfidence,
          language,
          useBackendApi,
        });
        setSession(res.nextSession);
        const latestReply =
          res.nextSession.messages[res.nextSession.messages.length - 1]?.text || '';
        if (latestReply) {
          speakAssistantReply(latestReply, language);
        }
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, language, speakAssistantReply, speech]
  );

  const toggleListening = useCallback(() => {
    setVoiceErrorKey(null);
    if (isListening) {
      speech.stopListening();
      setIsListening(false);
      return;
    }

    if (!speech.isRecognitionSupported()) {
      setVoiceErrorKey('navigator.voice.unsupported');
      return;
    }

    speech.stopSpeaking();
    setIsSpeaking(false);
    setInterimTranscript('');
    setIsListening(true);

    speech.startListening({
      language,
      onInterim: (r) => setInterimTranscript(r.transcript),
      onFinal: (r) => {
        setInterimTranscript('');
        setIsListening(false);
        void sendTranscript(r.transcript, r.confidence, true);
      },
      onError: (code) => {
        setIsListening(false);
        setInterimTranscript('');
        if (code === 'permission_denied') setVoiceErrorKey('navigator.voice.denied');
        else if (code === 'no_speech') setVoiceErrorKey('navigator.voice.noSpeech');
        else if (code === 'unsupported') setVoiceErrorKey('navigator.voice.unsupported');
        else setVoiceErrorKey('navigator.voice.error');
      },
      onEnd: () => setIsListening(false),
    });
  }, [isListening, language, sendTranscript, speech]);

  const correctFact = useCallback((factId: string, value: FactPrimitive) => {
    setSession((prev) => ({
      ...prev,
      factsConfirmedByUser: false,
      state: 'collecting_facts',
      escalationInfo: null,
      facts: {
        ...prev.facts,
        [factId]: {
          factId,
          value,
          rawTranscriptSnippet: `Edited by citizen: ${String(value)}`,
          confidence: 'confirmed',
          userConfirmed: true,
        },
      },
    }));
  }, []);

  const removeFact = useCallback((factId: string) => {
    setSession((prev) => {
      const nextFacts = { ...prev.facts };
      delete nextFacts[factId];
      return {
        ...prev,
        factsConfirmedByUser: false,
        state: 'collecting_facts',
        escalationInfo: null,
        facts: nextFacts,
      };
    });
  }, []);

  const setDocPossession = useCallback(
    (docId: string, status: 'have' | 'missing' | 'unsure') => {
      setSession((prev) => ({
        ...prev,
        docPossession: {
          ...prev.docPossession,
          [docId]: status,
        },
      }));
    },
    []
  );

  const confirmAllFacts = useCallback(() => {
    const nextEval = evaluateServiceJourney(
      SERVICE_PACK,
      sessionRef.current.facts,
      sessionRef.current.docPossession
    );
    const readyText =
      nextEval.matchedPathway
        ? `${nextEval.cautiousStatusText[language] || nextEval.cautiousStatusText.EN} ${
            nextEval.matchedPathway.recommendedNextAction[language] ||
            nextEval.matchedPathway.recommendedNextAction.EN
          }`
        : sessionRef.current.messages[sessionRef.current.messages.length - 1]?.text || '';

    setSession((prev) => ({
      ...prev,
      factsConfirmedByUser: true,
      state: prev.state === 'escalated' ? 'escalated' : 'case_file_ready',
      messages: [
        ...prev.messages,
        {
          id: `confirm-${Date.now()}`,
          sender: 'assistant',
          text: readyText,
          language,
          timestamp: new Date().toISOString(),
          citedRequirements: nextEval.supportingRequirements,
        },
      ],
    }));
    speakAssistantReply(readyText, language);
  }, [language, speakAssistantReply]);

  const resetSession = useCallback(() => {
    speech.stopListening();
    speech.stopSpeaking();
    setIsListening(false);
    setIsSpeaking(false);
    setInterimTranscript('');
    setVoiceErrorKey(null);
    const fresh = createInitialSessionState(SERVICE_PACK, language);
    setSession(fresh);
  }, [language, speech]);

  const switchLanguage = useCallback(
    (nextLang: SupportedLang) => {
      setLanguage(nextLang);
    },
    [setLanguage]
  );

  const characterState: KisanMitraState = useMemo(() => {
    if (isListening) return 'listening';
    if (isProcessing) return 'thinking';
    if (isSpeaking) return 'speaking';
    if (session.state === 'case_file_ready' || session.state === 'escalated') {
      return 'pointing';
    }
    if (session.turnCount === 0) return 'greeting';
    return 'idle';
  }, [isListening, isProcessing, isSpeaking, session.state, session.turnCount]);

  useEffect(() => {
    return () => {
      speech.stopListening();
      speech.stopSpeaking();
    };
  }, [speech]);

  return {
    pack: SERVICE_PACK,
    session,
    assessment,
    characterState,
    isListening,
    isSpeaking,
    isProcessing,
    isMuted,
    interimTranscript,
    voiceErrorKey,
    voiceFallbackNotice,
    recognitionSupported: speech.isRecognitionSupported(),
    toggleListening,
    stopSpeaking,
    toggleMute,
    sendTranscript,
    correctFact,
    removeFact,
    setDocPossession,
    confirmAllFacts,
    resetSession,
    switchLanguage,
  };
}
