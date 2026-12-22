# Life Ontology OS

A minimal, local-first, mobile-friendly **Life Ontology OS** built with a **Databricks Unity-style separation of concerns**: one reusable core ontology & orchestration engine (control plane) powering independent domain modes (instances).

## Modes (Sub-Projects)

- **`modes/ssc-cgl-hub/`** *(Active V1 Focus)*
  - **Learn:** Divide & conquer syllabus + 1-teacher-per-subject YouTube playlists
  - **Practice:** Speed-recovery drills (sec/Q vs. 36s Tier 1 sectional target) + recent PYQs (2018–2026)
  - **Flashcards:** Yesterday's recap & spaced-repetition queue (English grammar rules, GK facts, Maths shortcuts)
  - **Check-Ins:** Flexible daily chat log (handles 0-hr to 3-hr days gracefully)
- **`modes/databricks-data/`** *(Planned Stub)* — Databricks, data engineering books, RAG/context architecture notes
- **`modes/ai-learning/`** *(Planned Stub)* — Agentic harnesses, orchestration patterns, recursive self-improvement experiments

## Repository Structure

```text
life-ontology-os/
├── README.md                 # Repo overview & entry point
├── docs/
│   └── PROJECT_PLAN.md       # Complete discussion summary, strategy, ontology & V1 spec
├── ontology/                 # (Upcoming) Shared schemas, rules, relations
├── modes/                    # (Upcoming) Domain instances (ssc-cgl-hub, databricks-data, ai-learning)
└── app/                      # (Upcoming) Mobile-first React/Vite PWA (offline + JSON export/import)
```

## Full Plan & Context

Read [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) before writing code. It contains:
1. Full strategic & career context from the initial planning conversation (Dec 2026)
2. User profile & SSC CGL 2027 strategy (speed recovery, grammar, GK, Divide & Conquer hybrid)
3. Curated YouTube playlists (1-teacher-per-subject rule)
4. Unity-style Ontology schema & V1 minimal PWA spec
5. Weekly recursive self-improvement loop & next steps for building V1
