# DoodleRaft Development Roadmap

Senior product engineer assessment — benchmarked against the public capabilities of
Ultimate SLP, Tools to Grow, SLPlayground, Motivity, TinyEYE/Monarch, and SpeechLP.
Only publicly advertised capability categories were considered; no proprietary content,
activity names, or designs were copied.

Constraints: free/open dependencies only, no paid APIs, fictional patient data only,
no HIPAA compliance claims. Single-tenant, no-auth by design for now.

## Where we stand

Already stronger than every benchmarked competitor combined:

- Permanent, database-backed persistence (all competitors are content libraries or
  browser-local demos; Motivity is the only one with real data capture, at $24–50/learner/mo)
- Live mid-session trial capture with instant accuracy, per goal, per discipline
- Self-updating goal mastery with thresholds, driving a "recommended today" surface
- Session logging and weekly trial-volume reporting without enterprise pricing

Gaps the benchmark exposed:

1. No printable worksheet/content engine — Tools to Grow's entire moat (~$67/yr) and
   the core of the original DoodleRaft repo, lost in the first rebuild.
2. No printable session plan / lesson-plan output — SLPlayground's differentiator.
3. No SOAP note drafting from session data — the original repo had a draft generator;
   the rebuild logs sessions but produces no note text.
4. No home-program handouts — TinyEYE and Tools to Grow both serve caregiver carryover.
5. No child-facing interactive activities — Ultimate SLP / SLPlayground's moat; largest
   lift, deferred.

## Priorities

### P0 — Restore and exceed the printables engine (this increment)

- Procedural SVG worksheet generators in the React app: pencil-control tracing,
  scissor paths, shape copy, randomized maze, visual-scanning hunt, lazy-eight,
  A–Z letter tracing, feelings check-in, visual routines, patterns, articulation
  sound cards (9 sounds), sentence builder, following directions, feeling matching,
  identical matching, request cards, token boards, first/then boards, blank trial
  data sheet, color-by-number.
- Filter by discipline and goal area, search, live preview, regenerate randomized
  sheets, print single sheets or multi-sheet packs.
- All generated locally in the browser — no assets, no API, no licensing risk.
  Every sheet carries a footer noting it supplements, not replaces, clinical judgment.

### P1 — Documentation output (next)

- SOAP note draft generated from a saved session's per-goal trial data and note,
  following the original repo's draft-with-review-flag pattern.
- Printable home-program handout: pick goals + activities, output a caregiver sheet.
- Copy-to-clipboard and print for both.

### P2 — Caseload operations (after P1)

- Per-goal weekly accuracy trend (already have raw data in `session_goals`).
- Discharge readiness summary when goals hold at/above mastery across sessions.
- Bulk print pack for a whole patient (plan + worksheets + home program).

### P3 — Child-facing activities (largest lift, defer until P0–P2 land)

- Browser-based interactive activities tied to goals, Ultimate-SLP/SLPlayground-style,
  built with the same free stack. Screen-share friendly for teletherapy.
- Optional recorded outcome feeding the same mastery pipeline.

## Explicitly out of scope / honesty notes

- No HIPAA compliance claim is made or implied anywhere in the product. It is a
  single-tenant demo-grade tool; real PHI should not be entered.
- No billing/RCM, scheduling, or credentialing (Motivity's territory) — deliberate
  focus on clinical workflow where incumbents are weakest for solo/small practices.
- No AI speech feedback (SpeechLP's moat) — requires paid cloud APIs; excluded.
