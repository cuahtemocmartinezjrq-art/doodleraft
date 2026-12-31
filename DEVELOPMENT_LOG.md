# DoodleRaft Development Log & Research Summary

> Fictional demo data only · Not a medical record · Not HIPAA compliant · $0 upfront budget

## 1. Competitive & Clinical Framework Research

### Pediatric Educational & Therapy Platforms Studied (Public Capabilities & UX)
- **Khan Academy Kids, Sago Mini, Pok Pok, Toca Boca**: Calm, emotionally safe color palettes; uncluttered touch targets; expressive animal companions; zero ads, zero harsh failure buzzers, and short 3–5 minute self-contained play loops.
- **Duolingo ABC**: Guided progression, encouraging micro-celebrations, and clear visual cues for pre-readers.
- **Tools to Grow & Ultimate SLP**: Discipline-tagged printable libraries (OT/SLP/PT), themed session packs, and game companions — typically lacking unified trial-to-SOAP capture.
- **TinyEYE**: Telepractice-friendly screen-share activities and caregiver carryover focus.

### Clinical Frameworks Referenced (Directory-Level Inspiration Only)
- **AOTA Occupational Therapy Practice Framework (OTPF-4, 2020)**: Occupations (ADLs: dressing, personal hygiene; IADLs: shopping/money management, meal prep, safety, laundry), performance skills, and client-centered context.
- **ASHA Practice Portal**: Evidence-based service delivery across articulation/phonology, expressive/receptive language, pragmatic/social communication, and multilingual (EN/ES) support.
- **Assent-Aware & Neurodiversity-Affirming Behavioral Practice**: Choice-making, self-advocacy, sensory comfort, and multiple valid social responses rather than forced compliance.

### Opportunities Identified
1. Connect **AI Planning → Game Configuration → Live Gameplay → Trial Capture → SOAP Draft** in one closed loop.
2. Separate **Therapist Mode** (efficient, clinical, low-click) from **Child Mode** (immersive river adventure map free of clinical jargon).
3. Maintain strict honesty: simulated dressing/drawing never claims to measure physical motor grasp, and Speech Safari never claims automated speech-accuracy scoring.

---

## 2. Implemented Architecture & Features

### Brand & Visual System
- **River Adventure Palette**: Warm Cream (`#F8F6EF`), Deep Forest Green (`#183F3B`), Soft Mint (`#91C9B5`), Honey Yellow (`#F6CE75`), Soft Coral (`#ECA99B`).
- **Typography**: `Nunito` (display/child-friendly headings) + `Inter` (clean clinical UI).
- **Original SVG Mascots (`src/components/Mascots.tsx`)**: Ollie the Otter (with dynamic weather outfits), Toby the Turtle, Pip the Frog, and Willow the Duckling.

### Six Interconnected Sections (`src/lib/store.tsx` + `src/App.tsx`)
1. **Therapist Studio (`src/views/Studio.tsx`)**: Central workspace with fictional caseload switcher, active plan preview, favorites, reusable templates, recent trial trends, and one-click Child Mode switch.
2. **AI Therapy Copilot (`src/views/Copilot.tsx` + `src/lib/goalToPlay.ts` + `supabase/functions/copilot/index.ts`)**:
   - Guided Session Builder (discipline, age, developmental level, support needs, sensory prefs, duration, materials, interests, language, delivery mode).
   - Conversational Editor that mutates the live `SessionPlan` and `AdventureGameConfig` objects (easier/harder, theme swaps, Spanish/English, adding Dress-Up or Little River Market, replacing worksheets, no-supplies activities, 15-min rescaling, visual accessibility).
   - Server-side Edge Function supporting free-tier Gemini, Groq, and OpenRouter keys with strict JSON sanitization, CORS, timeouts, and transparent local fallback.
3. **Play & Learn Game Library (`src/views/GameLibrary.tsx` + `src/lib/gameCatalog.ts` + `src/components/GameHost.tsx`)**:
   - **5 Flagship Games**: *Dress-Up Adventure*, *Little River Market*, *Morning Routine Adventure*, *Rainbow Cove Art Studio* (HTML5 Canvas + SVG Color-by-Number + Tracing), and *River Rescue* (visual scanning with adjustable clutter).
   - **10 Additional Playable Adventures** powered by reusable engines (`src/components/games/UniversalEngineGames.tsx`): *DoodleRaft Kitchen*, *Treasure Sort*, *Friendship Island*, *Trail Builder*, *Safety Town*, *Speech Safari* (with custom therapist word lists), *Memory Lagoon*, *DoodleRaft Builder*, *Laundry Lagoon*, and *Raft Route*.
   - **Live Therapist Adaptation Drawer**: Adjust difficulty, choices (2/3/4), visual clutter, target size, hints, sound, reduced motion, timer, and EN/ES live mid-game.
4. **Worksheet Library (`src/views/Printables.tsx` + `src/lib/worksheets.ts`)**: 20 procedural SVG worksheets with filter/search, live preview, randomization, multi-sheet print packs, and one-click "Add to Plan".
5. **Session Planner (`src/views/Planner.tsx`)**: Reorder, edit minutes, add games/physical/printables, approve plans, print session packs, save/load reusable templates, and launch Adventure Mode.
6. **Progress & Notes (`src/views/Progress.tsx`)**: Independent vs. prompted trial charts, goal progress bars, fictional learner & goal creation, manual trial/assistance-level editing, and clinician-reviewed SOAP note drafts.
7. **Child Mode (`src/components/ChildMode.tsx`)**: 8-location River Adventure World Map with sticker rewards and sequential "Today’s River Adventure" queue.

---

## 3. Verification Status

- `npm run typecheck` — Passed (0 errors)
- `npm run build` — Passed (`dist/` built cleanly)
- `npm run lint` — Passed (0 errors; 4 `react-refresh` warnings in context providers)
- Edge Function `tsc --noEmit` — Passed (0 errors)
- Browser End-to-End Verification — In progress / recorded in final response.

---

## 4. Remaining Items & Founder Approvals Needed

1. **GitHub Sync**: Connect the GitHub plugin (`cuahtemocmartinezjrq-art/doodleraft`) to push the new codebase (or confirm branch name).
2. **Live Cloud AI Deployment ($0 Free Tier)**:
   - Deploy `supabase/functions/copilot` to your Supabase project (`supabase functions deploy copilot`).
   - Set one free-tier server-side key (`GEMINI_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY`) via `supabase secrets set`.
3. **Production Privacy / HIPAA**: Before ever storing or transmitting real patient data, legal/compliance review, BAA-covered hosting, authentication, and row-level tenant isolation are required.
