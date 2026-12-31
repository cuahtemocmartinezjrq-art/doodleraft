# DoodleRaft Improvement Log

## Baseline (2026-12-31 — `main` @ `8eecf81`)
- **State:** Storybook River v5.0 live on GitHub Pages with 15 games, 30 authored worksheet templates, ArtStudioCanvas, watercolor Daisy in Dress-Up Adventure, and Play · Practice · Print goal bundles.
- **Known Critical Defects Identified:**
  1. `goalToPlay.ts` defaults `showHints` to `true` for Easy and Standard, causing Dress-Up Adventure to highlight correct garments in independent mode while still scoring them as `independent`.
  2. `store.tsx` updates *all* active goals sharing the same `discipline` (`OT`), causing a dressing task to alter `Visual scanning in low-to-medium clutter` progress.
  3. `GameHost.tsx` lacks explicit `retried` and `skipped` counters and fabricates `1` independent trial if a game completes with `0` trials.
- **Next Recommended Improvement:** Cycle 1 — Priority A (Correct therapy data & goal-specific progress updates).

## Cycle 1 — Priority A: Correct Therapy Data (`improve/cycle-1-therapy-data`, 2026-12-31)
- **Changes Implemented:**
  - Created `src/lib/clinicalScoring.ts` (`computeTrialOutcome`, `selectTargetGoalIds`).
  - Set `showHints` default to `false` in `src/lib/goalToPlay.ts` so independent mode never highlights answers.
  - Updated `src/components/games/DressUpGame.tsx`, `src/components/games/types.ts`, `src/components/GameHost.tsx`, and `src/lib/store.tsx` to distinguish `independent`, `prompted`, `incorrect`, `retried`, and `skipped` trials, prevent fabricating trials on 0-trial exit/completion, and update ONLY the intended therapeutic goal.
  - Fixed `Session Journey` header wrapping at `390px` in `src/views/Studio.tsx`.
  - Added `.github/workflows/ci-quality-gate.yml` requiring `npm test`, `npm run typecheck`, `npm run lint`, and `GITHUB_PAGES=true npm run build` on PRs to `main`.
- **Tests Performed:**
  - `npm test`: 11/11 passed (including 3 new regression tests in `src/lib/clinicalScoring.test.ts`).
  - `npm run typecheck` & `npm run lint`: 0 errors.
  - Browser QA (`1280x800`, `768x1024`, `390x844`): verified Hints OFF removes golden highlights, retry after error scores `0/2` (retried, not independent), Dress-Up completion updates `Sequences weather-appropriate dressing steps` (`82% -> 81%`) while `Visual scanning in low-to-medium clutter` remains untouched (`84%`).
- **Screenshots:**
  - Before: `bd55e7f8f68bb2da103f1966e3ea2c5d/browser_sandbox/screenshots/step_4.png`
  - After (Hints OFF): `9fe42ba186ef6ad38402a2a1355d878b/browser_sandbox/screenshots/step_10_shot_1_screenshot_1b_dressup_hints_off.png`
  - After (Studio Goal Progress): `9fe42ba186ef6ad38402a2a1355d878b/browser_sandbox/screenshots/step_22_shot_1_screenshot_2_therapist_studio_after.png`
- **Remaining Limitations:** Existing `localStorage` sessions saved before Cycle 1 may still carry `showHints: true` until a new plan is created or Demo Data is reset.
- **Next Recommended Improvement:** Cycle 2 — Priority B (Dress-Up upward coat-drag zipper & watercolor clothing sprites).
