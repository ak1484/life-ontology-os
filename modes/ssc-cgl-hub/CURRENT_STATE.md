# SSC CGL 2027 Hub — Current State (Mode-Level Living Doc)

> **Last Verified:** December 22, 2026  
> **Mode ID:** `ssc-cgl-hub` · **Status:** Active (V1.0)  
> **Parent System Doc:** [`docs/SYSTEM_STATE.md`](../../docs/SYSTEM_STATE.md) · **Strategy & Profile:** [`docs/PROJECT_PLAN.md`](../../docs/PROJECT_PLAN.md)  
> **Live App:** https://ak1484.github.io/life-ontology-os/ (default active mode)

---

## 1. Purpose & Target User Context

Built for **SSC CGL 2027** preparation alongside a full-time job (see `docs/PROJECT_PLAN.md` for full profile):
- **Core strength:** High analytical/math ceiling (IIT JEE Adv AIR 1484).
- **Exact bottlenecks:**
  1. **Math/Reasoning speed** after a 5–7 yr gap → Tier 1 pace target is **36s/Q** (25 Qs in 15 min).
  2. **Formal English grammar rules** (huge Tier 2 weightage: 45 Qs, 135 marks).
  3. **Static GK / General Awareness** from zero base via visual, spaced-repetition recall.
- **Schedule reality:** **0–3 hr/day**, irregular. Zero streak punishment; resume anytime with *Next in Queue + Yesterday's Recap*.
- **Study method:** **Divide & Conquer Hybrid** (`30% Concept` / `55% Timed PYQs` / `15% Recap`) + **1-teacher-per-subject** YouTube rule.

---

## 2. What This Mode Currently Does (4 Sub-Modes)

1. **Learn** (`app/src/components/LearnView.tsx`)
   - *Next in Queue* hero card prioritizing active/review/high-yield topics and showing due recap card count + gentle today summary (`No pressure · 5m counts`).
   - 2×2 subject progress grid (`Quant`, `English`, `GK`, `Reasoning`) with completion % based on 3 phase pills per topic.
   - 1-teacher-per-subject educator strip (with companion book & YouTube playlist search link) when filtered to one subject.
   - Per-topic **30% Concept / 55% PYQs / 15% Recap** toggles, YouTube link, quick **+ Card**, and **Drill** buttons.
   - Live speed badge (`Fast & Accurate`, `Accurate, Slow`, `Needs Review`, or `High Yield` if untested).
2. **Practice** (`app/src/components/PracticeView.tsx`)
   - **Live Timer:** Stopwatch with one-thumb `+1 Right` / `+1 Wrong / Skip` taps.
   - **Quick Log PYQ Set:** Manual steppers for Questions, Correct, and Total Minutes after solving from books/PDFs.
   - Live **sec/Q gauge** centered at `36s`, accuracy %, score, optional note, and **Recent Drills** list.
   - Saving automatically updates the chapter's aggregated metrics, best sec/Q, phase (`55% PYQs`), status, and creates `slow_on` / `review_due` relation edges when below target.
3. **Cards** (`app/src/components/FlashcardsView.tsx`)
   - Due-today SM-2 lite queue with subject filter chips, tap-to-flip reveal, **Again** (`+1d`) / **Good** (`1d → 3d → ease`) / **Easy** (`3d → 6d → ease×1.3`) buttons, delete button, and inline **New Card** creator.
4. **Log** (`app/src/components/CheckInView.tsx`)
   - Free-text daily check-in box + 3 sample chips (`Sample Quant drill`, `Sample English`, `0-hr rest day`).
   - Live offline parser preview detecting rest days, chapter match, minutes, score, accuracy %, sec/Q, and weak notes.
   - Optional checkbox to auto-create a tomorrow-due mistake flashcard from `weakNote`, and automatic `PracticeSession` creation when topic + score + speed are all detected.

---

## 3. Exact Seed Data Inventory (Verified)

| File | Contents | Exact Counts |
| :--- | :--- | :--- |
| [`syllabus.json`](syllabus.json) | Catalogs & Divide-and-Conquer topics | **4 catalogs**, **27 topics** — Quant: `11`, English: `7`, GK: `5`, Reasoning: `4` |
| [`flashcards.json`](flashcards.json) | High-yield starter recap cards | **14 cards** — English: `5`, Quant: `4`, GK: `3`, Reasoning: `2` |
| [`rules.json`](rules.json) | Versioned `ImprovementRule` v1.0 configs | **5 rules** (`target_sec_per_q: 36`, `accuracy_threshold_pct: 80`, `phase_split: "30 / 55 / 15"`, `daily_card_cap: 20`, `rest_day_policy: "gentle_resume"`) |
| [`manifest.ts`](manifest.ts) | Mode config & theme accent | Accent `#1E3A5F` (ink blue on warm paper), `targetSecPerQ: 36`, `accuracyThresholdPct: 80` |
| [`checkins/`](checkins/README.md) | Optional Git backup of phone exports | Empty (waiting for user's first weekly export JSON) |

### Curated Educators Referenced in `syllabus.json`
- **Quant:** Gagan Pratap Maths (+ RBE Shubham Jain for mock analyses) · Book: *Pinnacle SSC Maths 6800+*
- **English:** Rani Ma'am + Neetu Singh Ma'am · Books: *Neetu Singh Vol 1 + Black Book of Vocab*
- **GK:** Parmar SSC (+ Parcham Classes for visual Static GK) · Books: *Lucent's GK + Pinnacle GK 6500+*
- **Reasoning:** e1 Coaching Center (Kamal Sir) (+ Piyush Varshney Sir alt) · Book: *Pinnacle SSC Reasoning*

*(URLs use targeted YouTube search queries rather than hardcoded video IDs so links don't rot.)*

---

## 4. How to Modify SSC CGL Hub Safely

- **Add/edit syllabus topics:** Edit `modes/ssc-cgl-hub/syllabus.json`. Keep unique `id` prefixes (`q-`, `e-`, `g-`, `r-`), valid `catalogId`, and zero-initialized `metrics`. Note: existing users who already saved state in phone `localStorage` keep their saved `nodes` until they reset or merge.
- **Add starter flashcards:** Append to `modes/ssc-cgl-hub/flashcards.json` with `dueDate: ""` so new seeds are immediately due on first load.
- **Adjust speed target or accuracy floor:** Update `modes/ssc-cgl-hub/rules.json` (`version` bump recommended) and mirror default in `manifest.ts`.
- **Important nuance:** In `app/src/components/CheckInView.tsx`, the inline preview badge threshold for `secPerQ` currently uses `36` directly; if you change `target_sec_per_q` away from `36`, wire `targetSecPerQ` into `CheckInView.tsx` as well.

---

## 5. Weekly Recursive Self-Improvement Loop

1. User taps **Data & Rules → Export JSON Snapshot** on their phone.
2. Drops the file into `modes/ssc-cgl-hub/checkins/` (e.g., `ssc-cgl-hub-snapshot-YYYY-MM-DD.json`). *(Avoid committing sensitive personal notes to this public repo if undesired.)*
3. Ask a future agent to inspect the snapshot for real bottlenecks:
   - Chapters stuck in `accurate_slow` (need shortcut/drill tweaks, not theory)
   - Chapters in `needs_review` (need rule/concept refresher)
   - Unreviewed card pileups or multi-day gaps (adjust `daily_card_cap` or prune low-yield cards)
4. Update `rules.json`, `flashcards.json`, or `syllabus.json`, log the pass in `docs/CHANGELOG.md` and this file, rebuild, and redeploy `gh-pages`.

---

## 6. Known Gaps & V2 Ideas

- **No built-in question bank or full mocks yet:** Students solve PYQs from books/PDFs while using the app as clock, tracker, and recap engine.
- **No in-app concept cheat-sheets yet:** High-value V2 addition — embed concise notes inside each chapter card (e.g., 60 English grammar rules, Percentage fraction table, Polity key Articles).
- **No quick 5-Q interactive micro-quizzes yet:** Great for commuting / 5-minute breaks (especially English error spotting and static GK).
- **No dedicated Weak-Spots summary view:** Currently surfaced via *Next in Queue* and badges on topic cards; a focused bottleneck list would make revision faster.
- **Per-subject `targetSecPerQ` not wired yet:** `syllabus.json` defines per-catalog targets (`Quant: 36s`, `English: 30s`, `GK: 20s`, `Reasoning: 32s`), whereas the engine currently evaluates against the mode-level rule (`36s/Q`). Great quick V2 improvement!
- **Card seed merging:** Adding new cards to `flashcards.json` doesn't auto-merge into existing users' `localStorage` yet (only fresh loads / resets pick them up).
