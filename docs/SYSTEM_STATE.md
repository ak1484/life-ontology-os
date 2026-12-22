# Life Ontology OS — Whole-Project System State

> **Last Verified:** December 22, 2026  
> **App Version / Schema:** V1.0 (`schemaVersion: 1`)  
> **Repository:** `ak1484/life-ontology-os` (**public**)  
> **Live Mobile PWA:** https://ak1484.github.io/life-ontology-os/ (served from `gh-pages` branch)  
> **Mode Docs Index:** [`modes/README.md`](../modes/README.md) · **Active Mode:** [`modes/ssc-cgl-hub/CURRENT_STATE.md`](../modes/ssc-cgl-hub/CURRENT_STATE.md)

---

## 1. What the Whole Project Is

**Life Ontology OS** is a reusable, local-first, mobile-friendly learning operating system modeled after **Databricks Unity Catalog's separation of concerns**:

- **Control Plane (`ontology/`):** Domain-agnostic data model, pure computation engine (spaced repetition, speed bands, queue picker), offline free-text parser, and local persistence/export.
- **Data Plane / Domain Instances (`modes/`):** Self-contained learning apps (sub-projects) implementing `ModeManifest`. Each mode gets its own isolated local storage, theme accent, catalogs, nodes, flashcards, rules, and JSON backup stream.
- **UI Shell (`app/`):** Single React + Vite + TypeScript PWA (Vanilla CSS) that dynamically renders whichever mode is active in `modes/registry.ts`.

```mermaid
flowchart TD
    UI["app/ — Mobile-First React + Vite PWA"] --> REG["modes/registry.ts"]
    REG --> SSC["modes/ssc-cgl-hub (Active V1)"]
    REG --> DBX["modes/databricks-data (Stub)"]
    REG --> AI["modes/ai-learning (Stub)"]
    UI --> STORE["app/src/state/useOntologyStore.ts"]
    STORE --> ONT["ontology/ Control Plane (schema, engine, parser, storage)"]
    ONT --> LS["Phone localStorage (isolated per mode)"]
    LS <--> JSON["One-tap JSON Export / Import Snapshots"]
```

---

## 2. Current File Map

```text
life-ontology-os/
├── AGENTS.md                        # Agent entry point, invariants & doc-sync matrix
├── README.md                        # Human overview & quickstart
├── docs/
│   ├── PROJECT_PLAN.md              # Dec 2026 strategy & original handoff
│   ├── SYSTEM_STATE.md              # This file (whole-project technical state)
│   └── CHANGELOG.md                 # Chronological changes, fixes & V2 backlog
├── ontology/                        # Domain-agnostic Control Plane
│   ├── schema.ts                    # Core types (ModeManifest, Catalog, EntityNode, etc.)
│   ├── engine.ts                    # SM-2 lite scheduler, speed bands, queue picker
│   ├── parser.ts                    # Offline free-text check-in parser
│   └── storage.ts                   # Per-mode localStorage + JSON snapshot export/import
├── modes/                           # Independent learning apps (Data Plane)
│   ├── README.md                    # Mode contract & guide to add new modes
│   ├── registry.ts                  # MODE_REGISTRY (plug-in list)
│   ├── ssc-cgl-hub/                 # Active V1 mode (see CURRENT_STATE.md)
│   ├── databricks-data/             # Registered stub mode
│   └── ai-learning/                 # Registered stub mode
└── app/                             # Mobile-first PWA (React 19, Vite 8, TS, Vanilla CSS)
    ├── index.html                   # Uses %BASE_URL% for manifest/icons
    ├── vite.config.ts               # @ontology/@modes aliases + conditional GITHUB_PAGES base
    ├── tsconfig.app.json            # Path aliases + strict TS flags
    ├── public/
    │   ├── manifest.webmanifest     # Relative ./ start_url, scope & icon paths
    │   ├── sw.js                    # Dynamic scope-aware offline service worker
    │   └── icons/                   # icon.svg & icon-maskable.svg
    └── src/
        ├── main.tsx                 # Registers `${import.meta.env.BASE_URL}sw.js` in prod
        ├── index.css                # Warm-paper study notebook Vanilla CSS design system
        ├── App.tsx                  # Sticky mode bar, active tab, bottom nav, sheets, toast
        ├── state/useOntologyStore.ts
        └── components/
            ├── Icons.tsx
            ├── TodayQueueCard.tsx
            ├── LearnView.tsx
            ├── PracticeView.tsx
            ├── FlashcardsView.tsx
            ├── CheckInView.tsx
            ├── ModeSwitcherModal.tsx
            ├── DataSheet.tsx
            └── StubModeView.tsx
```

*(Note: `app/` also still contains harmless untouched Vite template assets `app/public/favicon.svg`, `app/public/icons.svg`, `app/src/assets/*`, and `app/README.md`.)*

---

## 3. Core Control-Plane Contracts (`ontology/`)

### Entity Hierarchy (`ontology/schema.ts`)
- **`ModeManifest`** — Metadata, `status` (`'active' | 'stub'`), `accent`, `targetSecPerQ`, `accuracyThresholdPct`, `phaseLabels`, `catalogs`, `seedNodes`, `seedFlashcards`, `seedRules`.
- **`Catalog`** — Top-level grouping/subject (e.g., Quant/English/GK/Reasoning; or Unity/Spark/RAG/Books for Databricks).
- **`EntityNode`** — Unit of learning (`topic | rule | concept | mistake`) with `priority` (1–3), `status` (`not_started | learning | drilling | review | mastered`), 3-phase `StudyPhases` (`concept`, `pyq`, `recap`), `resources[]`, and aggregated drill `metrics`.
- **`PracticeSession`** — Recorded timed/manual/check-in drill (`questions`, `correct`, `durationSeconds`, `secPerQ`, `accuracyPct`, `speedBand`).
- **`Flashcard`** — SM-2 lite card (`front`, `back`, `tag`, `intervalDays`, `easeFactor`, `reps`, `dueDate` in local `YYYY-MM-DD`).
- **`CheckInLog`** — Raw free-text log + structured `ParsedCheckInFacts` + optional links to updated node / auto-created flashcard.
- **`Relation`** — Cross-node edges (`depends_on`, `slow_on`, `review_due`, `reinforces`). Currently populated automatically with `slow_on` / `review_due` edges when a drill misses target speed or accuracy.
- **`ImprovementRule`** — Versioned runtime config (`target_sec_per_q`, `accuracy_threshold_pct`, `daily_card_cap`, `phase_split`, `rest_day_policy`).

### Pure Engine (`ontology/engine.ts`)
- **`classifySpeedBand`**:
  - `fast_accurate`: `secPerQ <= target` and `accuracyPct >= threshold`
  - `accurate_slow`: `secPerQ > target` and `accuracyPct >= max(70, threshold - 5)`
  - `needs_review`: below accuracy floor (or fast but inaccurate)
- **`scheduleFlashcardReview`**:
  - `again`: resets `reps = 0`, eases down `-0.2` (floor `1.5`), schedules tomorrow (`+1d`)
  - `good`: `1d → 3d → round(interval * ease)`
  - `easy`: `3d → 6d → round(interval * ease * 1.3)`, eases up `+0.12` (cap `2.8`)
- **`pickNextInQueue`**: Scores non-mastered nodes by active momentum (`review`/`drilling`/`learning`), flagged bottlenecks (`needs_review`/`accurate_slow`), priority, and partially finished phases—never penalizing missed days.

### Offline Parser (`ontology/parser.ts`)
- Runs 100% locally in the browser with zero network or API calls.
- Extracts: `questions`, `correct` (from `X/Y`, `X right`, `X wrong`, or `X%`), `minutes` (max time mention so `"45m ..., 20 Qs in 26m"` does not double-count), `secPerQ` (prefers explicit `"in Xm"` drill duration), `weakNote`, `isRestDay`, and matched `EntityNode` via word-boundary token overlap.
- Skips topic matching entirely when `isRestDay` is `true` so prose like `"busy day at work"` does not falsely match topics.

### Local Storage & Backup (`ontology/storage.ts`)
- Keys:
  - Active mode ID: `life_ontology_os:v1:active_mode`
  - Per-mode state: `life_ontology_os:v1:mode:<modeId>`
- Export format (`OntologyExportSnapshot`): `{ app: "life-ontology-os", schemaVersion: 1, exportedAt, modeId, modeName, state }`.
- Import validates `schemaVersion === 1` and guards against importing a backup into the wrong mode.

---

## 4. Current Registered Modes

| Mode ID | Status | Living Doc | Purpose |
| :--- | :--- | :--- | :--- |
| `ssc-cgl-hub` | **Active (V1)** | [`modes/ssc-cgl-hub/CURRENT_STATE.md`](../modes/ssc-cgl-hub/CURRENT_STATE.md) | SSC CGL 2027 speed recovery, grammar rules, GK recall, daily logs |
| `databricks-data` | Stub | [`modes/databricks-data/README.md`](../modes/databricks-data/README.md) | Unity Catalog, Spark/Delta internals, RAG context evals, data books |
| `ai-learning` | Stub | [`modes/ai-learning/README.md`](../modes/ai-learning/README.md) | Agentic harnesses, orchestration loops, evals & RSI notes |

---

## 5. Known Gaps & Platform Limits (Whole Project)

- **No cross-device sync yet:** Data lives strictly in each browser's `localStorage` unless exported/imported as JSON. (Google Cloud Starter Tier is connected to `ankitsaharan1484@gmail.com` as an optional future path for Cloud Run / Firestore sync if ever requested; ToS not accepted yet.)
- **No dynamic schema migration layer:** If `schemaVersion` changes from `1 → 2`, add a converter in `ontology/storage.ts` so existing phone backups import cleanly.
- **`daily_card_cap` rule is stored but not yet enforced** in `FlashcardsView.tsx` (currently all due cards appear in queue).
- **Relations view is write-only:** `slow_on` / `review_due` edges are written on drill save, but no UI screen visualizes relation links yet.
- **No automated unit test runner yet:** Only `oxlint`, `tsc -b`, `vite build`, manual Node parser checks, and browser viewport passes exist.
- **No content authoring UI for syllabus nodes:** Users can add/delete flashcards and log drills/check-ins on mobile, while editing syllabus topics/resources still happens in JSON.

---

## 6. Tech Stack & Hosting

- **Frontend:** React 19.3, TypeScript ~7.1 (`strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`), Vite 8.4, Vanilla CSS (zero CSS framework dependencies), `oxlint`.
- **Fonts:** Plus Jakarta Sans, Instrument Serif (imported), JetBrains Mono with instant offline system fallbacks.
- **PWA / Offline:** `manifest.webmanifest` (`display: "standalone"`, `start_url: "./"`) + `sw.js` (`CACHE_NAME = 'life-ontology-os-v1'`).
- **Hosting:** GitHub Pages (`https://ak1484.github.io/life-ontology-os/`, HTTPS enforced, deployed from `gh-pages` branch).
