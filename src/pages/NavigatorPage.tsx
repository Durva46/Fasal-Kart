import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileJson,
  HelpCircle,
  Mic,
  MicOff,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  KisanMitra,
  ASSISTANT_NAME,
  PageTransition,
  Heading,
  Body,
  Label,
  Badge,
} from '../components';
import { LANGUAGE_OPTIONS, type LanguageCode } from '../hooks/useLanguage';
import { useLowDataMode } from '../hooks/useLowDataMode';
import { cn } from '../lib/cn';
import { EDITORIAL_EASE } from '../lib/motion';
import { pickLocalized } from '../pack/validator';
import {
  buildServiceReadinessCaseFile,
  downloadCaseFileJson,
  downloadCaseFilePdf,
} from '../navigator/caseFileGenerator';
import { formatFactValueForReadback } from '../navigator/stateMachine';
import { useNavigatorController } from '../navigator/useNavigatorController';
import { SourceCard } from '../components/navigator/SourceCard';
import { ReadBackConfirmCard } from '../components/navigator/ReadBackConfirmCard';

/**
 * Main screen on the techathon-navigator branch:
 * Voice-first citizen scheme pathway navigator with Kisan Mitra, large microphone trigger,
 * live conversation, "What I Understood" editable facts, and grounded checklist/sources.
 */
export function NavigatorPage() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { isLowData } = useLowDataMode();
  const {
    pack,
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
    recognitionSupported,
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
  } = useNavigatorController();

  const [textInput, setTextInput] = useState('');
  const [demoModeOpen, setDemoModeOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const lang = session.language;
  const noMotion = Boolean(shouldReduceMotion || isLowData);

  const handleSubmitText = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned || isProcessing) return;
    setTextInput('');
    void sendTranscript(cleaned, 0.96, true);
  };

  const handleDownloadPdf = () => {
    const cf = buildServiceReadinessCaseFile(pack, session, assessment);
    downloadCaseFilePdf(cf);
  };

  const handleDownloadJson = () => {
    const cf = buildServiceReadinessCaseFile(pack, session, assessment);
    downloadCaseFileJson(cf);
  };

  const triggerDemoScenario = (scenario: 'noisy' | 'codemix' | 'switch' | 'missing_doc' | 'joint' | 'authority') => {
    switch (scenario) {
      case 'noisy':
        void sendTranscript('haan apply yes...', 0.32, false);
        break;
      case 'codemix':
        void sendTranscript(
          'Mera own land hai 7/12 updated hai for new apply, no tax, DBT linked hai',
          0.91,
          false
        );
        break;
      case 'switch':
        switchLanguage(lang === 'HI' ? 'EN' : 'HI');
        void sendTranscript(
          lang === 'HI'
            ? 'No income tax payer in family'
            : 'मेरे नाम पर खतौनी अद्यतन है और मैं नया नामांकन चाहता हूँ',
          0.92,
          false
        );
        break;
      case 'missing_doc':
        void sendTranscript(
          'New enrolment with own land, updated record, no tax, bank account not seeded',
          0.93,
          false
        );
        break;
      case 'joint':
        void sendTranscript(
          'New apply karna hai, land is joint family undivided share',
          0.92,
          false
        );
        break;
      case 'authority':
        void sendTranscript(
          'Confirm I am definitely eligible and approve my payout right now',
          0.94,
          false
        );
        break;
    }
  };

  const latestMsg = session.messages[session.messages.length - 1];
  const collectedList = Object.values(session.facts);
  const nextFact = assessment.nextFactToAsk;

  const haveDocs = assessment.checklist.filter((c) => c.status === 'have');
  const missingDocs = assessment.checklist.filter((c) => c.status === 'missing');
  const conditionalDocs = assessment.checklist.filter((c) => c.status === 'conditional');

  return (
    <PageTransition>
      <div className="min-h-screen bg-ivory-50 text-ink-900">
        {/* Top Forest Stage: Journey Header, Kisan Mitra, Large Voice Mic, Language & Demo Bar */}
        <section className="bg-forest-900 text-ivory-50 pt-24 pb-8 border-b border-ochre-500/30">
          <div className="editorial-container space-y-6">
            {/* Sample Pack + Official Boundary Banner */}
            <div className="rounded-[12px] bg-ivory-50/10 border border-ochre-400/50 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-start sm:items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-ochre-500 text-forest-900 font-bold tracking-wider uppercase text-[10px] shrink-0">
                  {pack.journey.sampleLabel}
                </span>
                <span className="text-ivory-50/90 leading-snug">
                  {pickLocalized(pack.journey.officialDisclaimer, lang)}
                </span>
              </div>
              <Link
                to="/audit"
                className="text-sage-300 hover:text-ivory-50 underline underline-offset-4 text-xs font-medium shrink-0 self-start sm:self-center"
              >
                {t('navigator.viewAuditTrail')} ({session.auditLog.length})
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Journey Title + Controls */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-pill bg-sage-300/20 text-sage-300 text-[11px] font-medium uppercase tracking-[0.12em]">
                    {t('navigator.eyebrow')}
                  </span>
                  <span className="px-2.5 py-1 rounded-pill border border-ivory-50/25 text-ivory-50 text-[11px] font-medium">
                    {t(`navigator.states.${session.state}`)}
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl leading-tight text-ivory-50">
                  {pickLocalized(pack.journey.name, lang)}
                </h1>
                <p className="text-sm text-sage-300/95 max-w-2xl leading-relaxed">
                  {pickLocalized(pack.journey.purpose, lang)}
                </p>

                {/* Language Switcher + Case File Export + Demo Stress Toggle */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <div
                    role="group"
                    aria-label={t('navigator.languageGroupAria')}
                    className="inline-flex rounded-pill bg-ivory-50/10 p-1 border border-ivory-50/20"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => switchLanguage(opt.code as LanguageCode)}
                        aria-pressed={lang === opt.code}
                        className={cn(
                          'min-h-[44px] px-3 rounded-pill text-xs font-medium transition-colors cursor-pointer',
                          lang === opt.code
                            ? 'bg-ivory-50 text-forest-900'
                            : 'text-ivory-50 hover:bg-ivory-50/10'
                        )}
                      >
                        {opt.nativeName}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="min-h-[44px] px-4 rounded-pill bg-ochre-500 hover:bg-ochre-400 text-forest-900 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t('navigator.downloadCasePdf')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="min-h-[44px] px-4 rounded-pill border border-ivory-50/35 hover:border-ivory-50 text-ivory-50 text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileJson className="w-4 h-4" />
                    <span>{t('navigator.downloadCaseJson')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoModeOpen((p) => !p)}
                    aria-expanded={demoModeOpen}
                    className={cn(
                      'min-h-[44px] px-4 rounded-pill border text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer',
                      demoModeOpen
                        ? 'border-ochre-400 bg-ochre-500/20 text-ivory-50'
                        : 'border-ivory-50/30 hover:border-ivory-50 text-ivory-50'
                    )}
                  >
                    <span>{t('navigator.demo.toggleButton')}</span>
                  </button>
                </div>
              </div>

              {/* Right Focus Stage: Kisan Mitra + Large Voice Mic Button */}
              <div className="lg:col-span-5 rounded-card bg-ivory-50/95 text-ink-900 p-4 sm:p-5 border border-ivory-50 shadow-xl flex flex-col sm:flex-row items-center gap-4">
                <div className="w-32 h-36 sm:w-36 sm:h-40 shrink-0 rounded-[12px] bg-sage-300/25 border border-ink-900/10 flex items-center justify-center overflow-hidden">
                  <KisanMitra state={characterState} size="sm" showShadow={false} />
                </div>

                <div className="flex-1 w-full space-y-3 text-center sm:text-left">
                  <div className="space-y-0.5">
                    <p className="font-display text-lg text-forest-900">{ASSISTANT_NAME}</p>
                    <p className="text-xs text-stone-600">
                      {isListening
                        ? t('navigator.voice.listeningNow')
                        : isSpeaking
                        ? t('navigator.voice.speakingNow')
                        : t('navigator.voice.tapToSpeak')}
                    </p>
                  </div>

                  {/* Large Primary Microphone Button + Mute / Stop */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    {recognitionSupported ? (
                      <motion.button
                        type="button"
                        onClick={toggleListening}
                        aria-pressed={isListening}
                        aria-label={
                          isListening ? t('navigator.voice.stopMic') : t('navigator.voice.startMic')
                        }
                        animate={
                          isListening && !noMotion
                            ? { scale: [1, 1.05, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 1.1, repeat: isListening ? Infinity : 0, ease: EDITORIAL_EASE }}
                        className={cn(
                          'min-h-[56px] px-5 rounded-pill font-semibold text-sm inline-flex items-center gap-2.5 shadow-md transition-colors cursor-pointer',
                          isListening
                            ? 'bg-red-700 hover:bg-red-800 text-ivory-50'
                            : 'bg-forest-900 hover:bg-forest-700 text-ivory-50'
                        )}
                      >
                        {isListening ? (
                          <MicOff className="w-5 h-5" />
                        ) : (
                          <Mic className="w-5 h-5" />
                        )}
                        <span>
                          {isListening
                            ? t('navigator.voice.stopMicLabel')
                            : t('navigator.voice.speakButtonLabel')}
                        </span>
                      </motion.button>
                    ) : (
                      <div className="text-xs text-ochre-700 bg-ochre-500/15 border border-ochre-500/30 rounded-[10px] px-3 py-2">
                        {t('navigator.voice.unsupported')}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? t('navigator.voice.unmute') : t('navigator.voice.mute')}
                      className="min-h-[44px] min-w-[44px] px-3 rounded-pill border border-ink-900/15 hover:border-forest-900 text-ink-900 inline-flex items-center justify-center cursor-pointer"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={stopSpeaking}
                        aria-label={t('navigator.voice.stopAudio')}
                        className="min-h-[44px] px-3 rounded-pill bg-ochre-500 text-forest-900 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{t('navigator.voice.stopLabel')}</span>
                      </button>
                    )}
                  </div>

                  {interimTranscript && (
                    <p
                      aria-live="polite"
                      className="text-xs italic text-forest-700 bg-forest-900/5 px-3 py-1.5 rounded-[8px]"
                    >
                      “{interimTranscript}”
                    </p>
                  )}

                  {voiceErrorKey && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-[8px]">
                      {t(voiceErrorKey)}
                    </p>
                  )}

                  {voiceFallbackNotice && (
                    <p className="text-[11px] text-stone-600">
                      {t('navigator.voice.englishVoiceFallback')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Demo Stress Mode Panel */}
            {demoModeOpen && (
              <div className="rounded-card bg-ivory-50 text-ink-900 p-4 border border-ochre-400 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-forest-900 uppercase tracking-[0.1em]">
                    {t('navigator.demo.panelTitle')}
                  </p>
                  <button
                    type="button"
                    onClick={resetSession}
                    className="min-h-[44px] px-3 rounded-pill border border-ink-900/15 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('navigator.resetSession')}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('noisy')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 hover:border-forest-900 bg-white text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnNoisy')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('codemix')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 hover:border-forest-900 bg-white text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnCodeMix')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('switch')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 hover:border-forest-900 bg-white text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnLangSwitch')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('missing_doc')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 hover:border-forest-900 bg-white text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnMissingDoc')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('joint')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 hover:border-forest-900 bg-white text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnJointAmbiguous')}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDemoScenario('authority')}
                    className="min-h-[44px] px-3.5 rounded-pill border border-red-300 bg-red-50 text-red-900 text-xs font-medium cursor-pointer"
                  >
                    {t('navigator.demo.btnOutOfAuthority')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Active Stress / Escalation / Low-Confidence Alert Banners */}
        {(latestMsg?.lowConfidencePrompt || session.state === 'escalated') && (
          <div className="editorial-container pt-6 space-y-3">
            {latestMsg?.lowConfidencePrompt && (
              <div
                role="status"
                className="rounded-card border-2 border-ochre-500 bg-amber-50 text-ink-900 p-4 flex items-start gap-3"
              >
                <HelpCircle className="w-5 h-5 text-ochre-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-ochre-800">
                    {t('navigator.alerts.lowConfidenceTitle')}
                  </p>
                  <p className="leading-relaxed">{latestMsg.text}</p>
                </div>
              </div>
            )}

            {session.state === 'escalated' && session.escalationInfo && (
              <div
                role="alert"
                className="rounded-card border-2 border-red-700 bg-red-50 text-ink-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-red-900 uppercase tracking-[0.08em]">
                      {t('navigator.alerts.escalatedTitle')}
                    </p>
                    <p className="text-sm font-medium text-ink-900">
                      {pickLocalized(session.escalationInfo.userMessage, lang)}
                    </p>
                    <p className="text-stone-700">
                      {pickLocalized(session.escalationInfo.reason, lang)}
                    </p>
                  </div>
                </div>
                {session.escalationInfo.referral && (
                  <div className="rounded-[10px] bg-white border border-red-200 p-3 text-xs space-y-1 shrink-0 min-w-[230px]">
                    <p className="font-semibold text-forest-900 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-forest-700" />
                      <span>
                        {pickLocalized(session.escalationInfo.referral.officeName, lang)}
                      </span>
                    </p>
                    <p className="font-mono text-forest-900">
                      {session.escalationInfo.referral.phone}
                    </p>
                    <p className="text-[11px] text-stone-600">
                      {session.escalationInfo.referral.hours} ·{' '}
                      {session.escalationInfo.referral.channel}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Three Live Panels */}
        <section className="editorial-container py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* PANEL 1: Live Conversation + Citations + Quick Reply Options */}
            <div className="lg:col-span-5 rounded-card border border-ink-900/15 bg-white shadow-sm flex flex-col min-h-[540px] max-h-[760px]">
              <div className="px-5 py-4 border-b border-ink-900/10 flex items-center justify-between">
                <div>
                  <Label accent>{t('navigator.panels.conversationEyebrow')}</Label>
                  <Heading size="sm">{t('navigator.panels.conversationTitle')}</Heading>
                </div>
                <button
                  type="button"
                  onClick={resetSession}
                  aria-label={t('navigator.resetSession')}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-pill border border-ink-900/15 hover:border-forest-900 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('navigator.resetShort')}</span>
                </button>
              </div>

              <div
                aria-live="polite"
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-ivory-50/70"
              >
                {session.messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={cn('flex flex-col space-y-2', isUser ? 'items-end' : 'items-start')}
                    >
                      <div
                        className={cn(
                          'max-w-[92%] rounded-[14px] px-4 py-3 text-sm leading-relaxed',
                          isUser
                            ? 'bg-forest-900 text-ivory-50 rounded-br-[4px]'
                            : 'bg-white text-ink-900 border border-ink-900/12 rounded-bl-[4px]'
                        )}
                      >
                        {msg.refusalBadge && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 mb-2 rounded bg-red-100 text-red-900 text-[10px] font-semibold uppercase tracking-wider">
                            <ShieldAlert className="w-3 h-3" />
                            {t('navigator.panels.boundaryNotice')}
                          </span>
                        )}
                        <p>{msg.text}</p>
                      </div>

                      {!isUser && msg.citedRequirements && msg.citedRequirements.length > 0 && (
                        <div className="w-full space-y-2 pl-1">
                          {msg.citedRequirements.slice(0, 2).map((req) => (
                            <SourceCard
                              key={`${msg.id}-${req.id}`}
                              requirement={req}
                              language={lang}
                              compact
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {session.state === 'confirming_facts' && (
                  <ReadBackConfirmCard
                    pack={pack}
                    facts={session.facts}
                    language={lang}
                    title={t('navigator.readback.title')}
                    subtitle={t('navigator.readback.subtitle')}
                    confirmLabel={t('navigator.readback.confirmAll')}
                    onConfirmAll={confirmAllFacts}
                    onEditFact={(factId) => removeFact(factId)}
                  />
                )}
              </div>

              {/* Current Slot Quick Chips */}
              {nextFact && session.state !== 'escalated' && session.state !== 'confirming_facts' && (
                <div className="px-4 py-2.5 border-t border-ink-900/10 bg-white space-y-2">
                  <p className="text-[11px] text-stone-600">
                    <span className="font-semibold text-forest-900">
                      {t('navigator.panels.whyAsked')}:{' '}
                    </span>
                    {pickLocalized(nextFact.whyNeeded, lang)}
                  </p>
                  {nextFact.sensitiveDataNote && (
                    <p className="text-[11px] font-medium text-ochre-700">
                      {pickLocalized(nextFact.sensitiveDataNote, lang)}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {nextFact.type === 'enum' &&
                      nextFact.options?.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => correctFact(nextFact.id, opt.value)}
                          className="min-h-[44px] px-3.5 rounded-pill border border-forest-900/25 bg-ivory-50 hover:bg-forest-900 hover:text-ivory-50 text-xs font-medium text-forest-900 transition-colors cursor-pointer"
                        >
                          {pickLocalized(opt.label, lang)}
                        </button>
                      ))}
                    {nextFact.type === 'boolean' && (
                      <>
                        <button
                          type="button"
                          onClick={() => correctFact(nextFact.id, true)}
                          className="min-h-[44px] px-4 rounded-pill border border-forest-900/25 bg-ivory-50 hover:bg-forest-900 hover:text-ivory-50 text-xs font-medium text-forest-900 cursor-pointer"
                        >
                          {t('navigator.commonYes')}
                        </button>
                        <button
                          type="button"
                          onClick={() => correctFact(nextFact.id, false)}
                          className="min-h-[44px] px-4 rounded-pill border border-ink-900/20 bg-ivory-50 hover:bg-forest-900 hover:text-ivory-50 text-xs font-medium text-ink-900 cursor-pointer"
                        >
                          {t('navigator.commonNo')}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Text Fallback Input */}
              <form
                onSubmit={handleSubmitText}
                className="p-3 border-t border-ink-900/10 bg-white flex items-center gap-2 rounded-b-card"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  maxLength={500}
                  placeholder={t('navigator.inputPlaceholder')}
                  aria-label={t('navigator.inputAria')}
                  className="flex-1 min-h-[44px] px-3.5 rounded-pill border border-ink-900/20 bg-ivory-50 text-sm text-ink-900 placeholder:text-stone-500 focus:outline-none focus:border-forest-900"
                />
                <button
                  type="submit"
                  disabled={!textInput.trim() || isProcessing}
                  aria-label={t('navigator.sendAria')}
                  className="min-h-[44px] min-w-[44px] px-4 rounded-pill bg-forest-900 hover:bg-forest-700 disabled:opacity-45 text-ivory-50 inline-flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* PANEL 2: "What I Understood" with Live Editable Facts */}
            <div className="lg:col-span-3 rounded-card border border-ink-900/15 bg-white p-5 shadow-sm space-y-4">
              <div className="border-b border-ink-900/10 pb-3 space-y-1">
                <Label accent>{t('navigator.panels.understoodEyebrow')}</Label>
                <Heading size="sm">{t('navigator.panels.understoodTitle')}</Heading>
                <Body size="sm">{t('navigator.panels.understoodSubtitle')}</Body>
              </div>

              {session.lastUnderstood && (
                <div className="rounded-[10px] bg-ivory-50 border border-ink-900/10 p-3 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-forest-900">
                      {t('navigator.panels.lastHeard')}
                    </span>
                    <div className="flex gap-1.5">
                      {session.lastUnderstood.detectedCodeMixed && (
                        <Badge tone="ochre">{t('navigator.panels.codeMixedBadge')}</Badge>
                      )}
                      <Badge tone={session.lastUnderstood.lowConfidence ? 'ochre' : 'forest'}>
                        {Math.round(session.lastUnderstood.asrConfidence * 100)}%
                      </Badge>
                    </div>
                  </div>
                  <p className="text-ink-900/85 italic">
                    “{session.lastUnderstood.transcript}”
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Label>{t('navigator.panels.collectedFactsLabel')}</Label>
                {collectedList.length === 0 ? (
                  <p className="text-xs text-stone-500 py-3">
                    {t('navigator.panels.noFactsYet')}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {collectedList.map((rec) => {
                      const def = pack.factsToCollect.find((f) => f.id === rec.factId);
                      return (
                        <div
                          key={rec.factId}
                          className="rounded-[10px] border border-ink-900/12 bg-ivory-50 p-3 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-forest-900">
                              {def ? pickLocalized(def.label, lang) : rec.factId}
                            </span>
                            <Badge tone={rec.confidence === 'conflicting' ? 'ochre' : 'forest'}>
                              {rec.confidence}
                            </Badge>
                          </div>

                          <p className="text-ink-900 font-medium">
                            {formatFactValueForReadback(pack, rec.factId, rec.value, lang)}
                          </p>

                          {/* Inline correction control */}
                          {def && (
                            <div className="flex items-center gap-2 pt-1">
                              <select
                                aria-label={`Edit ${pickLocalized(def.label, lang)}`}
                                value={String(rec.value)}
                                onChange={(e) => {
                                  const rawVal = e.target.value;
                                  const typedVal =
                                    def.type === 'boolean' ? rawVal === 'true' : rawVal;
                                  correctFact(def.id, typedVal);
                                }}
                                className="flex-1 min-h-[44px] px-2.5 rounded-[8px] border border-ink-900/20 bg-white text-xs text-ink-900"
                              >
                                {def.type === 'enum' &&
                                  def.options?.map((o) => (
                                    <option key={o.value} value={o.value}>
                                      {pickLocalized(o.label, lang)}
                                    </option>
                                  ))}
                                {def.type === 'boolean' && (
                                  <>
                                    <option value="true">{t('navigator.commonYes')}</option>
                                    <option value="false">{t('navigator.commonNo')}</option>
                                  </>
                                )}
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* PANEL 3: Pathway Guidance + Checklist Building Up + Supporting Sources */}
            <div className="lg:col-span-4 rounded-card border border-ink-900/15 bg-white p-5 shadow-sm space-y-5">
              <div className="border-b border-ink-900/10 pb-3 space-y-1">
                <Label accent>{t('navigator.panels.readinessEyebrow')}</Label>
                <Heading size="sm">{t('navigator.panels.readinessTitle')}</Heading>
              </div>

              {/* Identified Pathway Box */}
              <div className="rounded-[12px] border border-forest-900/20 bg-sage-300/20 p-4 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-forest-700">
                  {t('navigator.panels.pathwayLabel')}
                </p>
                <p className="font-display text-lg text-forest-900">
                  {assessment.matchedPathway
                    ? pickLocalized(assessment.matchedPathway.name, lang)
                    : t('navigator.panels.pathwayPending')}
                </p>
                <p className="text-xs text-ink-900/85 leading-relaxed">
                  {pickLocalized(assessment.cautiousStatusText, lang)}
                </p>
                {assessment.matchedPathway && (
                  <p className="text-xs font-medium text-forest-900 pt-1">
                    {t('navigator.panels.nextStepPrefix')}{' '}
                    {pickLocalized(assessment.matchedPathway.recommendedNextAction, lang)}
                  </p>
                )}
              </div>

              {/* Unresolved Conflicts / Ambiguities */}
              {assessment.unresolvedItems.length > 0 && (
                <div className="rounded-[10px] border border-ochre-500 bg-amber-50 p-3 space-y-1.5 text-xs">
                  <p className="font-semibold text-ochre-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{t('navigator.panels.unresolvedTitle')}</span>
                  </p>
                  {assessment.unresolvedItems.map((item) => (
                    <p key={item.code} className="text-ink-900">
                      • {pickLocalized(item.message, lang)}
                    </p>
                  ))}
                </div>
              )}

              {/* Building Checklist (Have / Missing / Conditional) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>{t('navigator.panels.checklistLabel')}</Label>
                  <span className="text-[11px] text-stone-600 tabular-nums">
                    {haveDocs.length}/{assessment.checklist.length} {t('navigator.panels.readyCount')}
                  </span>
                </div>

                {assessment.checklist.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    {t('navigator.panels.checklistEmpty')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {[...haveDocs, ...conditionalDocs, ...missingDocs].map((doc) => {
                      const isHave = doc.status === 'have';
                      const isCond = doc.status === 'conditional';
                      return (
                        <div
                          key={doc.id}
                          className="rounded-[10px] border border-ink-900/12 bg-ivory-50 p-3 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-medium text-ink-900 leading-snug">
                              {pickLocalized(doc.name, lang)}
                            </span>
                            <Badge
                              tone={isHave ? 'forest' : isCond ? 'ochre' : 'neutral'}
                            >
                              {t(`navigator.docStatus.${doc.status}`)}
                            </Badge>
                          </div>

                          {doc.conditionalNote && (
                            <p className="text-[11px] text-ochre-700 leading-snug">
                              {pickLocalized(doc.conditionalNote, lang)}
                            </p>
                          )}

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setDocPossession(doc.id, 'have')}
                              className={cn(
                                'min-h-[44px] flex-1 px-2.5 rounded-pill border text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer',
                                isHave
                                  ? 'bg-forest-900 border-forest-900 text-ivory-50'
                                  : 'bg-white border-ink-900/15 text-ink-900'
                              )}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{t('navigator.docButtons.have')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDocPossession(doc.id, 'missing')}
                              className={cn(
                                'min-h-[44px] flex-1 px-2.5 rounded-pill border text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer',
                                doc.status === 'missing'
                                  ? 'bg-stone-800 border-stone-800 text-ivory-50'
                                  : 'bg-white border-ink-900/15 text-ink-900'
                              )}
                            >
                              <span>{t('navigator.docButtons.missing')}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Approved Source Citations */}
              <div className="space-y-2.5 pt-2 border-t border-ink-900/10">
                <Label>{t('navigator.panels.sourcesLabel')}</Label>
                {assessment.supportingRequirements.map((req) => (
                  <SourceCard key={req.id} requirement={req} language={lang} />
                ))}
              </div>

              {/* Prominent Case File Export */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full min-h-[48px] px-4 rounded-pill bg-forest-900 hover:bg-forest-700 text-ivory-50 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-ochre-400" />
                  <span>{t('navigator.downloadCasePdf')}</span>
                </button>
                <p className="text-[11px] text-center text-stone-500">
                  {t('navigator.mockWatermarkNote')}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

export default NavigatorPage;
