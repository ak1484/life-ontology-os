# AGENTS.md — Operating Guide for Future Agents & Models

> **Purpose:** Entry point for any AI agent or developer working in `ak1484/life-ontology-os`.
> Keep documentation synchronized with code on **every meaningful change** using the Doc Sync Matrix below.

---

## 1. Multi-Level Reading Order

Read only what your task touches, from top down:

1. **Level 0 — Operating rules (this file):** `AGENTS.md`
2. **Level 1 — Whole-project living state:** [`docs/SYSTEM_STATE.md`](docs/SYSTEM_STATE.md) *(current technical truth: architecture, schemas, storage, PWA, deployment, known gaps)*
3. **Level 1 — History & decisions:** [`docs/CHANGELOG.md`](docs/CHANGELOG.md) *(what changed, bugs fixed, architectural choices)*
4. **Level 1 — Original vision & strategy:** [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) *(Dec 2026 planning handoff, career context, educator rule — **do not rewrite casually**)*
5. **Level 2 — Modes contract & registry:** [`modes/README.md`](modes/README.md)
6. **Level 2 — Specific mode living state:**
   - Active: [`modes/ssc-cgl-hub/CURRENT_STATE.md`](modes/ssc-cgl-hub/CURRENT_STATE.md)
   - Stubs: [`modes/databricks-data/README.md`](modes/databricks-data/README.md), [`modes/ai-learning/README.md`](modes/ai-learning/README.md)

---

## 2. Core Invariants (Do Not Break Without Explicit User Approval)

1. **Unity-style separation of concerns:**
   - `ontology/` is the **domain-agnostic Control Plane** (schemas, SM-2 engine, speed band classifier, offline parser, local storage/export). Do **not** hardcode SSC CGL–specific strings, educator names, or syllabus IDs inside `ontology/`.
   - `modes/<mode-id>/` holds **domain-specific instances** implementing `ModeManifest` from `@ontology/schema`.
   - `app/` renders any registered mode dynamically through `modes/registry.ts`.
2. **Local-first, offline-first, zero-backend:**
   - All user progress lives on the user's phone in `localStorage` (namespaced per mode under `life_ontology_os:v1:mode:<modeId>`).
   - Never add auth, cloud DB, API keys, or paid backend dependencies unless the user explicitly asks.
   - Maintain backward compatibility for `schemaVersion: 1` backups (or write a migration helper before bumping `schemaVersion`).
3. **Non-punishing UX:**
   - Never add guilt-heavy broken-streak mechanics. Variable 0–3 hr/day schedules must always resume gently with *Next in Queue + Yesterday's Recap*.
4. **Public repository awareness:**
   - `ak1484/life-ontology-os` is **public** to serve GitHub Pages (`https://ak1484.github.io/life-ontology-os/`). Never commit secrets, tokens, or private user check-in exports containing sensitive data.
5. **GitHub Pages subpath compatibility:**
   - Local dev runs at `/`; GitHub Pages serves at `/life-ontology-os/`.
   - Always use `import.meta.env.BASE_URL` / `%BASE_URL%` / relative `./` paths in `app/index.html`, `app/public/manifest.webmanifest`, `app/public/sw.js`, and `app/src/main.tsx`.

---

## 3. Doc Sync Matrix (Mandatory on Every Change)

Whenever you change code or data, update the matching doc **in the same commit**:

| When you change... | Update these docs |
| :--- | :--- |
| `ontology/*` schemas, storage keys, parser logic, or engine rules | `docs/SYSTEM_STATE.md` + `docs/CHANGELOG.md` |
| `app/src/*` UI tabs, PWA config, build/deploy setup, or `vite.config.ts` | `docs/SYSTEM_STATE.md` + `docs/CHANGELOG.md` (and mode doc if user-facing behavior changed) |
| `modes/ssc-cgl-hub/*` (topics, flashcards, rules, educator links, check-in review updates) | `modes/ssc-cgl-hub/CURRENT_STATE.md` + `docs/CHANGELOG.md` |
| Add/activate a new mode (`modes/<new-mode>/` + `modes/registry.ts`) | `modes/README.md`, create `modes/<new-mode>/CURRENT_STATE.md`, update `docs/SYSTEM_STATE.md`, `README.md`, and `docs/CHANGELOG.md` |
| Repo visibility, live URL, or deployment workflow | `AGENTS.md` + `docs/SYSTEM_STATE.md` + `README.md` |
| Strategic shift (exam timeline, study method, new career track) | Append dated note to `docs/PROJECT_PLAN.md` (preserve prior context) + `docs/CHANGELOG.md` |

> **Rule of thumb:** Never leave exact counts (topics, cards, rules, logs), version numbers, or live URLs contradicting the actual files. Verify counts directly from JSON before saving doc updates.

---

## 4. Standard Verification Commands

Run from repo root (`/home/antigravity/ak1484/life-ontology-os` or local clone):

```bash
# 1. Lint & typecheck + standard build (base: '/')
npm --prefix app run lint
npm --prefix app run build

# 2. GitHub Pages build check (base: '/life-ontology-os/')
GITHUB_PAGES=true npm --prefix app run build

# 3. Quick offline parser sanity check (Node 22+)
node --experimental-strip-types -e "
import { parseCheckInText } from './ontology/parser.ts';
import syllabus from './modes/ssc-cgl-hub/syllabus.json' with { type: 'json' };
for (const s of [
  '45m Percentage shortcuts, 20 Qs in 26m, 17 right, weak on successive discounts',
  '0 hrs today, busy day at work'
]) console.log(s, '=>', JSON.stringify(parseCheckInText(s, syllabus.nodes)));
"
```

After UI changes, verify on a mobile viewport (`390×844`):
- Check all 4 tabs (**Learn**, **Practice**, **Cards**, **Log**), Mode Switcher, and Data & Rules sheet.
- Confirm zero JS runtime errors and zero 404s on local assets.

---

## 5. Deployment Runbook (GitHub Pages)

Live URL: **`https://ak1484.github.io/life-ontology-os/`** (HTTPS enforced, source: branch `gh-pages`, path `/`).

**Why `gh-pages` branch instead of `.github/workflows/`?**  
Remote agent tokens scoped without the `workflow` OAuth scope receive HTTP 403 when pushing `.github/workflows/*.yml`. Pushing the built `app/dist` directly to the `gh-pages` branch works reliably and deploys automatically.

```bash
# After committing changes on main:
GITHUB_PAGES=true npm --prefix app run build
rm -rf /tmp/life-ontology-gh-pages
cp -r app/dist /tmp/life-ontology-gh-pages
touch /tmp/life-ontology-gh-pages/.nojekyll
git -C /tmp/life-ontology-gh-pages init -b gh-pages
git -C /tmp/life-ontology-gh-pages add -A
git -C /tmp/life-ontology-gh-pages commit -m "deploy: update GitHub Pages build"
git -C /tmp/life-ontology-gh-pages remote add origin https://github.com/ak1484/life-ontology-os.git
git -C /tmp/life-ontology-gh-pages push -f origin gh-pages
rm -rf /tmp/life-ontology-gh-pages
```

Verify with:
```bash
gh api repos/ak1484/life-ontology-os/pages --jq '{status,html_url,https_enforced}'
curl -sI https://ak1484.github.io/life-ontology-os/ | head -n 3
```
*(Reminder: bump `CACHE_NAME` in `app/public/sw.js` when shipping major asset/shell updates so phones refresh their offline cache promptly.)*
