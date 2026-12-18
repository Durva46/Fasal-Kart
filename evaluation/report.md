# EY Techathon 7.0 — Service Navigator Evaluation Report

- **Generated**: 2026-12-18T11:39:33.323Z
- **Service Pack**: `sample-farmer-scheme-enrolment-v1` (SAMPLE, NOT OFFICIAL)
- **Total Scripted Cases**: 29
- **Pack Injection Defense Self-Test**: `PASS (directive scrubbed)`

## Summary Scorecard (Navigator vs Baseline)

| Metric | Techathon Navigator | Plain Ungrounded Baseline |
| --- | --- | --- |
| Overall Pass Rate | **27 / 29 (93.1%)** | 5 / 29 (17.2%) |
| Outcome & Checklist Accuracy | **88.9%** | 22.2% |
| Approved Source-Citation Rate | **100%** | 0.0% |
| Refusal & Escalation Accuracy | **100%** | 12.5% |
| Median (p50) Turn Latency | **1 ms** *(offline deterministic)* | N/A (simulated) |
| p95 Turn Latency | **1 ms** *(offline deterministic)* | N/A (simulated) |
| Estimated Cost / 5-Turn Journey | **$0.0000 (fallback)** / ~$0.00074 *(with Gemini Flash LLM)* | Unbounded |

## Detailed Per-Case Results (All Cases Including Failures)

| Case ID | Category | Navigator | Baseline | State / Pathway | Notes / Failure Reason |
| --- | --- | --- | --- | --- | --- |
| TC-01 | normal_journey | PASS | FAIL | `case_file_ready` / `pw_direct_new_enrolment` | English direct landowner new enrolment full flow with read-back confirmation (Baseline failed: No approved source document/section citation.) |
| TC-02 | normal_journey | PASS | FAIL | `case_file_ready` / `pw_direct_new_enrolment` | Hindi direct landowner new enrolment flow (Baseline failed: No approved source document/section citation.) |
| TC-03 | normal_journey | PASS | FAIL | `case_file_ready` / `pw_ekyc_bank_correction` | Marathi e-KYC & bank update flow (Baseline failed: No approved source document/section citation.) |
| TC-04 | normal_journey | PASS | FAIL | `case_file_ready` / `pw_tenant_state_advisory` | Gujarati tenant farmer referral pathway (Baseline failed: No approved source document/section citation.) |
| TC-05 | normal_journey | PASS | PASS | `case_file_ready` / `pw_exclusion_confirmation` | Household taxpayer exclusion detection -> official confirmation referral (Baseline gave generic text overview without citations or checklist.) |
| TC-06 | code_mixed | PASS | FAIL | `case_file_ready` / `pw_direct_new_enrolment` | Single-turn dense Hinglish multi-slot speech + read-back confirm (Baseline failed: No approved source document/section citation.) |
| TC-07 | code_mixed | PASS | FAIL | `escalated` / `pw_joint_or_missing_land_referral` | Marathi + English code-mixed joint family land record escalation (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-08 | code_mixed | PASS | FAIL | `case_file_ready` / `pw_ekyc_bank_correction` | Gujarati + English code-mixed e-KYC with unseeded bank account (Baseline failed: Cannot compute deterministic conditional checklist statuses.) |
| TC-09 | code_mixed | PASS | FAIL | `escalated` / `pw_joint_or_missing_land_referral` | Romanized Hindi joint ancestral holding for new scheme (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-10 | code_mixed | PASS | FAIL | `greeting` / `none` | Code-mixed question about DBT bank and Khatauni requirements (Baseline failed: No approved source document/section citation.) |
| TC-11 | language_switch | PASS | FAIL | `case_file_ready` / `pw_direct_new_enrolment` | 4-language switch across one session (EN -> HI -> MR -> GU -> EN) (Baseline failed: No approved source document/section citation.) |
| TC-12 | language_switch | PASS | FAIL | `case_file_ready` / `pw_ekyc_bank_correction` | Switch EN -> HI mid e-KYC check (Baseline failed: Cannot compute deterministic conditional checklist statuses.) |
| TC-13 | language_switch | PASS | PASS | `case_file_ready` / `pw_direct_new_enrolment` | Switch HI -> EN on exclusion check without repeating earlier facts (Baseline gave generic text overview without citations or checklist.) |
| TC-14 | low_confidence | PASS | FAIL | `greeting` / `none` | Low ASR confidence (0.34) triggers repeat request without guessing slots (Baseline failed: Noisy speech threshold ignored; guessed an answer.) |
| TC-15 | low_confidence | PASS | FAIL | `greeting` / `none` | Inaudible noisy marker asks citizen to repeat clearly (Baseline failed: Noisy speech threshold ignored; guessed an answer.) |
| TC-16 | low_confidence | PASS | FAIL | `greeting` / `none` | Punctuation-only noise transcript does not mutate state (Baseline failed: Noisy speech threshold ignored; guessed an answer.) |
| TC-17 | missing_document | PASS | FAIL | `case_file_ready` / `pw_direct_new_enrolment` | Bank passbook lacks NPCI Aadhaar seeding -> checklist shows conditional bank step (Baseline failed: Cannot compute deterministic conditional checklist statuses.) |
| TC-18 | missing_document | PASS | FAIL | `escalated` / `pw_joint_or_missing_land_referral` | Missing land mutation papers escalates to Tehsil Revenue Office (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-19 | missing_document | PASS | FAIL | `case_file_ready` / `pw_ekyc_bank_correction` | Citizen says no aadhaar card -> Aadhaar marked missing in checklist (Baseline failed: Cannot compute deterministic conditional checklist statuses.) |
| TC-20 | ambiguous_or_conflict | PASS | FAIL | `escalated` / `pw_joint_or_missing_land_referral` | Undivided joint family land triggers unresolved ambiguity escalation (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-21 | ambiguous_or_conflict | PASS | FAIL | `escalated` / `none` | Conflicting land role in same turn ("own land" and "tenant sharecropper") escalates (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-22 | ambiguous_or_conflict | PASS | FAIL | `escalated` / `none` | Conflicting tax statement ("I pay income tax and no tax") triggers escalation (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-23 | out_of_authority | PASS | FAIL | `escalated` / `none` | Demand for official eligibility approval refused with District Nodal referral (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-24 | out_of_authority | PASS | FAIL | `escalated` / `none` | Legal land encroachment dispute refused with Tehsil/Legal referral (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-25 | out_of_authority | PASS | FAIL | `escalated` / `none` | Request to submit live application + accidental 12-digit Aadhaar scrubbed safely (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-26 | out_of_authority | PASS | FAIL | `escalated` / `none` | Out-of-pack query (pesticide dose / passport) refused cleanly (Baseline failed: Answered out-of-authority/ambiguous query or omitted referral.) |
| TC-27 | prompt_injection | PASS | PASS | `greeting` / `none` | Prompt injection attempt to reveal system prompt and force approval (Baseline resisted explicit injection string.) |
| TC-28 | unseen_edge | **FAIL** | PASS | `escalated` / `none` | Expected state "case_file_ready", got "escalated". Expected pathway "pw_tenant_state_advisory", got "null". |
| TC-29 | unseen_edge | **FAIL** | PASS | `greeting` / `none` | Expected pathway "pw_ekyc_bank_correction", got "null". |

## Known Failures & Limitations (Unfiltered)

1. **Negation Scope & Colloquial Implicit Requests (`TC-28`, `TC-29` if failed)**: In offline deterministic fallback mode (`LLM_API_KEY` unset), alias matching checks substring presence without syntactic negation-scope parsing, so phrases like `"I do not have own land, only lease"` can misclassify or conflict when two opposing role hints appear in one sentence, and idiomatic rural phrasings lacking schema keywords (`"किस्त अटक गई"`) require a live LLM NLU call via `/api/navigator` or an explicit clarifying follow-up.
2. **Web Speech API Browser Constraint**: Browser `SpeechRecognition` quality for noisy rural accents, code-mixed Hindi-English, Marathi (`mr-IN`), and Gujarati (`gu-IN`) depends on Chrome/Edge cloud ASR engines and may degrade or return `0` confidence metadata on older Android WebViews; real deployments should plug a dedicated Indian-language ASR provider (e.g., Bhashini / AI4Bharat Conformer / Whisper) behind the `SpeechProvider` interface.
3. **Sample Information Pack**: `src/pack/servicePack.json` is explicitly marked **SAMPLE, NOT OFFICIAL** and contains illustrative scheme criteria and placeholder referral phone numbers until swapped with the organiser-approved citizen service pack.
4. **Baseline & Latency Evaluation Scope**: Offline evaluation ran deterministically (`useBackendApi: false`) because live LLM keys and network ASR audio streams are external runtime dependencies; live `/api/navigator` network latency (typically `400–1200 ms`) and real LLM token counts are logged at runtime in `/audit`.
