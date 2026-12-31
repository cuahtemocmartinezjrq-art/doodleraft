# DoodleRaft Project Rules (`AGENTS.md`)

## Mission
Build DoodleRaft into a progressively more beautiful, engaging, accessible, reliable, and clinically useful pediatric therapy platform for OT, SLP, PT, and ABA. Build a real competitive product, not a collection of AI-generated prototypes.

## Persistent Rules
1. **Read Docs First:** Read `docs/PRODUCT_ROADMAP.md`, `docs/QUALITY_CHECKLIST.md`, and `docs/IMPROVEMENT_LOG.md` before every improvement cycle.
2. **Preserve Approved Work:** Preserve all approved watercolor storybook artwork, working features, 15 distinct game mechanics, 30 authored worksheet templates, and the latest release. Never revert to a generic dashboard, remove functionality to simplify work, or substitute static mockups for playable games.
3. **Clinical Data Integrity:** Never fabricate clinical performance, invent patient observations, or translate digital play into physical functional independence. Never highlight answers in independent mode. Distinguish `independent`, `prompted`, `incorrect`, `retried`, and `skipped` trials, and update only the intended therapeutic goal.
4. **Fictional Demo Only:** Use fictional demo learners only. Never store or transmit real patient information or expose API keys.
5. **$0-Upfront Limits:** No paid services, new subscriptions, purchases, accounts, live payments, unauthorized deployments, or permission changes.
6. **Repeatable Cycle:** Work on an isolated branch, capture before/after screenshots, write acceptance criteria and regression tests, verify at 390px/768px/desktop, run lint/typecheck/unit tests/build, update `docs/IMPROVEMENT_LOG.md`, and prepare a reviewable PR without merging or publishing without owner approval (unless eligible under autonomous publishing rules).
7. **DoodleRaft QA Backlog:** At the start of every improvement cycle, check open GitHub issues in `cuahtemocmartinezjrq-art/doodleraft` titled `DoodleRaft QA`. Treat them as the prioritized review backlog, implement verified fixes, link the PR, and close issues only after the acceptance tests pass.
