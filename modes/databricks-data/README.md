# Databricks & Data Books Mode *(Planned Stub)*

Separate domain mode inside **Life Ontology OS** reusing the exact same `ontology/` control plane (`Catalog → EntityNode → Resource / CheckInLog / Flashcard / ImprovementRule`).

To activate after SSC CGL Hub V1:
1. Add `syllabus.json`, `flashcards.json`, and `rules.json` in this directory (matching `modes/ssc-cgl-hub/`).
2. Wire them into `manifest.ts` and switch `status` from `'stub'` to `'active'`.
