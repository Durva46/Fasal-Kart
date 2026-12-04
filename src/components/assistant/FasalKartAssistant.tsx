import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Mic,
  MicOff,
  Send,
  ShoppingBag,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage, useCropCalendar, type LanguageCode } from '../../hooks';
import type { LocaleKey } from '../../lib/cropCalendar';
import { EDITORIAL_EASE } from '../../lib/motion';
import { cn } from '../../lib/cn';
import {
  ASSISTANT_MUTE_STORAGE_KEY,
  ASSISTANT_NAME,
  ASSISTANT_OPEN_STORAGE_KEY,
  ASSISTANT_SEEN_STORAGE_KEY,
  ASSISTANT_TOUR_SEEN_STORAGE_KEY,
  type KisanMitraState,
} from './constants';
import { ASSISTANT_AVATAR_SRC, KisanMitra } from './KisanMitra';
import {
  askAssistant,
  MAX_ASSISTANT_INPUT_CHARS,
  type AssistantAction,
  type AssistantTopic,
  type ConversationTurn,
} from './assistantResponder';
import {
  getSpeechRecognitionCtor,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  selectBestVoice,
  SPEECH_LOCALE_MAP,
  type SpeechRecognitionInstance,
} from './voiceUtils';
import { TourGuideOverlay } from './TourGuideOverlay';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text?: string;
  textKey?: string;
  action?: AssistantAction | null;
  actionExecuted?: boolean;
  recommendedCategory?: string;
}

const SUGGESTED_CHIPS: { topic: Exclude<AssistantTopic, 'fallback'>; labelKey: string }[] = [
  { topic: 'weekly_tasks', labelKey: 'assistant.chips.weeklyTasks' },
  { topic: 'sell_timing', labelKey: 'assistant.chips.sellTiming' },
  { topic: 'prices', labelKey: 'assistant.chips.prices' },
  { topic: 'crop', labelKey: 'assistant.chips.crop' },
  { topic: 'fertilizers', labelKey: 'assistant.chips.fertilizers' },
  { topic: 'weather', labelKey: 'assistant.chips.weather' },
];

const ROUTE_CTA_KEYS: Record<string, string> = {
  '/market-prices': 'assistant.actions.openMarketPrices',
  '/market-prices#price-forecast': 'assistant.actions.openPriceForecast',
  '/marketplace': 'assistant.actions.openMarketplace',
  '/weather': 'assistant.actions.openWeather',
  '/advisory': 'assistant.actions.openAdvisory',
  '/crop-calendar': 'assistant.actions.openCropCalendar',
  '/sell': 'assistant.actions.openSell',
  '/dashboard': 'assistant.actions.openDashboard',
  '/about': 'assistant.actions.openAbout',
  '/sign-in': 'assistant.actions.openSignIn',
};

const ROUTE_NAME_KEYS: Record<string, string> = {
  '/': 'nav.home',
  '/marketplace': 'nav.marketplace',
  '/market-prices': 'nav.marketPrices',
  '/market-prices#price-forecast': 'prices.forecast.title',
  '/weather': 'nav.weather',
  '/advisory': 'nav.advisory',
  '/crop-calendar': 'nav.cropCalendar',
  '/sell': 'pages.sellProduce',
  '/dashboard': 'nav.dashboard',
  '/about': 'nav.about',
  '/sign-in': 'nav.signIn',
};

const WAVEFORM_HEIGHTS = [6, 12, 9, 15, 7, 14, 10, 16, 8, 13, 7, 11];

function readStoredFlag(key: string, defaultValue = false): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return raw === 'true';
  } catch {
    return defaultValue;
  }
}

function writeStoredFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function highlightTargetElement(target: string) {
  const safeAttr =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(target)
      : target.replace(/["\\]/g, '');

  const el =
    document.getElementById(target) ??
    document.querySelector(`[data-tour-id="${safeAttr}"]`);
  if (!el) return;

  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add(
    'ring-2',
    'ring-ochre-500',
    'ring-offset-4',
    'transition-shadow',
    'duration-500'
  );
  window.setTimeout(() => {
    el.classList.remove('ring-2', 'ring-ochre-500', 'ring-offset-4');
  }, 2400);
}

/**
 * Persistent FasalKart AI guide launcher, chat drawer, and "Guide me" interactive tour.
 */
export function FasalKartAssistant() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { language, setLanguage, options: languageOptions } = useLanguage();
  const localeKey = language.toLowerCase() as LocaleKey;
  const { tasks: calendarTasks, todayTasks } = useCropCalendar();

  const isCheckout = location.pathname.startsWith('/checkout');
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const ttsSupported = useMemo(() => isSpeechSynthesisSupported(), []);

  const [isOpen, setIsOpen] = useState<boolean>(() =>
    readStoredFlag(ASSISTANT_OPEN_STORAGE_KEY, false)
  );
  const [hasOpenedOnce, setHasOpenedOnce] = useState<boolean>(() =>
    readStoredFlag(ASSISTANT_SEEN_STORAGE_KEY, false)
  );
  const [hasSeenTourInvite, setHasSeenTourInvite] = useState<boolean>(() =>
    readStoredFlag(ASSISTANT_TOUR_SEEN_STORAGE_KEY, false)
  );
  const [isMuted, setIsMuted] = useState<boolean>(() =>
    readStoredFlag(ASSISTANT_MUTE_STORAGE_KEY, false)
  );
  const [showGreetingBubble, setShowGreetingBubble] = useState(false);
  const hasTriggeredBubbleRef = useRef<boolean>(hasOpenedOnce);
  const [pulseActive, setPulseActive] = useState(false);

  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  const [isCharacterExpanded, setIsCharacterExpanded] = useState(true);
  const [characterState, setCharacterState] = useState<KisanMitraState>('idle');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState('');
  const [isAudioSpeaking, setIsAudioSpeaking] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceNoticeKey, setVoiceNoticeKey] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(
    []
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      textKey: 'assistant.welcomeMessage',
    },
  ]);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const stateTimerRef = useRef<number | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const prevOpenRef = useRef<boolean>(isOpen);
  const messagesRef = useRef<ChatMessage[]>(messages);

  const isStreamingRef = useRef(false);
  const isAudioSpeakingRef = useRef(false);
  const latestTranscriptRef = useRef('');
  const recognitionErrorHandledRef = useRef(false);
  const manualMicStopRef = useRef(false);
  const prevPathnameRef = useRef(location.pathname);
  const assistantNavigatingRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Load SpeechSynthesis voices safely (Chrome populates asynchronously)
  useEffect(() => {
    if (!ttsSupported) return;
    const synth = window.speechSynthesis;
    const updateVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) setAvailableVoices(list);
    };
    updateVoices();
    synth.addEventListener('voiceschanged', updateVoices);
    return () => synth.removeEventListener('voiceschanged', updateVoices);
  }, [ttsSupported]);

  const syncIdleAfterSpeech = useCallback(() => {
    if (!isStreamingRef.current && !isAudioSpeakingRef.current) {
      setCharacterState((curr) => (curr === 'speaking' ? 'idle' : curr));
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation errors
      }
    }
    isAudioSpeakingRef.current = false;
    setIsAudioSpeaking(false);
    syncIdleAfterSpeech();
  }, [ttsSupported, syncIdleAfterSpeech]);

  const clearTimers = useCallback(() => {
    if (stateTimerRef.current !== null) {
      window.clearTimeout(stateTimerRef.current);
      stateTimerRef.current = null;
    }
    if (streamTimerRef.current !== null) {
      window.clearTimeout(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (ttsSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort?.();
        } catch {
          // Ignore
        }
      }
    };
  }, [clearTimers, ttsSupported]);

  useEffect(() => {
    writeStoredFlag(ASSISTANT_OPEN_STORAGE_KEY, isOpen);
  }, [isOpen]);

  useEffect(() => {
    writeStoredFlag(ASSISTANT_MUTE_STORAGE_KEY, isMuted);
  }, [isMuted]);

  // Cancel speech on external user route changes (not during guided tour or assistant actions)
  useEffect(() => {
    if (prevPathnameRef.current !== location.pathname) {
      prevPathnameRef.current = location.pathname;
      if (assistantNavigatingRef.current) {
        assistantNavigatingRef.current = false;
        return;
      }
      if (!isTourOpen) {
        stopSpeaking();
      }
    }
  }, [location.pathname, isTourOpen, stopSpeaking]);

  // Greeting bubble appears once after 4 seconds if never opened
  useEffect(() => {
    if (isCheckout || isOpen || hasOpenedOnce || isTourOpen) {
      setShowGreetingBubble(false);
      return;
    }
    if (hasTriggeredBubbleRef.current) return;

    const timer = window.setTimeout(() => {
      hasTriggeredBubbleRef.current = true;
      setShowGreetingBubble(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [isCheckout, isOpen, hasOpenedOnce, isTourOpen]);

  // Gentle pulse every 10 seconds until first opened
  useEffect(() => {
    if (isCheckout || isOpen || hasOpenedOnce || isTourOpen || shouldReduceMotion) {
      setPulseActive(false);
      return;
    }
    let resetTimer: number | null = null;
    const interval = window.setInterval(() => {
      setPulseActive(true);
      resetTimer = window.setTimeout(() => setPulseActive(false), 1800);
    }, 10000);
    return () => {
      window.clearInterval(interval);
      if (resetTimer !== null) window.clearTimeout(resetTimer);
    };
  }, [isCheckout, isOpen, hasOpenedOnce, isTourOpen, shouldReduceMotion]);

  // Greeting pose briefly when panel opens
  useEffect(() => {
    if (isOpen && !isCheckout) {
      setCharacterState('greeting');
      if (stateTimerRef.current !== null) window.clearTimeout(stateTimerRef.current);
      stateTimerRef.current = window.setTimeout(() => {
        setCharacterState((curr) => (curr === 'greeting' ? 'idle' : curr));
      }, 2400);
    }
  }, [isOpen, isCheckout]);

  // Focus management when opening / closing panel
  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (!wasOpen && isOpen && !isCheckout && !isTourOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
    if (wasOpen && !isOpen && !isCheckout && !isTourOpen) {
      launcherRef.current?.focus();
    }
  }, [isOpen, isCheckout, isTourOpen]);

  // Smooth scroll to latest message or streaming chunk
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, streamedText, isTyping, isOpen, shouldReduceMotion]);

  // Close language dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const executeAction = useCallback(
    (action: AssistantAction, closeOnMobile = false) => {
      if (action.type === 'navigate') {
        if (location.pathname !== action.target) {
          assistantNavigatingRef.current = true;
          navigate(action.target);
        }
        if (closeOnMobile && window.innerWidth < 640) setIsOpen(false);
        return;
      }

      if (action.type === 'filter') {
        const targetUrl = `/marketplace?category=${encodeURIComponent(
          action.category
        )}`;
        if (location.pathname !== '/marketplace') {
          assistantNavigatingRef.current = true;
        }
        navigate(targetUrl);
        if (closeOnMobile && window.innerWidth < 640) setIsOpen(false);
        return;
      }

      if (action.type === 'highlight') {
        highlightTargetElement(action.target);
      }
    },
    [location.pathname, navigate]
  );

  const speakText = useCallback(
    (text: string, lang: LanguageCode, keepTourState = false) => {
      if (isMuted || !ttsSupported || !text.trim()) return;

      const synth = window.speechSynthesis;
      try {
        synth.cancel();
      } catch {
        // Ignore
      }

      const voices =
        availableVoices.length > 0 ? availableVoices : synth.getVoices();
      const { voice, usedFallbackEnglish } = selectBestVoice(voices, lang);

      if (usedFallbackEnglish && !keepTourState) {
        setVoiceNoticeKey('assistant.voice.missingLanguageVoice');
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice?.lang || SPEECH_LOCALE_MAP[lang];
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 0.96;

      isAudioSpeakingRef.current = true;
      setIsAudioSpeaking(true);
      if (!keepTourState) setCharacterState('speaking');

      utterance.onend = () => {
        isAudioSpeakingRef.current = false;
        setIsAudioSpeaking(false);
        if (!keepTourState) syncIdleAfterSpeech();
      };

      utterance.onerror = () => {
        isAudioSpeakingRef.current = false;
        setIsAudioSpeaking(false);
        if (!keepTourState) syncIdleAfterSpeech();
      };

      try {
        synth.speak(utterance);
      } catch {
        isAudioSpeakingRef.current = false;
        setIsAudioSpeaking(false);
        if (!keepTourState) syncIdleAfterSpeech();
      }
    },
    [isMuted, ttsSupported, availableVoices, syncIdleAfterSpeech]
  );

  const speakTourStep = useCallback(
    (text: string) => {
      speakText(text, language, true);
    },
    [speakText, language]
  );

  const dismissTourInvite = useCallback(() => {
    setHasSeenTourInvite(true);
    writeStoredFlag(ASSISTANT_TOUR_SEEN_STORAGE_KEY, true);
  }, []);

  const startTour = useCallback(() => {
    stopSpeaking();
    dismissTourInvite();
    setShowGreetingBubble(false);
    setIsOpen(false);
    setTourStepIndex(0);
    setIsTourOpen(true);
  }, [dismissTourInvite, stopSpeaking]);

  const handleCloseTour = useCallback(
    (completed = false) => {
      stopSpeaking();
      setIsTourOpen(false);
      if (completed) {
        setMessages((prev) => [
          ...prev,
          {
            id: `tour-done-${Date.now()}`,
            sender: 'assistant',
            textKey: 'assistant.tour.completedMessage',
          },
        ]);
        setIsOpen(true);
      }
    },
    [stopSpeaking]
  );

  const openPanel = useCallback(() => {
    setIsOpen(true);
    setShowGreetingBubble(false);
    setPulseActive(false);
    if (!hasOpenedOnce) {
      setHasOpenedOnce(true);
      writeStoredFlag(ASSISTANT_SEEN_STORAGE_KEY, true);
    }
  }, [hasOpenedOnce]);

  const closePanel = useCallback(() => {
    setIsOpen(false);
    setIsLangMenuOpen(false);
    stopSpeaking();
    if (recognitionRef.current) {
      manualMicStopRef.current = true;
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setIsVoiceListening(false);
      setInterimTranscript('');
    }
  }, [stopSpeaking]);

  const dismissGreetingBubble = useCallback(() => {
    setShowGreetingBubble(false);
    if (!hasOpenedOnce) {
      setHasOpenedOnce(true);
      writeStoredFlag(ASSISTANT_SEEN_STORAGE_KEY, true);
    }
  }, [hasOpenedOnce]);

  const startStreamingReply = useCallback(
    (msgId: string, fullText: string, action: AssistantAction | null) => {
      if (streamTimerRef.current !== null) {
        window.clearTimeout(streamTimerRef.current);
      }

      // Run returned action immediately so the page responds as Kisan Mitra replies
      if (action) {
        executeAction(action, false);
      }

      const finishStreaming = () => {
        isStreamingRef.current = false;
        setStreamingMsgId(null);
        setStreamedText('');
        syncIdleAfterSpeech();
      };

      if (shouldReduceMotion) {
        finishStreaming();
        return;
      }

      isStreamingRef.current = true;
      setStreamingMsgId(msgId);
      setStreamedText('');
      setCharacterState('speaking');

      const tokens = fullText.split(/(\s+)/);
      let index = 0;

      const step = () => {
        index = Math.min(tokens.length, index + 2);
        setStreamedText(tokens.slice(0, index).join(''));

        if (index < tokens.length) {
          streamTimerRef.current = window.setTimeout(step, 34);
        } else {
          finishStreaming();
        }
      };

      streamTimerRef.current = window.setTimeout(step, 24);
    },
    [executeAction, shouldReduceMotion, syncIdleAfterSpeech]
  );

  const sendMessage = useCallback(
    async (rawText: string, explicitTopic?: AssistantTopic) => {
      const trimmed = rawText.trim().slice(0, MAX_ASSISTANT_INPUT_CHARS);
      if (!trimmed || isTyping || isStreamingRef.current) return;

      stopSpeaking();
      setVoiceNoticeKey(null);

      const historyForApi: ConversationTurn[] = messagesRef.current
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.sender,
          content: m.textKey
            ? t(m.textKey, { name: ASSISTANT_NAME })
            : m.text ?? '',
        }))
        .filter((m) => m.content.trim().length > 0);

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
      setIsTyping(true);
      setCharacterState('thinking');

      const result = await askAssistant({
        history: historyForApi,
        latestMessage: trimmed,
        language,
        explicitTopic,
        calendarTasks,
        currentPathname: location.pathname,
      });

      const replyId = `assistant-${Date.now()}`;
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          sender: 'assistant',
          text: result.reply,
          action: result.action,
          actionExecuted: Boolean(result.action),
          recommendedCategory: result.recommendedCategory,
        },
      ]);

      speakText(result.reply, language);
      startStreamingReply(replyId, result.reply, result.action);
    },
    [
      isTyping,
      language,
      calendarTasks,
      location.pathname,
      speakText,
      startStreamingReply,
      stopSpeaking,
      t,
    ]
  );

  const sendMessageRef = useRef(sendMessage);
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleInputChange = (value: string) => {
    const clamped = value.slice(0, MAX_ASSISTANT_INPUT_CHARS);
    setInputValue(clamped);
    setVoiceNoticeKey(null);
    if (!isTyping && !isStreamingRef.current && !isAudioSpeakingRef.current) {
      setCharacterState(clamped.trim().length > 0 ? 'listening' : 'idle');
    }
  };

  const handlePanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (isLangMenuOpen) {
        setIsLangMenuOpen(false);
      } else {
        closePanel();
      }
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (nextMuted) stopSpeaking();
      return nextMuted;
    });
  };

  const handleVoiceToggle = () => {
    if (isVoiceListening && recognitionRef.current) {
      manualMicStopRef.current = true;
      recognitionRef.current.stop();
      setIsVoiceListening(false);
      setInterimTranscript('');
      setCharacterState('idle');
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setVoiceNoticeKey('assistant.voice.unsupportedBrowser');
      return;
    }

    stopSpeaking();

    try {
      const recognition = new SpeechCtor();
      recognition.lang = SPEECH_LOCALE_MAP[language];
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      latestTranscriptRef.current = '';
      recognitionErrorHandledRef.current = false;
      manualMicStopRef.current = false;

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i]?.[0]?.transcript ?? '';
        }
        const cleaned = combined.trim().slice(0, MAX_ASSISTANT_INPUT_CHARS);
        latestTranscriptRef.current = cleaned;
        setInterimTranscript(cleaned);
      };

      recognition.onerror = (event) => {
        recognitionErrorHandledRef.current = true;
        setIsVoiceListening(false);
        setInterimTranscript('');
        setCharacterState('idle');

        const err = event?.error;
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setVoiceNoticeKey('assistant.voice.permissionDenied');
        } else if (err === 'no-speech') {
          setVoiceNoticeKey('assistant.voice.noSpeech');
        } else {
          setVoiceNoticeKey('assistant.voice.recognitionError');
        }
      };

      recognition.onend = () => {
        setIsVoiceListening(false);
        const captured = latestTranscriptRef.current
          .trim()
          .slice(0, MAX_ASSISTANT_INPUT_CHARS);
        latestTranscriptRef.current = '';
        setInterimTranscript('');

        if (captured) {
          void sendMessageRef.current(captured);
          return;
        }

        if (!recognitionErrorHandledRef.current && !manualMicStopRef.current) {
          setVoiceNoticeKey('assistant.voice.noSpeech');
        }
        setCharacterState('idle');
      };

      recognitionRef.current = recognition;
      setVoiceNoticeKey(null);
      setInterimTranscript('');
      setIsVoiceListening(true);
      setCharacterState('listening');
      recognition.start();
    } catch {
      setIsVoiceListening(false);
      setInterimTranscript('');
      setCharacterState('idle');
      setVoiceNoticeKey('assistant.voice.recognitionError');
    }
  };

  const getActionLabel = useCallback(
    (action: AssistantAction): string => {
      if (action.type === 'navigate') {
        const key = ROUTE_CTA_KEYS[action.target];
        return key ? t(key) : t('assistant.actions.openMarketplace');
      }
      if (action.type === 'filter') {
        return t('assistant.actions.filterCategory', {
          category: action.category,
        });
      }
      return t('assistant.actions.highlightElement');
    },
    [t]
  );

  const getActionConfirmation = useCallback(
    (action: AssistantAction): string => {
      if (action.type === 'navigate') {
        const nameKey = ROUTE_NAME_KEYS[action.target];
        const pageLabel = nameKey ? t(nameKey) : action.target;
        return t('assistant.actions.confirmedNavigate', { target: pageLabel });
      }
      if (action.type === 'filter') {
        return t('assistant.actions.confirmedFilter', {
          category: action.category,
        });
      }
      return t('assistant.actions.confirmedHighlight');
    },
    [t]
  );

  const currentLangOption = useMemo(
    () => languageOptions.find((o) => o.code === language) ?? languageOptions[0],
    [language, languageOptions]
  );

  const isBusy = isTyping || streamingMsgId !== null;

  if (isCheckout) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50">
        {/* Greeting bubble + Launcher when closed and tour is not active */}
        <AnimatePresence>
          {!isOpen && !isTourOpen && (
            <motion.div
              key="assistant-launcher-group"
              initial={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }
              }
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="relative flex items-end gap-3"
            >
              {/* One-time greeting bubble after 4s */}
              <AnimatePresence>
                {showGreetingBubble && (
                  <motion.div
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 8, scale: 0.95 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 6, scale: 0.95 }
                    }
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    role="status"
                    className="mb-2 flex items-center gap-2 rounded-pill bg-ivory-50 border border-forest-900/20 shadow-[0_10px_30px_rgba(14,36,24,0.12)] pl-4 pr-2 py-2"
                  >
                    <button
                      type="button"
                      onClick={openPanel}
                      className="font-sans text-xs sm:text-sm font-medium text-forest-900 whitespace-nowrap cursor-pointer hover:text-forest-700 transition-colors"
                    >
                      {t('assistant.greetingBubble')}
                    </button>
                    <button
                      type="button"
                      onClick={dismissGreetingBubble}
                      aria-label={t('assistant.dismissGreeting')}
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-stone-500 hover:text-ink-900 hover:bg-ink-900/5 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Circular Launcher Badge */}
              <div className="relative">
                <AnimatePresence>
                  {pulseActive && !shouldReduceMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scale: 1, opacity: 0.55 }}
                      animate={{ scale: 1.48, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.6, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-full border-2 border-forest-700 pointer-events-none"
                    />
                  )}
                </AnimatePresence>

                <button
                  ref={launcherRef}
                  type="button"
                  onClick={openPanel}
                  aria-label={t('assistant.openAssistant', {
                    name: ASSISTANT_NAME,
                  })}
                  aria-expanded={isOpen}
                  aria-haspopup="dialog"
                  className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-ivory-50 ring-2 ring-forest-900 ring-offset-2 ring-offset-ivory-50 shadow-[0_12px_32px_rgba(14,36,24,0.18)] overflow-hidden transition-transform duration-300 ease-editorial hover:scale-[1.03] focus-visible:outline-none cursor-pointer"
                >
                  <img
                    src={ASSISTANT_AVATAR_SRC}
                    alt={ASSISTANT_NAME}
                    className="w-full h-full object-cover object-top"
                    draggable={false}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-forest-700 ring-2 ring-ivory-50"
                  />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Panel */}
        <AnimatePresence>
          {isOpen && !isTourOpen && (
            <motion.div
              key="assistant-panel"
              role="dialog"
              aria-label={ASSISTANT_NAME}
              onKeyDown={handlePanelKeyDown}
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.92, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, y: 10 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.28,
                ease: EDITORIAL_EASE,
              }}
              className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:h-[640px] sm:max-h-[calc(100vh-3rem)] origin-bottom-right flex flex-col bg-ivory-50 text-ink-900 sm:rounded-[16px] border border-ink-900/15 shadow-[0_24px_64px_rgba(14,36,24,0.2)] overflow-hidden z-50"
            >
              {/* Header */}
              <header className="shrink-0 px-4 py-3.5 bg-forest-900 text-ivory-50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-ivory-50 ring-1 ring-ivory-50/40 overflow-hidden shrink-0">
                    <img
                      src={ASSISTANT_AVATAR_SRC}
                      alt={ASSISTANT_NAME}
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-normal text-ivory-50 leading-tight truncate">
                      {ASSISTANT_NAME}
                    </h2>
                    <p className="flex items-center gap-1.5 text-[11px] text-sage-300 mt-0.5">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-sage-300 inline-block"
                      />
                      <span>{t('assistant.statusOnline')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">
                        {t('assistant.roleSubtitle')}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isAudioSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      aria-label={t('assistant.voice.stopSpeaking')}
                      className="min-h-[34px] px-2.5 py-1 rounded-pill bg-ochre-500 text-ivory-50 hover:bg-ochre-500/90 text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Square className="w-3 h-3 fill-current" strokeWidth={1.5} />
                      <span>{t('assistant.voice.stopLabel')}</span>
                    </button>
                  )}

                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-pressed={isMuted}
                      aria-label={
                        isMuted
                          ? t('assistant.voice.unmuteAudio')
                          : t('assistant.voice.muteAudio')
                      }
                      className="w-8 h-8 rounded-full inline-flex items-center justify-center text-ivory-50/85 hover:text-ivory-50 hover:bg-ivory-50/10 transition-colors cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX
                          className="w-4 h-4 text-sage-300"
                          strokeWidth={1.75}
                        />
                      ) : (
                        <Volume2 className="w-4 h-4" strokeWidth={1.75} />
                      )}
                    </button>
                  )}

                  {/* Language Selector */}
                  <div ref={langMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setIsLangMenuOpen((prev) => !prev)}
                      aria-expanded={isLangMenuOpen}
                      aria-label={t('assistant.selectLanguage')}
                      className="min-h-[34px] px-2.5 py-1 rounded-pill border border-ivory-50/25 hover:border-ivory-50/60 text-[11px] font-medium text-ivory-50 inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Globe
                        className="w-3.5 h-3.5 text-sage-300"
                        strokeWidth={1.5}
                      />
                      <span>{currentLangOption.shortLabel}</span>
                      <ChevronDown
                        className="w-3 h-3 text-sage-300"
                        strokeWidth={1.5}
                      />
                    </button>

                    <AnimatePresence>
                      {isLangMenuOpen && (
                        <motion.div
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: 4 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                          className="absolute right-0 mt-1.5 w-36 rounded-card bg-ivory-50 border border-ink-900/15 shadow-lg py-1 z-50"
                        >
                          {languageOptions.map((opt) => {
                            const active = opt.code === language;
                            return (
                              <button
                                key={opt.code}
                                type="button"
                                onClick={() => {
                                  setLanguage(opt.code);
                                  setIsLangMenuOpen(false);
                                }}
                                className={cn(
                                  'w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer',
                                  active
                                    ? 'bg-sage-300/30 text-forest-900 font-medium'
                                    : 'text-ink-900/80 hover:bg-ink-900/5'
                                )}
                              >
                                <span>{opt.nativeName}</span>
                                <span className="text-[10px] text-stone-500">
                                  {opt.shortLabel}
                                </span>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={closePanel}
                    aria-label={t('assistant.closePanel')}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center text-ivory-50/85 hover:text-ivory-50 hover:bg-ivory-50/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </header>

              {/* Collapsible Larger Character Area */}
              <div className="shrink-0 border-b border-ink-900/10 bg-sage-300/20">
                <AnimatePresence initial={false}>
                  {isCharacterExpanded && (
                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 pb-1 flex items-center justify-center">
                        <KisanMitra
                          state={characterState}
                          size="sm"
                          className="w-36 h-36"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setIsCharacterExpanded((prev) => !prev)}
                  aria-expanded={isCharacterExpanded}
                  aria-label={
                    isCharacterExpanded
                      ? t('assistant.collapseCharacter')
                      : t('assistant.expandCharacter')
                  }
                  className="w-full py-1.5 px-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-stone-500 hover:text-forest-900 transition-colors cursor-pointer"
                >
                  <span>
                    {isCharacterExpanded
                      ? t('assistant.collapseCharacter')
                      : t('assistant.expandCharacter')}
                  </span>
                  {isCharacterExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                  )}
                </button>
              </div>

              {/* Scrollable Message List */}
              <div
                aria-live="polite"
                aria-relevant="additions"
                className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-ivory-50"
              >
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const isCurrentlyStreaming = msg.id === streamingMsgId;
                  const bodyText = isCurrentlyStreaming
                    ? streamedText
                    : msg.textKey
                    ? t(msg.textKey, { name: ASSISTANT_NAME })
                    : msg.text ?? '';

                  return (
                    <motion.div
                      key={msg.id}
                      initial={
                        shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                      className={cn(
                        'flex flex-col',
                        isUser ? 'items-end' : 'items-start'
                      )}
                    >
                      <div
                        className={cn(
                          'max-w-[85%] rounded-[14px] px-3.5 py-2.5 text-sm leading-relaxed',
                          isUser
                            ? 'bg-forest-900 text-ivory-50 rounded-br-[4px]'
                            : 'bg-white text-ink-900 border border-ink-900/12 rounded-bl-[4px]'
                        )}
                      >
                        <p>
                          {bodyText}
                          {isCurrentlyStreaming && (
                            <span
                              aria-hidden="true"
                              className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-forest-700/70 animate-pulse"
                            />
                          )}
                        </p>

                        {!isUser && !isCurrentlyStreaming && (msg.action || msg.recommendedCategory) && (
                          <div className="mt-2.5 pt-2 border-t border-ink-900/10 space-y-1.5">
                            {msg.action && msg.actionExecuted && (
                              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-forest-700">
                                <Check
                                  className="w-3.5 h-3.5 shrink-0"
                                  strokeWidth={2}
                                />
                                <span>{getActionConfirmation(msg.action)}</span>
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-3">
                              {msg.action && (
                                <button
                                  type="button"
                                  onClick={() => executeAction(msg.action!, true)}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 underline underline-offset-4 decoration-ochre-500 hover:text-forest-700 transition-colors cursor-pointer"
                                >
                                  <span>{getActionLabel(msg.action)}</span>
                                  <ArrowRight
                                    className="w-3.5 h-3.5"
                                    strokeWidth={1.75}
                                  />
                                </button>
                              )}
                              {msg.recommendedCategory && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    executeAction(
                                      {
                                        type: 'filter',
                                        category: msg.recommendedCategory!,
                                      },
                                      true
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-forest-900 text-ivory-50 hover:bg-forest-700 text-[11px] font-medium transition-colors cursor-pointer"
                                >
                                  <ShoppingBag
                                    className="w-3 h-3"
                                    strokeWidth={1.75}
                                  />
                                  <span>{t('calendar.buyRecommended')}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {/* Today's Crop Calendar Proactive Reminder */}
                {todayTasks.length > 0 && (
                  <div className="rounded-[14px] border border-forest-900/20 bg-white p-3.5 space-y-2">
                    <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-forest-700">
                      {t('calendar.dashboard.eyebrow')}
                    </p>
                    <p className="text-xs sm:text-sm text-ink-900 leading-relaxed">
                      {t('assistant.todayCropReminder', {
                        task:
                          todayTasks[0].title[localeKey] ||
                          todayTasks[0].title.en,
                        crop:
                          todayTasks[0].cropName[localeKey] ||
                          todayTasks[0].cropName.en,
                      })}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {todayTasks[0].recommendedCategory && (
                        <button
                          type="button"
                          onClick={() =>
                            executeAction(
                              {
                                type: 'filter',
                                category: todayTasks[0].recommendedCategory!,
                              },
                              true
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-forest-900 text-ivory-50 hover:bg-forest-700 text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" strokeWidth={1.75} />
                          <span>{t('calendar.buyRecommended')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          executeAction(
                            { type: 'navigate', target: '/crop-calendar' },
                            true
                          )
                        }
                        className="text-[11px] font-medium text-forest-900 underline underline-offset-4 decoration-ochre-500 cursor-pointer"
                      >
                        {t('assistant.actions.openCropCalendar')}
                      </button>
                    </div>
                  </div>
                )}

                {/* First-visit Tour Invitation Card (shown once) */}
                <AnimatePresence>
                  {!hasSeenTourInvite && !isTyping && (
                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                      className="rounded-[14px] border border-forest-900/20 bg-sage-300/25 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <Compass
                          className="w-4 h-4 text-forest-900 shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <div className="space-y-1">
                          <p className="font-sans text-xs font-semibold text-forest-900">
                            {t('assistant.tour.inviteTitle')}
                          </p>
                          <p className="font-sans text-xs text-ink-900/80 leading-relaxed">
                            {t('assistant.tour.inviteBody', {
                              name: ASSISTANT_NAME,
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pl-6">
                        <button
                          type="button"
                          onClick={startTour}
                          className="px-3.5 py-1.5 rounded-pill bg-forest-900 text-ivory-50 hover:bg-forest-700 text-xs font-medium transition-colors cursor-pointer"
                        >
                          {t('assistant.tour.inviteAccept')}
                        </button>
                        <button
                          type="button"
                          onClick={dismissTourInvite}
                          className="px-3 py-1.5 rounded-pill border border-ink-900/15 bg-ivory-50 text-xs font-medium text-stone-500 hover:text-ink-900 transition-colors cursor-pointer"
                        >
                          {t('assistant.tour.inviteDismiss')}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Typing indicator with three calm dots */}
                {isTyping && (
                  <div
                    role="status"
                    aria-label={t('assistant.typingLabel', {
                      name: ASSISTANT_NAME,
                    })}
                    className="flex items-start"
                  >
                    <div className="rounded-[14px] rounded-bl-[4px] bg-white border border-ink-900/12 px-4 py-3 inline-flex items-center gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-forest-700"
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : { opacity: [0.3, 1, 0.3] }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : {
                                  duration: 1.2,
                                  repeat: Infinity,
                                  delay: dot * 0.2,
                                  ease: 'easeInOut',
                                }
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Suggested Question Chips + "Take a tour" chip */}
              <div
                role="region"
                aria-label={t('assistant.chipsLabel')}
                className="shrink-0 px-4 pt-2.5 pb-2 border-t border-ink-900/10 bg-ivory-50 flex flex-wrap gap-1.5"
              >
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={startTour}
                  className="px-3 py-1.5 rounded-pill border border-forest-900/35 bg-sage-300/25 hover:bg-forest-900 hover:text-ivory-50 text-[11px] font-medium text-forest-900 inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Compass className="w-3 h-3" strokeWidth={1.75} />
                  <span>{t('assistant.chips.tour')}</span>
                </button>

                {SUGGESTED_CHIPS.map((chip) => {
                  const label = t(chip.labelKey);
                  return (
                    <button
                      key={chip.topic}
                      type="button"
                      disabled={isBusy}
                      onClick={() => void sendMessage(label, chip.topic)}
                      className="px-3 py-1.5 rounded-pill border border-ink-900/15 bg-white hover:border-forest-900 hover:bg-sage-300/20 text-[11px] font-medium text-forest-900 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Live Audio Waveform + Interim Transcript while listening */}
              <AnimatePresence>
                {isVoiceListening && (
                  <motion.div
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    role="status"
                    aria-live="polite"
                    className="shrink-0 px-4 py-2 bg-forest-900/5 border-t border-forest-900/10 flex items-center gap-3"
                  >
                    <div
                      aria-hidden="true"
                      className="flex items-center gap-[2.5px] h-4 shrink-0"
                    >
                      {WAVEFORM_HEIGHTS.map((peak, i) => (
                        <motion.span
                          key={i}
                          className="w-[2px] rounded-full bg-forest-700"
                          animate={
                            shouldReduceMotion
                              ? { height: 8 }
                              : { height: [4, peak, 4] }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : {
                                  duration: 0.7 + (i % 3) * 0.15,
                                  repeat: Infinity,
                                  delay: i * 0.06,
                                  ease: 'easeInOut',
                                }
                          }
                        />
                      ))}
                    </div>

                    <p className="text-xs text-forest-900 truncate flex-1">
                      {interimTranscript || t('assistant.voiceListening')}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Voice Notice / Unsupported Browser Note / Character Limit */}
              {!isVoiceListening &&
                (voiceNoticeKey || !micSupported || inputValue.length >= 420) && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="px-4 py-1.5 flex items-center justify-between gap-2 text-[11px] text-forest-700 bg-sage-300/20 border-t border-ink-900/5"
                  >
                    <span className="leading-snug">
                      {voiceNoticeKey
                        ? t(voiceNoticeKey)
                        : !micSupported
                        ? t('assistant.voice.unsupportedBrowser')
                        : ''}
                    </span>
                    {inputValue.length >= 420 && (
                      <span className="tabular-nums text-stone-500 shrink-0">
                        {inputValue.length}/{MAX_ASSISTANT_INPUT_CHARS}
                      </span>
                    )}
                  </div>
                )}

              {/* Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="shrink-0 p-3 bg-white border-t border-ink-900/12 flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={MAX_ASSISTANT_INPUT_CHARS}
                  value={
                    isVoiceListening && interimTranscript
                      ? interimTranscript
                      : inputValue
                  }
                  onChange={(e) => handleInputChange(e.target.value)}
                  readOnly={isVoiceListening}
                  placeholder={
                    isVoiceListening
                      ? t('assistant.voiceListening')
                      : t('assistant.inputPlaceholder')
                  }
                  aria-label={t('assistant.inputLabel', {
                    name: ASSISTANT_NAME,
                  })}
                  className="flex-1 min-w-0 min-h-[42px] px-3.5 py-2 rounded-pill bg-ivory-50 border border-ink-900/15 text-sm text-ink-900 placeholder:text-stone-500 focus:border-forest-900 focus:outline-none"
                />

                {micSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    disabled={isBusy}
                    aria-pressed={isVoiceListening}
                    aria-label={
                      isVoiceListening
                        ? t('assistant.voiceListening')
                        : t('assistant.voiceInput')
                    }
                    className={cn(
                      'w-10 h-10 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors disabled:opacity-40 cursor-pointer',
                      isVoiceListening
                        ? 'bg-ochre-500 text-ivory-50 border-ochre-500'
                        : 'bg-ivory-50 text-forest-900 border-ink-900/15 hover:border-forest-900'
                    )}
                  >
                    {isVoiceListening ? (
                      <MicOff className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <Mic className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!inputValue.trim() || isBusy || isVoiceListening}
                  aria-label={t('assistant.sendMessage')}
                  className="w-10 h-10 rounded-full bg-forest-900 text-ivory-50 hover:bg-forest-700 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* "Guide me" Spotlight Tour */}
      <TourGuideOverlay
        isOpen={isTourOpen}
        stepIndex={tourStepIndex}
        onStepChange={setTourStepIndex}
        onClose={handleCloseTour}
        onSpeakStep={speakTourStep}
        onStopSpeaking={stopSpeaking}
      />
    </>
  );
}
