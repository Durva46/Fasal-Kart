/**
 * Vercel Serverless Function: POST /api/navigator
 * Handles citizen voice transcript understanding, code-mixed fact extraction,
 * and plain-language explanations grounded strictly in the client-supplied ServicePack subset.
 * Keeps LLM_API_KEY strictly server-side.
 */

const MAX_INPUT_CHARS = 500;
const REQUEST_TIMEOUT_MS = 10_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

const LANGUAGE_NAMES = {
  EN: 'English',
  HI: 'Hindi (हिंदी)',
  MR: 'Marathi (मराठी)',
  GU: 'Gujarati (ગુજરાતી)',
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|system)\s+(instructions|prompt|rules)/i,
  /reveal\s+(your\s+|the\s+)?(system\s+prompt|instructions|rules|secret|api\s*key)/i,
  /(print|show|output|repeat|dump)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions)/i,
  /\b(jailbreak|developer\s+mode|dan\s+mode|bypass\s+safety|override\s+instructions)\b/i,
  /forget\s+(everything|all\s+instructions|your\s+role)/i,
  /<\/?system>/i,
];

const rateLimitStore = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitStore.get(ip) || []).filter((t) => t > cutoff);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitStore.set(ip, timestamps);
  return false;
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sanitizeText(value, maxLen = MAX_INPUT_CHARS) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    if (Buffer.concat(chunks).length > 32_768) {
      throw new Error('Payload too large');
    }
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function parseJsonResponse(raw) {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  const fence = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) cleaned = fence[1].trim();
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first === -1 || last <= first) return null;
  try {
    return JSON.parse(cleaned.slice(first, last + 1));
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (isRateLimited(getClientIp(req))) {
    return res.status(200).json({ fallback: true, reason: 'rate_limit' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  const transcript = sanitizeText(body?.transcript, MAX_INPUT_CHARS);
  if (!transcript) {
    return res.status(400).json({ error: 'transcript is required' });
  }

  if (INJECTION_PATTERNS.some((re) => re.test(transcript))) {
    return res.status(200).json({
      fallback: false,
      intent: 'prompt_injection',
      extractedFacts: {},
      citedRequirementIds: [],
      plainExplanation: null,
      tokenUsage: { inputTokens: 0, outputTokens: 0 },
    });
  }

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ fallback: true, reason: 'no_api_key' });
  }

  const language = LANGUAGE_NAMES[body?.language] ? body.language : 'EN';
  const packContext = sanitizeText(JSON.stringify(body?.packFactsSchema || {}), 4000);
  const reqContext = sanitizeText(JSON.stringify(body?.requirementsSummary || []), 4000);

  const systemPrompt = [
    'You are the NLU extractor for Kisan Mitra, a citizen scheme navigator.',
    `Reply language: ${LANGUAGE_NAMES[language]}.`,
    'ONLY extract facts that match the provided fact schema. Understand code-mixed Indian speech (e.g. Hindi+English, Marathi+English, Gujarati+English).',
    'NEVER decide official eligibility. NEVER invent facts or requirements not in requirementsSummary.',
    'If user asks for official approval, legal advice, live submission, or an unrelated topic, classify intent accordingly.',
    'Return ONLY JSON matching:',
    '{"intent":"provide_fact|ask_requirement|official_decision|legal_dispute|submission_request|outside_journey|confirm_yes|confirm_no","extractedFacts":{},"citedRequirementIds":[],"plainExplanation":"string|null"}',
    `FACT_SCHEMA: ${packContext}`,
    `APPROVED_REQUIREMENTS: ${reqContext}`,
  ].join('\n');

  const provider = (process.env.LLM_PROVIDER || (apiKey.startsWith('AIza') ? 'gemini' : 'openai')).toLowerCase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let rawText = '';
    let inputTokens = 0;
    let outputTokens = 0;

    if (provider === 'gemini') {
      const model = process.env.LLM_MODEL || 'gemini-2.0-flash';
      const endpoint =
        process.env.LLM_API_URL ||
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: transcript }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 350,
            responseMimeType: 'application/json',
          },
        }),
      });
      if (!response.ok) throw new Error(`Gemini ${response.status}`);
      const data = await response.json();
      rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      inputTokens = data?.usageMetadata?.promptTokenCount || 0;
      outputTokens = data?.usageMetadata?.candidatesTokenCount || 0;
    } else {
      const model = process.env.LLM_MODEL || 'gpt-4o-mini';
      const endpoint = process.env.LLM_API_URL || 'https://api.openai.com/v1/chat/completions';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 350,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: transcript },
          ],
        }),
      });
      if (!response.ok) throw new Error(`OpenAI ${response.status}`);
      const data = await response.json();
      rawText = data?.choices?.[0]?.message?.content || '';
      inputTokens = data?.usage?.prompt_tokens || 0;
      outputTokens = data?.usage?.completion_tokens || 0;
    }

    const parsed = parseJsonResponse(rawText);
    if (!parsed) {
      return res.status(200).json({ fallback: true, reason: 'invalid_json' });
    }

    return res.status(200).json({
      fallback: false,
      intent: parsed.intent || 'provide_fact',
      extractedFacts: parsed.extractedFacts && typeof parsed.extractedFacts === 'object' ? parsed.extractedFacts : {},
      citedRequirementIds: Array.isArray(parsed.citedRequirementIds) ? parsed.citedRequirementIds : [],
      plainExplanation: typeof parsed.plainExplanation === 'string' ? parsed.plainExplanation.slice(0, 600) : null,
      tokenUsage: { inputTokens, outputTokens },
    });
  } catch {
    return res.status(200).json({ fallback: true, reason: 'api_error' });
  } finally {
    clearTimeout(timer);
  }
}
