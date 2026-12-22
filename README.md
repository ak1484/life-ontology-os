# Life Ontology OS

A minimal, local-first, mobile-friendly **Life Ontology OS** built with a **Databricks Unity-style separation of concerns**: one reusable core ontology & engine (`ontology/`) powering independent domain learning modes (`modes/`).

## Modes (Sub-Projects)

- **`modes/ssc-cgl-hub/`** *(Active V1 — Ready)*
  - **Learn:** Divide & conquer syllabus (27 high-yield topics) + 1-teacher-per-subject YouTube playlists + 30/55/15 phase pills
  - **Practice:** Live stopwatch speed-recovery drills & manual PYQ logger (computes **sec/Q vs. 36s Tier 1 target** and flags *Fast & Accurate*, *Accurate, Slow*, or *Needs Review*)
  - **Flashcards:** Yesterday's recap & SM-2 lite spaced-repetition queue (14 starter English grammar, Quant shortcut, GK fact & Reasoning pattern cards + inline card creator)
  - **Check-Ins (Log):** Free-text daily log with an offline parser extracting minutes, topic match, Qs, accuracy, sec/Q, and weak notes (auto-creates tomorrow's mistake cards; handles 0-hr days with zero guilt)
- **`modes/databricks-data/`** *(Registered Stub)* — Unity Catalog, Spark/Delta internals, RAG evals, data engineering books
- **`modes/ai-learning/`** *(Registered Stub)* — Agentic harnesses, orchestration patterns, recursive self-improvement notes

## Repository Structure

```text
life-ontology-os/
├── README.md                 # Repo overview & quickstart
├── docs/
│   └── PROJECT_PLAN.md       # Strategy, profile, ontology design & V1 spec
├── ontology/                 # Control Plane — shared schemas, engine, parser, storage
│   ├── schema.ts             # Unity-style types (ModeManifest, Catalog, EntityNode, etc.)
│   ├── engine.ts             # SM-2 lite scheduler, speed classifier, next-in-queue selector
│   ├── parser.ts             # Offline free-text daily check-in parser
│   └── storage.ts            # Per-mode localStorage + JSON export/import snapshot
├── modes/                    # Data Plane — independent domain mode packages
│   ├── registry.ts           # Central mode registry (add new modes here)
│   ├── ssc-cgl-hub/          # Active V1 mode (syllabus, flashcards, rules, checkins/)
│   ├── databricks-data/      # Stub mode manifest + README
│   └── ai-learning/          # Stub mode manifest + README
└── app/                      # Mobile-first React + Vite + TypeScript PWA (Vanilla CSS)
```

## Run Locally

```bash
cd app
npm install
npm run dev
```

To create a production build:

```bash
cd app
npm run build
npm run preview
```

## Installing on Your Phone (Local-Only PWA)

- All data is stored locally in your phone's browser (`localStorage`) — **no backend, no sign-in, no cloud cost**.
- Open the served app in Chrome (Android) or Safari (iOS) and choose **Add to Home Screen**.
- Use the top-right **Sliders / Data** button to **Export JSON** backups into `modes/ssc-cgl-hub/checkins/` for weekly reviews and rule refinements.

## Adding a New Learning Mode Later

1. Copy `modes/databricks-data/` (or `modes/ssc-cgl-hub/`) into `modes/<new-mode>/`.
2. Fill in `manifest.ts`, `syllabus.json`, `flashcards.json`, and `rules.json` matching `@ontology/schema`.
3. Import and register it in [`modes/registry.ts`](modes/registry.ts). It immediately gets its own isolated local storage, mode switcher entry, speed tracker, flashcard engine, check-in parser, and JSON export/import.

## Full Plan & Context

Read [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the strategic context, SSC CGL 2027 plan, educator rule, and recursive self-improvement loop.
