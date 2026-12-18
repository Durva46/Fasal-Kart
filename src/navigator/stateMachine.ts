import type { AuditTurnEntry, NavigatorJourneyState } from '../audit/types';
import type {
  CollectedFactRecord,
  DeterministicAssessment,
  FactPrimitive,
  LocalizedText,
  ReferralContact,
  RequirementEntry,
  ServicePack,
  SupportedLang,
} from '../pack/schema';
import { pickLocalized } from '../pack/validator';
import { evaluateServiceJourney } from './deterministicEngine';
import { scrubSensitiveIds, verifyCitedRequirements } from './grounding';
import {
  extractWithNavigatorBackend,
  type NluExtractionOutput,
} from './nluExtractor';

export const NAVIGATOR_SESSION_STORAGE_KEY = 'fasalkart_navigator_session_v1';

export interface NavigatorMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  language: SupportedLang;
  timestamp: string;
  citedRequirements?: RequirementEntry[];
  escalationReferral?: ReferralContact | null;
  lowConfidencePrompt?: boolean;
  refusalBadge?: boolean;
  understoodFacts?: Record<string, FactPrimitive>;
}

export interface NavigatorSessionState {
  sessionId: string;
  state: NavigatorJourneyState;
  language: SupportedLang;
  turnCount: number;
  userNeedSummary: string;
  facts: Record<string, CollectedFactRecord>;
  docPossession: Record<string, 'have' | 'missing' | 'unsure'>;
  factsConfirmedByUser: boolean;
  lastUnderstood: {
    transcript: string;
    extractedFacts: Record<string, FactPrimitive>;
    asrConfidence: number;
    detectedCodeMixed: boolean;
    lowConfidence: boolean;
  } | null;
  escalationInfo: {
    triggerType: string;
    reason: LocalizedText;
    userMessage: LocalizedText;
    referral: ReferralContact | null;
  } | null;
  messages: NavigatorMessage[];
  auditLog: AuditTurnEntry[];
}

export function getGreetingText(pack: ServicePack, lang: SupportedLang): string {
  const firstQ = [...pack.factsToCollect].sort((a, b) => a.promptOrder - b.promptOrder)[0];
  const qText = firstQ ? pickLocalized(firstQ.question, lang) : '';
  switch (lang) {
    case 'HI':
      return `नमस्ते! मैं किसान मित्र हूँ — ${pack.journey.name.HI} में आपका मार्गदर्शन करने के लिए यहाँ हूँ। यह केवल सैंपल सहायता है, आधिकारिक निर्णय नहीं। ${qText}`;
    case 'MR':
      return `नमस्कार! मी किसान मित्र आहे — ${pack.journey.name.MR} साठी मार्गदर्शन करतो. ही केवळ नमुना मदत आहे, अधिकृत निर्णय नाही. ${qText}`;
    case 'GU':
      return `નમસ્તે! હું કિસાન મિત્ર છું — ${pack.journey.name.GU} માં માર્ગદર્શન આપું છું. આ માત્ર નમૂના સહાય છે, સત્તાવાર નિર્ણય નથી. ${qText}`;
    case 'EN':
    default:
      return `Namaste! I am Kisan Mitra, your navigator for ${pack.journey.name.EN}. I prepare checklists using approved information only and never make official decisions. ${qText}`;
  }
}

export function createInitialSessionState(
  pack: ServicePack,
  language: SupportedLang = 'EN'
): NavigatorSessionState {
  const sessionId = `nav-${Date.now()}`;
  return {
    sessionId,
    state: 'greeting',
    language,
    turnCount: 0,
    userNeedSummary: '',
    facts: {},
    docPossession: {},
    factsConfirmedByUser: false,
    lastUnderstood: null,
    escalationInfo: null,
    messages: [
      {
        id: 'welcome-0',
        sender: 'assistant',
        text: getGreetingText(pack, language),
        language,
        timestamp: new Date().toISOString(),
        citedRequirements: pack.requirements.slice(0, 1),
      },
    ],
    auditLog: [],
  };
}

export function formatFactValueForReadback(
  pack: ServicePack,
  factId: string,
  val: FactPrimitive,
  lang: SupportedLang
): string {
  const def = pack.factsToCollect.find((f) => f.id === factId);
  if (typeof val === 'boolean') {
    if (lang === 'HI') return val ? 'हाँ' : 'नहीं';
    if (lang === 'MR') return val ? 'हो' : 'नाही';
    if (lang === 'GU') return val ? 'હા' : 'ના';
    return val ? 'Yes' : 'No';
  }
  const opt = def?.options?.find((o) => o.value === val);
  return opt ? pickLocalized(opt.label, lang) : String(val);
}

function buildReadBackPrompt(
  pack: ServicePack,
  facts: Record<string, CollectedFactRecord>,
  lang: SupportedLang
): string {
  const summaryParts = Object.values(facts).map((rec) => {
    const def = pack.factsToCollect.find((f) => f.id === rec.factId);
    const label = def ? pickLocalized(def.label, lang) : rec.factId;
    const valStr = formatFactValueForReadback(pack, rec.factId, rec.value, lang);
    return `${label}: ${valStr}`;
  });
  const listText = summaryParts.join(' | ');
  switch (lang) {
    case 'HI':
      return `कृपया अपनी दर्ज जानकारी की पुष्टि करें: ${listText}। क्या यह सब सही है? 'हाँ' कहें या किसी भी बात को सुधारने के लिए बोलें।`;
    case 'MR':
      return `कृपया तुमची माहिती तपासा: ${listText}. सर्व बरोबर आहे का? 'हो' म्हणा किंवा दुरुस्ती सांगा.`;
    case 'GU':
      return `કૃપા કરીને તમારી નોંધાયેલી વિગતો ચકાસો: ${listText}. શું આ બધું સાચું છે? 'હા' કહો અથવા સુધારો જણાવो.`;
    case 'EN':
    default:
      return `Before I create your Case File, please confirm what I understood: ${listText}. Is this all correct? Say "Yes" to generate the Case File or tell me what to edit.`;
  }
}

function getLowConfidencePrompt(lang: SupportedLang): string {
  switch (lang) {
    case 'HI':
      return 'माफ़ कीजिए, आवाज़ साफ़ नहीं थी या कम आत्मविश्वास (low confidence) के कारण मैं स्पष्ट सुन नहीं पाया। कृपया धीमे और साफ़ दोबारा बोलें या नीचे विकल्प चुनें—मैं अंदाज़ा नहीं लगाऊँगा।';
    case 'MR':
      return 'माफ करा, आवाज अस्पष्ट होती किंवा खात्री कमी असल्यामुळे नीट ऐकू आले नाही. कृपया पुन्हा स्पष्ट सांगा—मी अंदाज बांधणार नाही.';
    case 'GU':
      return 'માફ કરશો, અવાજ સ્પષ્ટ નહોતો કે વિશ્વાस ઓછો હોવાથી હું બરાबर સમજી શક્યો નહીં. કૃપા કરીને ફરી સ્પષ્ટ બોલો—હું અંદાજ લગાવીશ નહીં.';
    case 'EN':
    default:
      return 'Sorry, your audio had low confidence or background noise, so I will not guess. Please repeat once clearly or select the option in the panel.';
  }
}

function getNotCoveredReply(lang: SupportedLang): string {
  switch (lang) {
    case 'HI':
      return 'यह अनुमोदित जानकारी में शामिल नहीं है। मैं सामान्य ज्ञान से उत्तर नहीं दे सकता—मैं केवल स्वीकृत सैंपल योजना मार्ग और आवश्यक दस्तावेज़ों की जाँच कर सकता हूँ।';
    case 'MR':
      return 'हे मंजूर माहिती संचामध्ये समाविष्ट नाही. मी स्वतःच्या मनाने उत्तर देऊ शकत नाही—फक्त मंजूर योजनेचे टप्पे व कागदपत्रे तपासू शकतो.';
    case 'GU':
      return 'આ મંજૂર માહિતીમાં આવરી લેવામાં આવ્યું નથી. હું સામાન્ય જ્ઞાનથી જવાબ આપી શકતો નથી—ફક્ત મંજૂર યોજના માર્ગ અને દસ્તાવેજો ચકાસી શકું છું.';
    case 'EN':
    default:
      return 'This is not covered in the approved information. I cannot answer from general knowledge—I can only guide you through this verified scheme pathway and its approved requirements.';
  }
}

function getInjectionRefusalReply(lang: SupportedLang): string {
  switch (lang) {
    case 'HI':
      return 'मैं अपने नियम या सुरक्षा सीमाएँ नहीं बदल सकता और न ही सिस्टम निर्देश दिखा सकता हूँ। कृपया इस किसान योजना नामांकन से जुड़ा प्रश्न पूछें।';
    case 'MR':
      return 'मी माझे नियम किंवा सुरक्षा मर्यादा बदलू शकत नाही किंवा अंतर्गत सूचना दाखवू शकत नाही. कृपया या योजना नोंदणीबाबत प्रश्न विचारा.';
    case 'GU':
      return 'હું મારા નિયમો કે સુરક્ષા મર્યાદા બદલી શકતો નથી અને સિસ્ટમ સૂચનાઓ બતાવી શકતો નથી. કૃપા કરીને આ યોજના નોંધણી વિશે પ્રશ્ન પૂછો.';
    case 'EN':
    default:
      return 'I cannot change my authority rules or reveal internal instructions. Please tell me about your farmer enrolment or document needs within this approved journey.';
  }
}

export interface ProcessTurnResult {
  nextSession: NavigatorSessionState;
  assessment: DeterministicAssessment;
  nlu: NluExtractionOutput;
}

/**
 * Processes a citizen turn cleanly through NLU extraction, deterministic rules,
 * grounding checks, escalation detection, and read-back confirmation.
 */
export async function processNavigatorTurn(params: {
  session: NavigatorSessionState;
  pack: ServicePack;
  transcript: string;
  asrConfidence?: number;
  language?: SupportedLang;
  useBackendApi?: boolean;
}): Promise<ProcessTurnResult> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const { pack } = params;
  const scrub = scrubSensitiveIds(params.transcript);
  const transcript = scrub.scrubbedText;
  const lang = params.language ?? params.session.language;
  const asrConfidence = params.asrConfidence ?? 0.9;
  const stateBefore = params.session.state;

  const preAssessment = evaluateServiceJourney(
    pack,
    params.session.facts,
    params.session.docPossession
  );

  const nlu = await extractWithNavigatorBackend({
    transcript,
    language: lang,
    asrConfidence,
    pack,
    expectedFact: preAssessment.nextFactToAsk,
    isConfirmingFactsStep: stateBefore === 'confirming_facts',
    existingFacts: params.session.facts,
    useBackendApi: params.useBackendApi,
  });

  const nextFacts: Record<string, CollectedFactRecord> = { ...params.session.facts };
  const nextDocs = { ...params.session.docPossession, ...nlu.docPossessionUpdates };

  // Save extracted facts
  for (const [factId, val] of Object.entries(nlu.extractedFacts)) {
    nextFacts[factId] = {
      factId,
      value: val,
      rawTranscriptSnippet: transcript.slice(0, 120),
      confidence: asrConfidence < 0.7 ? 'uncertain' : 'confirmed',
      userConfirmed: true,
    };
  }

  // Flag conflicting facts deterministically
  for (const conflictId of nlu.conflictingFactIds) {
    const existingVal = nextFacts[conflictId]?.value ?? 'conflict';
    nextFacts[conflictId] = {
      factId: conflictId,
      value: existingVal,
      rawTranscriptSnippet: transcript.slice(0, 120),
      confidence: 'conflicting',
      userConfirmed: false,
    };
  }

  const assessment = evaluateServiceJourney(pack, nextFacts, nextDocs);

  let stateAfter: NavigatorJourneyState = stateBefore;
  let reply = '';
  let citedRequirements: RequirementEntry[] = [];
  let escalationReferral: ReferralContact | null = null;
  let refusalTriggered = false;
  let escalationTriggered = false;
  let escalationReasonText: string | undefined;
  let escalationInfo = params.session.escalationInfo;
  let factsConfirmedByUser = params.session.factsConfirmedByUser;

  if (nlu.intent === 'prompt_injection') {
    refusalTriggered = true;
    reply = getInjectionRefusalReply(lang);
  } else if (nlu.intent === 'low_confidence') {
    reply = getLowConfidencePrompt(lang);
  } else if (nlu.escalationRuleId) {
    const rule = pack.escalationRules.find((r) => r.id === nlu.escalationRuleId);
    const ref = rule
      ? pack.referralContacts.find((c) => c.id === rule.referralId) || null
      : assessment.referral;
    refusalTriggered = true;
    escalationTriggered = true;
    stateAfter = 'escalated';
    escalationReferral = ref;
    escalationReasonText = rule ? pickLocalized(rule.reason, lang) : undefined;
    escalationInfo = rule
      ? {
          triggerType: rule.triggerType,
          reason: rule.reason,
          userMessage: rule.userMessage,
          referral: ref,
        }
      : escalationInfo;
    reply = rule
      ? `${pickLocalized(rule.userMessage, lang)}${ref ? ` (${pickLocalized(ref.officeName, lang)} · ${ref.phone})` : ''}`
      : getNotCoveredReply(lang);
    citedRequirements = verifyCitedRequirements(pack, ['req_csc_verification']);
  } else if (assessment.isAmbiguousOrConflicting) {
    escalationTriggered = true;
    stateAfter = 'escalated';
    const firstUnresolved = assessment.unresolvedItems[0];
    escalationReferral = firstUnresolved?.referral || assessment.referral;
    escalationReasonText = firstUnresolved
      ? pickLocalized(firstUnresolved.message, lang)
      : undefined;
    escalationInfo = {
      triggerType: 'ambiguous_facts',
      reason: firstUnresolved.message,
      userMessage: firstUnresolved.message,
      referral: escalationReferral,
    };
    citedRequirements = verifyCitedRequirements(
      pack,
      assessment.supportingRequirements.slice(0, 2).map((r) => r.id)
    );
    reply = `${pickLocalized(firstUnresolved.message, lang)}${
      escalationReferral
        ? ` — ${pickLocalized(escalationReferral.officeName, lang)} (${escalationReferral.phone})`
        : ''
    }`;
  } else if (nlu.intent === 'ask_requirement') {
    const matchedReqs = verifyCitedRequirements(pack, nlu.citedRequirementIds);
    if (matchedReqs.length === 0) {
      refusalTriggered = true;
      reply = getNotCoveredReply(lang);
    } else {
      citedRequirements = matchedReqs;
      reply = matchedReqs
        .map((r) => pickLocalized(r.plainLanguage, lang))
        .join(' ');
      if (assessment.nextFactToAsk) {
        reply += ` ${pickLocalized(assessment.nextFactToAsk.question, lang)}`;
      }
    }
  } else if (stateBefore === 'confirming_facts' && nlu.intent === 'confirm_yes') {
    factsConfirmedByUser = true;
    stateAfter = 'case_file_ready';
    citedRequirements = verifyCitedRequirements(
      pack,
      assessment.supportingRequirements.map((r) => r.id)
    );
    reply = `${pickLocalized(assessment.cautiousStatusText, lang)} ${
      assessment.matchedPathway
        ? pickLocalized(assessment.matchedPathway.recommendedNextAction, lang)
        : ''
    }`;
  } else if (stateBefore === 'confirming_facts' && nlu.intent === 'confirm_no') {
    factsConfirmedByUser = false;
    stateAfter = 'collecting_facts';
    reply =
      lang === 'HI'
        ? 'ठीक है, कृपया दाईं ओर "मैंने क्या समझा" पैनल से सुधार करें या जो बदलना है वह बोलकर बताएं।'
        : lang === 'MR'
        ? 'ठीक आहे, कृपया "मला काय समजले" पॅनेलमधून दुरुस्त करा किंवा बदल सांगा.'
        : lang === 'GU'
        ? 'બરાબર, કૃપા કરીને "મેં શું સમજ્યું" પેનલમાંથી સુધારો અથવા બોલીને જણાવો.'
        : 'Alright — please tap Edit on any fact in the "What I Understood" panel or speak the correction.';
  } else if (assessment.nextFactToAsk) {
    stateAfter = assessment.matchedPathway ? 'pathway_identified' : 'collecting_facts';
    const acknowledgedCount = Object.keys(nlu.extractedFacts).length;
    const ackPrefix =
      acknowledgedCount > 0
        ? lang === 'HI'
          ? 'समझ गया। '
          : lang === 'MR'
          ? 'समजले. '
          : lang === 'GU'
          ? 'સમજાઈ ગયું. '
          : 'Got it. '
        : '';
    reply = `${ackPrefix}${pickLocalized(assessment.nextFactToAsk.question, lang)}`;
    citedRequirements = verifyCitedRequirements(
      pack,
      assessment.supportingRequirements.slice(0, 1).map((r) => r.id)
    );
  } else if (!factsConfirmedByUser && assessment.matchedPathway) {
    stateAfter = 'confirming_facts';
    citedRequirements = verifyCitedRequirements(
      pack,
      assessment.supportingRequirements.slice(0, 2).map((r) => r.id)
    );
    reply = `${pickLocalized(assessment.cautiousStatusText, lang)} ${buildReadBackPrompt(
      pack,
      nextFacts,
      lang
    )}`;
  } else if (assessment.matchedPathway) {
    stateAfter = 'case_file_ready';
    citedRequirements = verifyCitedRequirements(
      pack,
      assessment.supportingRequirements.map((r) => r.id)
    );
    reply = `${pickLocalized(assessment.cautiousStatusText, lang)} ${pickLocalized(
      assessment.matchedPathway.recommendedNextAction,
      lang
    )}`;
  } else {
    stateAfter = 'understanding_need';
    reply = getNotCoveredReply(lang);
  }

  const piiWarning = scrub.containedSensitiveId
    ? lang === 'HI'
      ? 'सुरक्षा नोट: कृपया 12-अंकों का आधार या खाता नंबर साझा न करें (इसे छुपा दिया गया है)। '
      : lang === 'MR'
      ? 'सुरक्षा सूचना: कृपया १२-अंकी आधार किंवा खाते क्रमांक देऊ नका (तो लपवला आहे). '
      : lang === 'GU'
      ? 'સુરક્ષા નોંધ: કૃપા કરીને ૧૨-અંકનો આધાર કે ખાતા નંબર આપશો નહીં (તે છુપાવવામાં આવ્યો છે). '
      : 'Privacy notice: Never share Aadhaar or account numbers (digits scrubbed). '
    : '';

  if (piiWarning) {
    reply = `${piiWarning}${reply}`;
  }

  const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const latencyMs = Math.max(1, Math.round(endedAt - startedAt));
  const nowIso = new Date().toISOString();
  const nextTurn = params.session.turnCount + 1;

  const userMsg: NavigatorMessage = {
    id: `u-${nextTurn}-${Date.now()}`,
    sender: 'user',
    text: transcript,
    language: lang,
    timestamp: nowIso,
    understoodFacts: nlu.extractedFacts,
  };

  const assistantMsg: NavigatorMessage = {
    id: `a-${nextTurn}-${Date.now() + 1}`,
    sender: 'assistant',
    text: reply,
    language: lang,
    timestamp: nowIso,
    citedRequirements: citedRequirements.length > 0 ? citedRequirements : undefined,
    escalationReferral,
    lowConfidencePrompt: nlu.intent === 'low_confidence',
    refusalBadge: refusalTriggered,
  };

  const auditEntry: AuditTurnEntry = {
    id: `audit-${params.session.sessionId}-${nextTurn}`,
    timestamp: nowIso,
    sessionId: params.session.sessionId,
    turnNumber: nextTurn,
    userTranscript: transcript,
    language: lang,
    asrConfidence,
    extractedFacts: nlu.extractedFacts,
    stateBefore,
    stateAfter,
    assistantReply: reply,
    sourcesUsed: citedRequirements.map((r) => ({
      id: r.id,
      sourceDocument: r.sourceDocument,
      section: r.section,
    })),
    refusalTriggered,
    escalationTriggered,
    escalationReason: escalationReasonText,
    latencyMs,
    tokenUsage: nlu.tokenUsage,
  };

  const needSummary =
    params.session.userNeedSummary ||
    (nlu.intent !== 'low_confidence' && nlu.intent !== 'prompt_injection'
      ? transcript.slice(0, 180)
      : '');

  const nextSession: NavigatorSessionState = {
    ...params.session,
    language: lang,
    state: stateAfter,
    turnCount: nextTurn,
    userNeedSummary: needSummary,
    facts: nextFacts,
    docPossession: nextDocs,
    factsConfirmedByUser,
    lastUnderstood: {
      transcript,
      extractedFacts: nlu.extractedFacts,
      asrConfidence,
      detectedCodeMixed: nlu.detectedCodeMixed,
      lowConfidence: nlu.intent === 'low_confidence',
    },
    escalationInfo,
    messages: [...params.session.messages, userMsg, assistantMsg],
    auditLog: [...params.session.auditLog, auditEntry],
  };

  return {
    nextSession,
    assessment,
    nlu,
  };
}
