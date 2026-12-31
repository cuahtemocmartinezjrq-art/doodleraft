# DoodleRaft · Pediatric Therapy Studio

Calm, goal-directed pediatric therapy planning and documentation app (OT, SLP, PT, ABA) built with Vite, React, TypeScript, Tailwind CSS, and optional Supabase persistence.

> Demo data only — not a medical record, not HIPAA compliant. All assistant outputs are drafts for licensed clinician review.

## AI Assistant Architecture

DoodleRaft uses a pluggable, server-side-first AI architecture (`src/lib/assistant.ts`):

1. **Server-Side AI Backend (`supabase/functions/copilot/index.ts`)**
   - Keeps all API keys strictly server-side in Supabase Edge Function secrets (never in `VITE_*` client env vars).
   - Supports free-tier LLM providers:
     - **Google Gemini API** (`GEMINI_API_KEY`, default `gemini-2.5-flash`)
     - **Groq API** (`GROQ_API_KEY`, default `llama-3.3-70b-versatile`)
     - **OpenRouter free models** (`OPENROUTER_API_KEY`, default `meta-llama/llama-3.3-70b-instruct:free`)
   - Supports `GET` health check (returns configured provider names only — never secrets) and `POST` generation / conversational edits with strict JSON sanitization and CORS handling.

2. **Transparent Local Rule-Based Engine (`LocalRuleProvider`)**
   - Runs automatically if no backend endpoint or server-side API key is configured, or if a user selects **Local rules only**.
   - Clearly labeled in the UI as **On-device rule engine** (never simulated AI).
   - Supports plan generation, smart worksheet/game selection, and conversational modifications (difficulty, rounds, duration, game kind, theme, target sound, language, breaks, and support strategies).

3. **Playable Game Engine (`src/lib/gameEngine.ts` + `src/views/GamePlayer.tsx`)**
   - Runs declarative, validated `GameConfig` payloads (never `eval`).
   - All six game kinds are distinct and playable in English and Spanish: `matching`, `sorting`, `following-directions`, `sentence-builder`, `sound-hunt`, and `patterns`.

## Setup

### Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Without Supabase env vars, DoodleRaft runs cleanly with Copilot (local rule engine), playable games, and printable worksheets enabled. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to enable caseload persistence and the server-side Copilot Edge Function.

### Deploy the Server-Side AI Function (Supabase)

```bash
supabase functions deploy copilot
# Pick one or more free-tier provider keys (stored server-side only):
supabase secrets set GEMINI_API_KEY=your_key_here
# or: supabase secrets set GROQ_API_KEY=your_key_here
# or: supabase secrets set OPENROUTER_API_KEY=your_key_here
```

Optional overrides: `AI_PROVIDER` (`auto` | `gemini` | `groq` | `openrouter`), `GEMINI_MODEL`, `GROQ_MODEL`, `OPENROUTER_MODEL`, `ALLOWED_ORIGIN`.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```
