# Databricks & Data Books Mode *(Planned Stub)*

Separate domain mode inside **Life Ontology OS** reusing the exact same `ontology/` control plane (`Catalog → EntityNode → Resource / CheckInLog / Flashcard / ImprovementRule`).

- **Parent Docs:** [`AGENTS.md`](../../AGENTS.md) · [`docs/SYSTEM_STATE.md`](../../docs/SYSTEM_STATE.md) · [`modes/README.md`](../README.md)

## To Activate (After SSC CGL Hub V1)
1. Add `syllabus.json`, `flashcards.json`, and `rules.json` in this directory (matching `modes/ssc-cgl-hub/`).
2. Wire them into `manifest.ts` and switch `status` from `'stub'` to `'active'`.
3. Create `CURRENT_STATE.md` in this directory and update `modes/README.md`, `docs/SYSTEM_STATE.md`, `README.md`, and `docs/CHANGELOG.md`.
