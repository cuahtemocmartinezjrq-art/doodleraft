/* Supabase Edge Function: DoodleRaft AI Session Copilot
 *
 * Keeps all AI provider API keys strictly server-side via Deno.env secrets.
 * Supports free-tier LLM providers:
 *   - Google Gemini API (`GEMINI_API_KEY`, optional `GEMINI_MODEL`)
 *   - Groq API (`GROQ_API_KEY`, optional `GROQ_MODEL`)
 *   - OpenRouter free models (`OPENROUTER_API_KEY`, optional `OPENROUTER_MODEL`)
 *
 * GET  /functions/v1/copilot  -> provider availability health check (no secrets returned)
 * POST /functions/v1/copilot  -> generates or conversationally modifies a draft PlanResult
 */

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

type ProviderName = 'gemini' | 'groq' | 'openrouter';

const ALLOWED_GOAL_IDS = [
  'ot-fine-motor',
  'ot-visual-motor',
  'ot-self-reg',
  'ot-dressing',
  'slp-articulation',
  'slp-expressive-language',
  'slp-receptive-language',
  'slp-social',
  'aba-manding',
  'aba-matching',
  'aba-schedules',
  'pt-gross-motor',
];

const ALLOWED_WORKSHEET_IDS = [
  'trace', 'scis', 'copy', 'maze', 'scan', 'lazy', 'letter', 'zones',
  'sched', 'pat', 'artic', 'sent', 'dirs', 'feel', 'mand', 'match',
  'tok', 'ft', 'data', 'cbn',
];

const ALLOWED_MODIFICATION_IDS = [
  'brief-attention', 'frustration', 'motor-fatigue', 'low-verbs',
  'sound-generalization', 'prompt-dependence', 'transition-difficulty',
  'visual-overload', 'bilingual-input',
];

const ALLOWED_GAME_KINDS = [
  'sorting', 'following-directions', 'sentence-builder', 'matching', 'sound-hunt', 'patterns',
];

const ALLOWED_CATEGORIES = ['animals', 'food', 'vehicles', 'nature', 'feelings'];
const ALLOWED_SOUNDS = ['s', 'r', 'l', 'k', 'f', 't', 'p', 'b', 'm', 'g'];

const UPSTREAM_TIMEOUT_MS = 22_000;

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = Deno.env.get('ALLOWED_ORIGIN') || '*';
  const allowOrigin = allowed === '*' ? '*' : (origin === allowed ? origin : allowed);
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };
}

function jsonResponse(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json',
    },
  });
}

function getConfiguredProviders(): ProviderName[] {
  const list: ProviderName[] = [];
  if (Deno.env.get('GEMINI_API_KEY')?.trim()) list.push('gemini');
  if (Deno.env.get('GROQ_API_KEY')?.trim()) list.push('groq');
  if (Deno.env.get('OPENROUTER_API_KEY')?.trim()) list.push('openrouter');
  return list;
}

function pickProvider(requested?: string): ProviderName | null {
  const configured = getConfiguredProviders();
  if (!configured.length) return null;
  const pref = (requested || Deno.env.get('AI_PROVIDER') || 'auto').toLowerCase();
  if (pref !== 'auto' && (configured as string[]).includes(pref)) {
    return pref as ProviderName;
  }
  return configured[0];
}

function buildSystemPrompt(language: 'en' | 'es', difficulty: 'easy' | 'standard' | 'challenge'): string {
  const langName = language === 'es' ? 'Spanish' : 'English';
  return `You are DoodleRaft's pediatric therapy session planning copilot (OT, SLP, PT, ABA).
You produce DRAFT session plans, playable game configurations, printable worksheet picks, and SOAP draft templates strictly for licensed clinician review.
Never diagnose, set clinical goals, prescribe treatment, or claim HIPAA compliance. Never invent real patient PHI.

Respond ONLY with a single valid JSON object (no markdown fences, no commentary) using this exact schema:
{
  "reply": "Short clinician-friendly summary (1-3 sentences) explaining the plan or exact edits made.",
  "patientSummary": "Concise line: age, duration, discipline(s), supplies",
  "goalCategoryIds": ["one or more from: ${ALLOWED_GOAL_IDS.join(', ')}"],
  "activities": [
    {
      "title": "Activity title in ${langName}",
      "titleEs": "Activity title in Spanish",
      "goalCategoryId": "one of the allowed goal IDs",
      "minutes": 8,
      "materials": ["material 1", "material 2"],
      "steps": ["step 1 in ${langName}", "step 2", "step 3", "step 4"],
      "stepsEs": ["paso 1 en español", "paso 2", "paso 3", "paso 4"],
      "modificationIds": ["1-2 from: ${ALLOWED_MODIFICATION_IDS.join(', ')}"]
    }
  ],
  "gameConfigs": [
    {
      "id": "unique short id e.g. game-1",
      "kind": "one of: ${ALLOWED_GAME_KINDS.join(', ')}",
      "title": "Short game title in English",
      "titleEs": "Short game title in Spanish",
      "goalCategoryId": "one of the allowed goal IDs",
      "rounds": ${difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 15 : 10},
      "difficulty": ${difficulty === 'easy' ? 1 : difficulty === 'challenge' ? 3 : 2},
      "payload": {
        "language": "${language}",
        "category": "one of: ${ALLOWED_CATEGORIES.join(', ')}",
        "sound": "optional, one of: ${ALLOWED_SOUNDS.join(', ')}",
        "discipline": "OT | SLP | PT | ABA"
      }
    }
  ],
  "worksheetIds": ["1-3 from: ${ALLOWED_WORKSHEET_IDS.join(', ')}"],
  "modifications": ["1-3 from: ${ALLOWED_MODIFICATION_IDS.join(', ')}"],
  "soapDraft": "DRAFT — requires clinician review.\\nS: ...\\nO: ...\\nA: [Clinician: ...]\\nP: [Clinician: ...]",
  "notes": ["1 short reminder note in ${langName}"]
}

Rules:
- Match the learner's stated age, duration, supplies, language (${langName}), difficulty (${difficulty}), and target skills (e.g., /s/ or /r/ blends -> slp-articulation + sound-hunt game + artic worksheet).
- When currentPlan is provided, APPLY the user's conversational modification instructions to currentPlan (e.g., adjust duration, difficulty, rounds, swap game kind or theme/sound, add/remove activities, switch language) while preserving unaffected parts of currentPlan.
- Keep activities realistic, safe, concrete, and playful. Total activity minutes should closely match requested session duration.
- Use ONLY whitelisted IDs from the lists above.`;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('Provider returned non-JSON output');
  }
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(systemPrompt: string, userPayload: string): Promise<{ raw: string; model: string }> {
  const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
  const model = Deno.env.get('GEMINI_MODEL')?.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey!)}`;
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPayload }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });
  if (!res.ok) {
    throw { status: res.status, detail: `Gemini HTTP ${res.status}` };
  }
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof raw !== 'string' || !raw.trim()) {
    throw { status: 502, detail: 'Gemini returned an empty response' };
  }
  return { raw, model };
}

async function callOpenAICompatible(
  provider: 'groq' | 'openrouter',
  systemPrompt: string,
  userPayload: string
): Promise<{ raw: string; model: string }> {
  const isGroq = provider === 'groq';
  const apiKey = Deno.env.get(isGroq ? 'GROQ_API_KEY' : 'OPENROUTER_API_KEY')?.trim();
  const model = Deno.env.get(isGroq ? 'GROQ_MODEL' : 'OPENROUTER_MODEL')?.trim()
    || (isGroq ? 'llama-3.3-70b-versatile' : 'meta-llama/llama-3.3-70b-instruct:free');
  const url = isGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://openrouter.ai/api/v1/chat/completions';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
  if (!isGroq) {
    headers['HTTP-Referer'] = 'https://doodleraft.local';
    headers['X-Title'] = 'DoodleRaft Session Copilot';
  }

  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPayload },
      ],
    }),
  });
  if (!res.ok) {
    throw { status: res.status, detail: `${provider} HTTP ${res.status}` };
  }
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content;
  if (typeof raw !== 'string' || !raw.trim()) {
    throw { status: 502, detail: `${provider} returned an empty response` };
  }
  return { raw, model };
}

function sanitizePlan(raw: unknown, language: 'en' | 'es', difficulty: 'easy' | 'standard' | 'challenge') {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid plan object');
  const obj = raw as Record<string, unknown>;
  const defaultRounds = difficulty === 'easy' ? 5 : difficulty === 'challenge' ? 15 : 10;
  const defaultDiff = difficulty === 'easy' ? 1 : difficulty === 'challenge' ? 3 : 2;

  const activities = Array.isArray(obj.activities)
    ? obj.activities.slice(0, 6).map((a) => {
        const rec = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
        const gid = typeof rec.goalCategoryId === 'string' && ALLOWED_GOAL_IDS.includes(rec.goalCategoryId)
          ? rec.goalCategoryId
          : 'ot-fine-motor';
        const steps = Array.isArray(rec.steps)
          ? rec.steps.filter((s): s is string => typeof s === 'string').slice(0, 6)
          : [];
        const stepsEs = Array.isArray(rec.stepsEs)
          ? rec.stepsEs.filter((s): s is string => typeof s === 'string').slice(0, 6)
          : steps;
        return {
          title: typeof rec.title === 'string' && rec.title.trim() ? rec.title.trim().slice(0, 120) : 'Therapy Activity',
          titleEs: typeof rec.titleEs === 'string' && rec.titleEs.trim() ? rec.titleEs.trim().slice(0, 120) : undefined,
          goalCategoryId: gid,
          minutes: Math.max(2, Math.min(45, Number(rec.minutes) || 8)),
          materials: Array.isArray(rec.materials)
            ? rec.materials.filter((m): m is string => typeof m === 'string').slice(0, 8)
            : [],
          steps: steps.length ? steps : ['Guide the learner through the activity at their own pace.'],
          stepsEs: stepsEs.length ? stepsEs : ['Guía al estudiante a su propio ritmo.'],
          modificationIds: Array.isArray(rec.modificationIds)
            ? rec.modificationIds.filter((m): m is string => typeof m === 'string' && ALLOWED_MODIFICATION_IDS.includes(m)).slice(0, 3)
            : [],
        };
      })
    : [];

  if (!activities.length) {
    throw new Error('Plan did not include any activities');
  }

  const gameConfigs = Array.isArray(obj.gameConfigs)
    ? obj.gameConfigs.slice(0, 4).map((g, idx) => {
        const rec = (g && typeof g === 'object' ? g : {}) as Record<string, unknown>;
        const kind = typeof rec.kind === 'string' && ALLOWED_GAME_KINDS.includes(rec.kind)
          ? rec.kind
          : 'matching';
        const gid = typeof rec.goalCategoryId === 'string' && ALLOWED_GOAL_IDS.includes(rec.goalCategoryId)
          ? rec.goalCategoryId
          : activities[0].goalCategoryId;
        const p = (rec.payload && typeof rec.payload === 'object' ? rec.payload : {}) as Record<string, unknown>;
        const category = typeof p.category === 'string' && ALLOWED_CATEGORIES.includes(p.category)
          ? p.category
          : 'animals';
        const sound = typeof p.sound === 'string' && ALLOWED_SOUNDS.includes(p.sound.toLowerCase())
          ? p.sound.toLowerCase()
          : undefined;
        const diffVal = Number(rec.difficulty);
        const safeDiff = diffVal === 1 || diffVal === 2 || diffVal === 3 ? diffVal : defaultDiff;
        return {
          id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim().slice(0, 40) : `game-${idx + 1}`,
          kind,
          title: typeof rec.title === 'string' && rec.title.trim() ? rec.title.trim().slice(0, 80) : 'Practice game',
          titleEs: typeof rec.titleEs === 'string' && rec.titleEs.trim() ? rec.titleEs.trim().slice(0, 80) : 'Juego de práctica',
          goalCategoryId: gid,
          rounds: Math.max(3, Math.min(20, Number(rec.rounds) || defaultRounds)),
          difficulty: safeDiff,
          payload: {
            language: p.language === 'es' || language === 'es' ? 'es' : 'en',
            category,
            ...(sound ? { sound } : {}),
            ...(typeof p.discipline === 'string' ? { discipline: p.discipline.slice(0, 10) } : {}),
            goalCategoryId: gid,
          },
        };
      })
    : [];

  const goalCategoryIds = Array.isArray(obj.goalCategoryIds)
    ? [...new Set(obj.goalCategoryIds.filter((id): id is string => typeof id === 'string' && ALLOWED_GOAL_IDS.includes(id)))]
    : [...new Set(activities.map((a) => a.goalCategoryId))];

  const worksheetIds = Array.isArray(obj.worksheetIds)
    ? [...new Set(obj.worksheetIds.filter((id): id is string => typeof id === 'string' && ALLOWED_WORKSHEET_IDS.includes(id)))].slice(0, 4)
    : [];

  const modifications = Array.isArray(obj.modifications)
    ? [...new Set(obj.modifications.filter((id): id is string => typeof id === 'string' && ALLOWED_MODIFICATION_IDS.includes(id)))].slice(0, 4)
    : [];

  return {
    reply: typeof obj.reply === 'string' ? obj.reply.trim().slice(0, 600) : '',
    patientSummary: typeof obj.patientSummary === 'string' && obj.patientSummary.trim()
      ? obj.patientSummary.trim().slice(0, 240)
      : 'Custom draft plan',
    goalCategoryIds,
    activities,
    gameConfigs,
    worksheetIds,
    modifications,
    soapDraft: typeof obj.soapDraft === 'string' && obj.soapDraft.trim()
      ? obj.soapDraft.trim().slice(0, 2000)
      : 'DRAFT — requires clinician review before any use.',
    notes: Array.isArray(obj.notes)
      ? obj.notes.filter((n): n is string => typeof n === 'string').slice(0, 4)
      : ['AI-drafted suggestion for clinician review.'],
  };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(origin) });
  }

  if (req.method === 'GET') {
    const configured = getConfiguredProviders();
    const active = pickProvider();
    return jsonResponse({
      status: active ? 'ready' : 'unconfigured',
      activeProvider: active,
      configuredProviders: configured,
    }, 200, origin);
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Use GET or POST.' }, 405, origin);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, code: 'BAD_REQUEST', error: 'Invalid JSON request body.' }, 400, origin);
  }

  const freeText = typeof body.freeText === 'string' ? body.freeText.trim().slice(0, 2000) : '';
  if (!freeText) {
    return jsonResponse({ ok: false, code: 'BAD_REQUEST', error: 'Message text is required.' }, 400, origin);
  }

  const language: 'en' | 'es' = body.language === 'es' ? 'es' : 'en';
  const difficulty: 'easy' | 'standard' | 'challenge' =
    body.difficulty === 'easy' || body.difficulty === 'challenge' ? body.difficulty : 'standard';
  const requestedProvider = typeof body.preferredProvider === 'string' ? body.preferredProvider : undefined;

  const provider = pickProvider(requestedProvider);
  if (!provider) {
    return jsonResponse({
      ok: false,
      code: 'NO_PROVIDER_CONFIGURED',
      error: 'No server-side AI provider key is configured. Set GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY as a Supabase secret.',
      retryable: false,
    }, 503, origin);
  }

  const history = Array.isArray(body.history)
    ? body.history.slice(-6).map((h) => {
        const rec = (h && typeof h === 'object' ? h : {}) as Record<string, unknown>;
        return {
          role: rec.role === 'assistant' ? 'assistant' : 'user',
          text: typeof rec.text === 'string' ? rec.text.slice(0, 400) : '',
        };
      })
    : [];

  const userPayload = JSON.stringify({
    instruction: freeText,
    language,
    difficulty,
    recentHistory: history,
    currentPlan: body.currentPlan ?? null,
  });

  const systemPrompt = buildSystemPrompt(language, difficulty);

  try {
    const { raw, model } = provider === 'gemini'
      ? await callGemini(systemPrompt, userPayload)
      : await callOpenAICompatible(provider, systemPrompt, userPayload);

    const parsed = extractJson(raw);
    const plan = sanitizePlan(parsed, language, difficulty);

    return jsonResponse({
      ok: true,
      provider,
      model,
      plan,
    }, 200, origin);
  } catch (err: unknown) {
    const e = err as { name?: string; status?: number; detail?: string; message?: string };
    if (e?.name === 'AbortError') {
      return jsonResponse({
        ok: false,
        code: 'TIMEOUT',
        error: `The ${provider} AI request timed out after ${UPSTREAM_TIMEOUT_MS / 1000}s.`,
        retryable: true,
      }, 504, origin);
    }
    if (e?.status === 429) {
      return jsonResponse({
        ok: false,
        code: 'RATE_LIMITED',
        error: `The ${provider} free-tier rate limit was reached. Please wait a moment and retry.`,
        retryable: true,
      }, 429, origin);
    }
    if (e?.status === 401 || e?.status === 403) {
      return jsonResponse({
        ok: false,
        code: 'AUTH_ERROR',
        error: `The server-side API key for ${provider} was rejected (${e.status}). Verify the secret configuration.`,
        retryable: false,
      }, 502, origin);
    }
    return jsonResponse({
      ok: false,
      code: 'SERVER_ERROR',
      error: e?.detail || e?.message || `Upstream ${provider} request failed.`,
      retryable: true,
    }, 502, origin);
  }
});
