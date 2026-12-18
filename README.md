# FasalKart — Citizen Service Navigator (EY Techathon 7.0, PS-1)

Voice-first Citizen Service Navigator built on the `techathon-navigator` branch for **EY Techathon 7.0 — Problem Statement 1 ("AI for every citizen")**, using Kisan Mitra and an isolated, swappable information pack (`src/pack/servicePack.json`). The full e-commerce, mandi price forecast, and crop calendar prototype stays untouched on `main`.

> **SAMPLE INFORMATION PACK NOTICE**: Until the organiser-approved journey and official pack are added, `src/pack/servicePack.json` is clearly labelled **`SAMPLE, NOT OFFICIAL`** with placeholder contacts. Replacing that single JSON file updates the journey, rules, requirements, citations, documents, escalation contacts, and UI prompts without code changes.

---

## Architecture

- **`src/pack/servicePack.json` & `src/pack/validator.ts`**: Swappable single-source citizen service pack (journey metadata, deterministic applicability rules, facts in `EN/HI/MR/GU`, cited requirements with exact passages, conditional document rules, escalation triggers, and referral contacts) with runtime schema validation and pack prompt-injection scanning.
- **`src/navigator/deterministicEngine.ts`**: Pure deterministic engine computing candidate/matched pathways, next required question (one at a time, skipping known facts), `have`/`missing`/`conditional` checklists, and unresolved conflicts — framed as guidance requiring office confirmation, never an official eligibility decision.
- **`src/navigator/speechProvider.ts` & `src/navigator/nluExtractor.ts` + `api/navigator.js`**: Pluggable `SpeechProvider` (`WebSpeechProvider` default for `en-IN`, `hi-IN`, `mr-IN`, `gu-IN`), mid-conversation language switching, code-mixed speech extraction, low-confidence repeat gating (`< 0.55`), and server-side `LLM_API_KEY` proxy with deterministic fallback.
- **`src/navigator/grounding.ts` & `src/navigator/caseFileGenerator.ts`**: PII Aadhaar/account scrubbing, strict approved-source citation enforcement (`SourceCard`), read-back fact confirmation (`ReadBackConfirmCard`), and downloadable Case File PDF + JSON watermarked **`MOCK - NOT SUBMITTED`** in user language + English.
- **`src/pages/AuditTrail.tsx` (`/audit`) & `evaluation/`**: Turn-by-turn audit trail JSON exporter and 29-case benchmark harness (`npm run evaluate`) comparing Navigator vs simulated ungrounded baseline in `evaluation/report.md`.

---

## Commands

```bash
npm install
npm run dev          # Local development UI (Vite)
npm run check:i18n   # Verify 0 missing keys across EN, HI, MR, GU
npm run evaluate     # Run 29-case evaluation harness & write evaluation/report.md
npm run typecheck    # Strict TypeScript check
npm run build        # Typecheck + production bundle
```

*(Windows PowerShell: use `npm.cmd` and `npx.cmd` if script execution policy blocks `npm`.)*

---

## Deploying `techathon-navigator` as a Vercel Preview

1. Add `LLM_API_KEY` (Gemini or OpenAI) in **Vercel Dashboard → Project Settings → Environment Variables** (along with optional `LLM_PROVIDER` and `LLM_MODEL`) so `/api/navigator` works server-side.
2. Push this branch (`git push -u origin techathon-navigator`) — Vercel builds an isolated **Branch Preview URL** automatically without overwriting Production (`main`), or deploy manually via `npx vercel --prod=false`.
