# Modes — Independent Learning Apps on Life Ontology OS

Every sub-project under `modes/` is a standalone learning app that plugs into the shared `ontology/` Control Plane and renders inside `app/`.

## Current Modes

| Directory | Mode ID | Status | Doc |
| :--- | :--- | :--- | :--- |
| [`ssc-cgl-hub/`](ssc-cgl-hub/) | `ssc-cgl-hub` | **Active (V1)** | [`CURRENT_STATE.md`](ssc-cgl-hub/CURRENT_STATE.md) |
| [`databricks-data/`](databricks-data/) | `databricks-data` | Stub | [`README.md`](databricks-data/README.md) |
| [`ai-learning/`](ai-learning/) | `ai-learning` | Stub | [`README.md`](ai-learning/README.md) |

All modes are registered in [`registry.ts`](registry.ts).

---

## Mode Contract (What Every Mode Must Provide)

Each active mode implements `ModeManifest` from `@ontology/schema`:

```text
modes/<mode-id>/
├── manifest.ts           # Exports ModeManifest (id, name, accent, targetSecPerQ, catalogs, seed data)
├── syllabus.json         # { catalogs: Catalog[], nodes: EntityNode[] }
├── flashcards.json       # Flashcard[] starter deck (dueDate: "" makes cards due immediately on day 1)
├── rules.json            # ImprovementRule[] versioned configs
├── checkins/README.md    # Folder for optional exported mobile JSON snapshots
└── CURRENT_STATE.md      # Mode-level living doc (what it does, exact counts, gaps, V2 ideas)
```

---

## How to Add or Activate a New Mode (3 Steps)

1. **Create/populate the folder** under `modes/<new-mode>/` matching the layout above (copy `modes/ssc-cgl-hub/` as a working reference).
   - Pick a distinct muted `accent` pair (`primary`, `soft`, `onPrimary`) so the mode switcher feels unmistakable.
   - Set `status: 'active'` in `manifest.ts`.
   - Define domain-appropriate `phaseLabels` (e.g., for Databricks: `Read / Notes`, `Build / Lab`, `Card Recap`).
2. **Register it in [`modes/registry.ts`](registry.ts):**
   - Import the manifest and append it to `MODE_REGISTRY`.
   - It automatically receives isolated `localStorage` (`life_ontology_os:v1:mode:<new-mode>`), its own JSON export/import stream, Learn/Practice/Cards/Log views, and offline PWA support.
3. **Update docs & deploy** (per [`AGENTS.md`](../AGENTS.md)):
   - Add `modes/<new-mode>/CURRENT_STATE.md`.
   - Update this table, `docs/SYSTEM_STATE.md`, `README.md`, and `docs/CHANGELOG.md`.
   - Run verification builds (`npm --prefix app run build` + `GITHUB_PAGES=true npm --prefix app run build`).
