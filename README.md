# Life Ontology OS

A minimal, local-first, mobile-friendly **Life Ontology OS** built with a **Databricks Unity-style separation of concerns**: one reusable core ontology & engine (`ontology/`) powering independent domain learning modes (`modes/`).

**Live Mobile PWA:** https://ak1484.github.io/life-ontology-os/ *(open on phone → **Add to Home Screen**)*

---

## Multi-Level Documentation (Start Here)

| Level | Document | Purpose |
| :--- | :--- | :--- |
| **Level 0 — Agents & Sync Rules** | [`AGENTS.md`](AGENTS.md) | Reading order, invariants, **Doc Sync Matrix**, verification & deploy runbook |
| **Level 1 — Whole Project State** | [`docs/SYSTEM_STATE.md`](docs/SYSTEM_STATE.md) | Living technical truth: architecture, schemas, storage, parser, PWA, known gaps |
| **Level 1 — Change History** | [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Shipped features, bug fixes, decisions & V2 backlog |
| **Level 1 — Strategy & Vision** | [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) | Dec 2026 planning handoff, career context & SSC CGL 2027 strategy |
| **Level 2 — Modes Guide** | [`modes/README.md`](modes/README.md) | Mode contract & 3-step guide for adding new learning apps |
| **Level 2 — Active Mode State** | [`modes/ssc-cgl-hub/CURRENT_STATE.md`](modes/ssc-cgl-hub/CURRENT_STATE.md) | SSC CGL 2027 Hub features, exact seed counts, gaps & V2 ideas |

---

## Modes (Sub-Projects)

- **`modes/ssc-cgl-hub/`** *(Active V1 — Live)*
  - **Learn:** Divide & conquer syllabus (27 topics across Quant, English, GK, Reasoning) + 1-teacher-per-subject YouTube links + 30/55/15 phase pills
  - **Practice:** Live stopwatch & manual PYQ logger (computes **sec/Q vs. 36s Tier 1 target** and flags *Fast & Accurate*, *Accurate, Slow*, or *Needs Review*)
  - **Cards:** SM-2 lite spaced-repetition queue (14 starter cards + inline card creator)
  - **Log:** Free-text daily check-in with offline parser (handles 0-hr days with zero guilt)
- **`modes/databricks-data/`** *(Registered Stub)* — Unity Catalog, Spark/Delta internals, RAG evals, data books
- **`modes/ai-learning/`** *(Registered Stub)* — Agentic harnesses, orchestration patterns, recursive self-improvement notes

## Run Locally

```bash
cd app
npm install
npm run dev
```

For production builds:

```bash
npm --prefix app run build                    # standard root build (/)
GITHUB_PAGES=true npm --prefix app run build  # GitHub Pages build (/life-ontology-os/)
```

## Installing on Your Phone (Local-Only PWA)

- Open https://ak1484.github.io/life-ontology-os/ in **Chrome** (Android) or **Safari** (iOS) → tap **Add to Home Screen**.
- All progress lives locally on your phone (`localStorage`) — **no backend, no sign-in, no cloud cost**.
- Use the top-right **Data & Rules** button to **Export JSON** backups into `modes/ssc-cgl-hub/checkins/` for weekly review.

*(For future agents/contributors: read [`AGENTS.md`](AGENTS.md) before modifying code or deploying.)*
