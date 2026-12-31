# DoodleRaft Quality & Beta Validation Checklist

## Engineering Quality Gates (Per Cycle)
- [ ] `npm test` passes with regression coverage for the cycle's fix.
- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npm run lint` passes with 0 errors.
- [ ] `GITHUB_PAGES=true npm run build` succeeds and assets load under `/doodleraft/`.
- [ ] Verified in browser across `390px` (iPhone), `768px` (iPad), and `1280px` (Desktop).
- [ ] Touch, keyboard, and mouse interactions verified; 44px minimum touch targets; WCAG 2.2 AA contrast.
- [ ] Correct, incorrect, prompted, retried, and skipped states verified; navigation back to session and saved progress verified.
- [ ] Before/after screenshots captured and compared.

## Fictional-Data Therapist Beta Testing Checklist
> Use fictional learners only. Do not claim clinical validation or customer adoption until real evaluations are recorded.

| Metric | Target / Observation Prompt | Result (Notes) |
| :--- | :--- | :--- |
| Time to find an activity | How many seconds to locate a goal-matched game or worksheet? | _Pending pilot_ |
| Time to build a session | How long to generate, customize, and start a 30-min session? | _Pending pilot_ |
| Ability to complete a game | Can the therapist & child complete a full round without confusion? | _Pending pilot_ |
| Worksheet usefulness | Are print previews, margins, and bilingual instructions clinic-ready? | _Pending pilot_ |
| Accessibility issues | Any issues with reduced motion, low-stim, touch targets, or iPhone Safari? | _Pending pilot_ |
| Documentation prep time | Does the editable SOAP draft save time while keeping clinical accuracy? | _Pending pilot_ |
| Repeat usage & willingness to pay | Would the therapist reuse DoodleRaft weekly and consider a paid tier? | _Pending pilot_ |
