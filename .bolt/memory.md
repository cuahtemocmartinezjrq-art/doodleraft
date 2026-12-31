# Project memory

## Product intent & audience

- DoodleRaft: pediatric therapy documentation web app (OT, SLP, PT, ABA), rebuilt from the GitHub repo `cuahtemocmartinezjrq-art/doodleraft` to outperform competitors (WebPT, Fusion).
- Users: pediatric therapists managing a caseload; single-tenant, no-auth clinical tool.
- Core differentiators: permanent persistence (Supabase), live mid-session data capture, self-updating goal mastery, proactive "recommended today" intelligence, reporting without enterprise pricing.

## Brand personality & voice

- Calm, kid-friendly, privacy-first; clinician-efficient without clinical-coldness.
- Privacy stance: patients stored as first name + last initial only.

## Visual design & UX direction

- Rounded, soft "river-green" theme; clear hierarchy; large tap targets in session runner.
- Four views: Dashboard, Session runner, Caseload (patients/goals), Progress (weekly trial charts, mastery tracker with threshold markers, session log).
- Session runner: big +/− counters for attempts/correct responses, live accuracy, quick note, one-tap end session.
- Caseload cards: discipline, visit type, measurable goals, jump-into-session action.
- Searchable/filterable activity library (14 seeded, discipline-tagged, with materials, timing, home-program labels).

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react icons, `@/` path alias (per `.bolt/prompt`).
- Supabase-backed persistence chosen so entered data survives reloads — key advantage over the original repo, which lost state on close.
- Schema designed for a no-auth, single-tenant tool (see `.bolt/prompt` for global build instructions).
- Goals carry a mastery threshold; each saved session updates a running accuracy per goal, driving mastery status and "recommended today" surfaces (near-mastery, idle goals).
- Accuracy calculation fixed once (stats card expression) and correct-counter logic fixed to update when attempts already exist — be careful with derived-stat correctness in counters.

## Open questions & assumptions

- Full click-through of the running app unverified; session runner needs manual smoke test (add test patient, log trials, save).
- No-auth is intentional for now; may need rethinking if multi-user or real PHI is introduced.
- Activity library is seeded starter content; user may want CRUD or import for activities later.