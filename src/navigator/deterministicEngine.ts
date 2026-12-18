import type {
  ChecklistDocumentItem,
  CollectedFactRecord,
  DeterministicAssessment,
  FactDefinition,
  FactPrimitive,
  LocalizedText,
  PathwayDefinition,
  ReferralContact,
  ServicePack,
} from '../pack/schema';
import { evaluateConditionList } from '../pack/validator';

function toFactValueMap(
  records: Record<string, CollectedFactRecord>
): Record<string, FactPrimitive | undefined> {
  const map: Record<string, FactPrimitive | undefined> = {};
  for (const [id, rec] of Object.entries(records)) {
    if (rec.confidence !== 'conflicting') {
      map[id] = rec.value;
    }
  }
  return map;
}

function getConflictingRecords(
  records: Record<string, CollectedFactRecord>
): CollectedFactRecord[] {
  return Object.values(records).filter((r) => r.confidence === 'conflicting');
}

function isFactRelevantNow(
  fact: FactDefinition,
  factMap: Record<string, FactPrimitive | undefined>
): boolean {
  if (!fact.askWhen || fact.askWhen.length === 0) return true;
  return evaluateConditionList(fact.askWhen, factMap);
}

/**
 * Pure deterministic assessment driven solely by ServicePack JSON rules and collected facts.
 * Never claims an official eligibility decision; frames outcomes as guidance subject to office confirmation.
 */
export function evaluateServiceJourney(
  pack: ServicePack,
  factRecords: Record<string, CollectedFactRecord>,
  docPossessionMap: Record<string, 'have' | 'missing' | 'unsure'> = {}
): DeterministicAssessment {
  const factMap = toFactValueMap(factRecords);
  const sortedFacts = [...pack.factsToCollect].sort(
    (a, b) => a.promptOrder - b.promptOrder
  );

  // Determine which required facts still need asking (never repeat known facts)
  const missingRequiredFactIds: string[] = [];
  let nextFactToAsk: FactDefinition | null = null;

  for (const fact of sortedFacts) {
    if (!fact.required) continue;
    if (!isFactRelevantNow(fact, factMap)) continue;
    if (factMap[fact.id] === undefined) {
      missingRequiredFactIds.push(fact.id);
      if (!nextFactToAsk) {
        nextFactToAsk = fact;
      }
    }
  }

  // Evaluate candidate & matched pathways deterministically
  const sortedPathways = [...pack.pathways].sort(
    (a, b) => b.priority - a.priority
  );

  const matchedPathways = sortedPathways.filter((pw) =>
    evaluateConditionList(pw.applicabilityRules, factMap)
  );

  const candidatePathways =
    matchedPathways.length > 0
      ? matchedPathways
      : sortedPathways.filter((pw) => {
          // A pathway remains a plausible candidate if no known fact explicitly contradicts any rule
          return pw.applicabilityRules.every((rule) => {
            const val = factMap[rule.factId];
            if (val === undefined) return true;
            return evaluateConditionList([rule], factMap);
          });
        });

  const matchedPathway: PathwayDefinition | null =
    matchedPathways.length > 0 ? matchedPathways[0] : null;

  const referralMap = new Map<string, ReferralContact>();
  for (const ref of pack.referralContacts) {
    referralMap.set(ref.id, ref);
  }

  const reqMap = new Map(pack.requirements.map((r) => [r.id, r]));

  // Detect ambiguity or conflicting facts ("unresolved")
  const unresolvedItems: DeterministicAssessment['unresolvedItems'] = [];
  const conflicting = getConflictingRecords(factRecords);

  if (conflicting.length > 0) {
    const defaultRef =
      (matchedPathway && referralMap.get(matchedPathway.referralId)) ||
      pack.referralContacts[0] ||
      null;
    for (const conflict of conflicting) {
      unresolvedItems.push({
        code: `CONFLICT_${conflict.factId}`,
        message: {
          EN: `Conflicting values were stated for "${conflict.factId}". This must be confirmed directly before creating a final recommendation.`,
          HI: `"${conflict.factId}" के बारे में परस्पर विरोधी जानकारी मिली है। इसे स्पष्ट किए बिना निष्कर्ष नहीं निकाला जा सकता।`,
          MR: `"${conflict.factId}" बाबत परस्परविरोधी माहिती मिळाली आहे. याची स्पष्ट खात्री करणे आवश्यक आहे.`,
          GU: `"${conflict.factId}" વિશે વિરોધાભાસી માહિતી મળી છે. અંતિમ માર્ગદર્શન પહેલાં તેની ખાતરી કરવી જરૂરી છે.`,
        },
        referral: defaultRef,
      });
    }
  }

  if (matchedPathway?.ambiguousWhen && evaluateConditionList(matchedPathway.ambiguousWhen, factMap)) {
    const pwRef = referralMap.get(matchedPathway.referralId) || null;
    unresolvedItems.push({
      code: `AMBIGUOUS_${matchedPathway.id}`,
      message: matchedPathway.ambiguityReason || {
        EN: 'Ambiguous land or rule condition detected; manual verification at the referred office is required.',
        HI: 'भूमि या नियम में अस्पष्ट स्थिति है; संदर्भित कार्यालय से मैनुअल सत्यापन आवश्यक है।',
        MR: 'जमीन किंवा नियमात संदिग्ध स्थिती आहे; संदर्भित कार्यालयातून तपासणी आवश्यक आहे.',
        GU: "જમીન કે નિયમમાં અસ્પષ્ટ સ્થિતિ છે; સંદર્ભિત કચેરીમાં ચકાસણી જરૂરી છે.",
      },
      referral: pwRef,
    });
  }

  if (matchedPathways.length > 1) {
    unresolvedItems.push({
      code: 'MULTIPLE_PATHWAYS_MATCHED',
      message: {
        EN: `More than one pathway matched your current facts (${matchedPathways.map((p) => p.name.EN).join(' / ')}). Confirm with the referral office.`,
        HI: `दी गई जानकारी एक से अधिक मार्गों से मेल खाती है। कृपया संदर्भ कार्यालय से इसकी पुष्टि करें।`,
        MR: `दिलेली माहिती एकापेक्षा जास्त मार्गांशी जुळते. कृपया संदर्भ कार्यालयाकडून खात्री करून घ्या.`,
        GU: `આપેલી માહિતી એક કરતાં વધુ માર્ગો સાથે મેળ ખાય છે. કૃપા કરીને સંદર્ભ કચેરીમાંથી ખાતરી કરો.`,
      },
      referral: referralMap.get(matchedPathways[0].referralId) || null,
    });
  }

  // Supporting pack requirements for matched pathway
  const activePathwayIds = matchedPathway
    ? [matchedPathway.id]
    : candidatePathways.map((p) => p.id);

  const supportingRequirements = pack.requirements.filter((req) =>
    req.linkedPathwayIds.some((id) => activePathwayIds.includes(id))
  );

  // Build deterministic checklist (have, missing, conditional)
  const checklist: ChecklistDocumentItem[] = [];
  if (matchedPathway) {
    for (const doc of pack.documents) {
      if (!doc.pathways.includes(matchedPathway.id)) continue;
      if (!evaluateConditionList(doc.requiredWhen, factMap)) continue;

      const isConditionalRuleTriggered =
        doc.conditionalWhen &&
        doc.conditionalWhen.length > 0 &&
        evaluateConditionList(doc.conditionalWhen, factMap);

      const userState = docPossessionMap[doc.id];
      let status: ChecklistDocumentItem['status'] = 'missing';

      if (isConditionalRuleTriggered) {
        status = 'conditional';
      } else if (userState === 'have') {
        status = 'have';
      } else if (userState === 'unsure') {
        status = 'conditional';
      } else {
        status = 'missing';
      }

      checklist.push({
        id: doc.id,
        name: doc.name,
        status,
        conditionalNote: isConditionalRuleTriggered ? doc.conditionalNote : undefined,
        sourceRequirement: reqMap.get(doc.linkedRequirementId),
      });
    }
  }

  const referral = matchedPathway
    ? referralMap.get(matchedPathway.referralId) || pack.referralContacts[0] || null
    : pack.referralContacts[0] || null;

  const cautiousStatusText: LocalizedText = matchedPathway
    ? {
        EN: `Based on the approved sample information, you appear to fit "${matchedPathway.name.EN}"; please confirm official eligibility with ${referral?.officeName.EN || 'the designated office'}.`,
        HI: `अनुमोदित नमूना जानकारी के आधार पर आपका मामला "${matchedPathway.name.HI}" से मेल खाता दिखता है; कृपया ${referral?.officeName.HI || 'संबंधित कार्यालय'} से आधिकारिक पुष्टि अवश्य करें।`,
        MR: `मंजूर नमुना माहितीनुसार तुमची स्थिती "${matchedPathway.name.MR}" या मार्गाशी जुळणारी दिसते; कृपया ${referral?.officeName.MR || 'संबंधित कार्यालयातून'} अधिकृत खात्री करून घ्या.`,
        GU: `મંજૂર નમૂના માહિતી મુજબ તમારી વિગત "${matchedPathway.name.GU}" સાથે મેળ ખાતી જણાય છે; કૃપા કરીને ${referral?.officeName.GU || 'સંબંધિત કચેરી'} પાસેથી સત્તાવાર ખાતરી કરાવી લો.`,
      }
    : {
        EN: `Need a few more facts from the approved sample guide before identifying your pathway.`,
        HI: `सही मार्ग पहचानने के लिए अनुमोदित नमूना गाइड के अनुसार कुछ और जानकारी आवश्यक है।`,
        MR: `योग्य मार्ग ओळखण्यासाठी मंजूर नमुना मार्गदर्शिकेनुसार आणखी काही माहिती आवश्यक आहे.`,
        GU: `સાચો માર્ગ ઓળખવા માટે મંજૂર નમૂના માર્ગદર્શિકા મુજબ થોડી વધુ વિગતો જરૂरी છે.`,
      };

  return {
    matchedPathway,
    candidatePathways,
    missingRequiredFactIds,
    nextFactToAsk,
    unresolvedItems,
    supportingRequirements,
    checklist,
    referral,
    cautiousStatusText,
    isAmbiguousOrConflicting: unresolvedItems.length > 0,
  };
}
