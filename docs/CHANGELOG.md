# Changelog — Life Ontology OS

> Chronological record of shipped features, bug fixes, architectural decisions, and open backlog ideas.
> Keep newest entries at the top.

---

## 2026-12-22 — Multi-Level Living Documentation
- Added [`AGENTS.md`](../AGENTS.md) as the central entry point for future agents/models, including invariants, the **Doc Sync Matrix**, verification commands, and the `gh-pages` deploy runbook.
- Added [`docs/SYSTEM_STATE.md`](SYSTEM_STATE.md) documenting the whole Life Ontology OS control plane, schemas, storage keys, parser behavior, known gaps, and hosting.
- Added [`modes/README.md`](../modes/README.md) explaining the mode plugin contract and step-by-step guide to add new modes.
- Added [`modes/ssc-cgl-hub/CURRENT_STATE.md`](../modes/ssc-cgl-hub/CURRENT_STATE.md) documenting exact SSC CGL Hub capabilities, seed counts, limitations, weekly evolution loop, and V2 ideas.
- Updated `README.md` and stub mode READMEs to link cleanly into the multi-level doc tree.

## 2026-12-22 — Public Release & GitHub Pages PWA (`9834ffe`, `gh-pages` `d3cb52b`)
- **Changed:** Configured conditional Vite `base` (`GITHUB_PAGES=true` → `/life-ontology-os/`), `%BASE_URL%` in `app/index.html`, relative `./` paths in `manifest.webmanifest`, dynamic scope base in `sw.js`, and `import.meta.env.BASE_URL` SW registration in `main.tsx`.
- **Changed:** Made `ak1484/life-ontology-os` public and deployed static HTTPS PWA to `https://ak1484.github.io/life-ontology-os/` via the `gh-pages` branch.
- **Decision / Workaround:** Removed `.github/workflows/deploy-pages.yml` before pushing because the scoped GitHub token returned HTTP 403 when pushing workflow files; branch-based `gh-pages` deployment works cleanly without workflow permissions.
- **Verified:** Live mobile viewport (`390×844`) check confirmed HTTP 200, zero 404s on app assets, zero JS errors, and all 4 tabs under `/life-ontology-os/`.

## 2026-12-22 — V1.0 Build & Mobile Polish
- **Added:** `ontology/` control plane (`schema.ts`, `engine.ts`, `parser.ts`, `storage.ts`).
- **Added:** `modes/` data plane (`registry.ts`, active `ssc-cgl-hub` with 27 topics / 14 starter cards / 5 rules, stubbed `databricks-data` & `ai-learning`).
- **Added:** `app/` mobile-first React + Vite + TS PWA (Vanilla CSS warm-paper notebook aesthetic) with **Learn**, **Practice**, **Cards**, **Log**, **Mode Switcher**, and **Data & Rules** sheets.
- **Fixed (Parser):** Rest-day check-in `"0 hrs today, busy day at work"` falsely matched `Time, Work & Pipes`. Fixed by suppressing topic matching when `isRestDay === true`, switching to word-boundary token matching, and adding generic stopwords (`work`, `time`, `rules`, etc.).
- **Fixed (Lint & Vite):** Replaced `setState`-in-`useEffect` in `PracticeView.tsx` and `FlashcardsView.tsx` with React `key` resets in `App.tsx`; replaced `__dirname` with `import.meta.dirname` in `vite.config.ts` (`oxlint`: 0 warnings, 0 errors).
- **Fixed (Mobile UI):** Added `white-space: nowrap` to hero card metadata/buttons, white cutout border on bottom-nav badge, and higher opacity on `.bottom-nav` to prevent scroll bleed.

## 2026-12-22 — Planning Handoff (`ff126be`)
- **Added:** `docs/PROJECT_PLAN.md` and initial `README.md` capturing career context, SSC CGL 2027 strategy, 1-teacher-per-subject rule, Unity-style ontology design, and V1 minimal PWA spec.

---

## Open V2 Backlog (Not Yet Built)
- **Whole Project:**
  - Add lightweight automated tests (e.g., Node test runner / Vitest) for `ontology/engine.ts`, `ontology/parser.ts`, and `ontology/storage.ts`.
  - Enforce `daily_card_cap` in `FlashcardsView.tsx` and surface `Relation` edges (`slow_on` / `review_due`) in a weak-spots view.
  - Add optional **Edit/Add Topic** flow so users aren't restricted to editing JSON for new syllabus items.
  - Clean up unused Vite template files (`app/src/assets/*`, `app/public/favicon.svg`, `app/public/icons.svg`, `app/README.md`).
  - Activate **`databricks-data`** mode once SSC CGL Hub stabilizes.
  - Optional: private cloud hosting / sync via Google Cloud Run + Firestore if the user later opts in.
- **SSC CGL Hub Specific:** See [`modes/ssc-cgl-hub/CURRENT_STATE.md`](../modes/ssc-cgl-hub/CURRENT_STATE.md#6-known-gaps--v2-ideas).
