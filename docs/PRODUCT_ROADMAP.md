# DoodleRaft Product Roadmap

## Priority A — Correct Therapy Data (Completed — Cycle 1)
- [x] Remove answer highlights in independent mode (`showHints: false` by default).
- [x] Offer hints only when explicitly enabled, and distinguish `independent`, `prompted`, `incorrect`, `retried`, and `skipped` trials.
- [x] Fix goal-progress matching so trials update only their intended goal (prevent dressing tasks from altering visual-scanning progress).
- [x] Never fabricate trials when exiting/completing with 0 scored trials, and separate digital play from physical dressing independence.

## Priority B — Make Dress-Up the Flagship
- [ ] Replace flat SVG clothing overlays with matching watercolor clothing sprites fitted to Daisy's body.
- [ ] Animate arms, head, and facial expressions; support dragging each garment onto the matching body region and keeping it attached during motion.
- [ ] Replace horizontal zipper slider with an actual upward drag on the coat (with tap/keyboard alternative) and interactive buttons/fasteners.
- [ ] Add real animated environmental transitions for all weather scenarios while preserving multiple valid solutions.

## Priority C — Make Adventure Mode Feel Alive
- [ ] Inhabit the watercolor river landscape with full-body animated characters rather than profile circles.
- [ ] Add subtle river movement, leaves, character reactions, connected paths, and clear touch targets with reduced-motion/low-stimulation support.

## Priority D — Refine the Drawing Engine
- [ ] Prioritize drawing surface over toolbar on iPhone (collapsible/docked palettes).
- [ ] Make Bring Art to Life animate the child's actual painted artwork seamlessly, and verify finger/stylus strokes, zoom, rotation, persistence, export, and print.

## Priority E — Professional Worksheets
- [ ] Replace basic geometric clip-art with expressive print-friendly illustrations, verify margins/mazes/color regions/answer keys, and ensure digital & print reuse the same generated activity.

## Priority F — Upgrade Other Games Individually
- [ ] Ensure every one of the 15 games has distinct, stateful interactive mechanics where objects visibly change when manipulated.

## Priority G — Therapist Workflow & Validation
- [ ] Streamline goal selection -> customized activity -> Play/Practice/Print -> accurate trial data -> editable SOAP draft.
- [ ] Conduct fictional-data therapist beta testing using `docs/QUALITY_CHECKLIST.md`.
