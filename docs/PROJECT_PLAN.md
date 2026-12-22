# Life Ontology OS — Complete Plan & Discussion Handoff

> **Created:** December 22, 2026  
> **Repository:** `ak1484/life-ontology-os` (private)  
> **Purpose:** Single source of truth capturing all strategic context, career reasoning, SSC CGL 2027 prep strategy, Unity-style ontology design, and V1 build specs so development can start cleanly in a new project/conversation.

---

## 1. Strategic Context & Why This Project Exists

### The 2026 AI Landscape (Expert Consensus)
* **Recursive Self-Improvement (RSI):** In Dec 2026, Anthropic published research (*Recursive Self-Improvement and the Pace of AI Progress*; *Piloting a speed limit on AI self-improvement*), with FT reporting Anthropic expects meaningful RSI by mid-2027. Crucially, RSI accelerates building next-gen models and tools, but humans still own **direction, problem selection, ontology/meaning, and verification**.
* **AI Writing Most Code:** Inside Anthropic, over 80% of new internal code was written by Claude by May 2026 (90%+ later in the year).
* **Shift from Coding → Harnesses & Context Engineering:**
  * Anthropic's *2026 Agentic Coding Trends Report* frames agents as **harnesses** (Planner → Generator → Evaluator loops, sandboxes, context resets).
  * Andrej Karpathy's *Software 3.0 / Agentic Engineering* framing: the context window is the program, the LLM is the interpreter, and **verifiability** is the core lever (*traditional software automates what you can specify; AI automates what you can verify*).
* **Enterprise RAG Reality Check:** Naive RAG (embed → vector search → prompt) hits a **70–80% precision ceiling**. Failures come from broken **context architecture, tribal knowledge trapped in meetings, stale design docs, and missing ontology**—not weak models.

### Code vs. Orchestration vs. Ontology
| Layer | Role in the Future | Human Leverage |
| :--- | :--- | :--- |
| **Code** | Commodity output (AI writes most of it) | Still need fluency to read, audit, debug, and spot bad architecture |
| **Orchestration (Harness)** | Multi-agent workflows, routing, permissions, eval gates | **High** — reliable closed loops beat clever prompts |
| **Ontology (Meaning & Memory)** | Entities, rules, relationships, living documentation | **Highest** — AI fails in enterprises when meaning breaks |

### Career & Security Decision Summary
* **Primary Track:** Keep the current Databricks partner job for steady income. Gradually pivot day-job ownership from manual ticket triage toward **context architecture, documentation sync, and evaluation harnesses**.
* **Calm Side Track (No Burnout):** Prepare for **SSC CGL 2027** as a long-term stability backup **without quitting the job** (end-to-end government cycle is ~12–18+ months, not 6 months).
* **What Doesn't Get Copied:** Standalone templates or raw code are easily cloned. Trust, domain context, distribution, and owning real outcomes are not. Build `Life Ontology OS` first to solve your own life/exam workflow, and treat it as a living system that compounds your personal clarity.

---

## 2. User Profile & SSC CGL 2027 Strategy

### Background & Exact Bottlenecks
* **Academic baseline:** IIT (JEE Advanced) **AIR 1484 (General)** — raw analytical & mathematical ceiling is very high.
* **Gap:** Has not practiced fast exam math for **5–7 years**.
* **Core Bottlenecks:**
  1. **Maths & Reasoning Speed:** Can solve problems, but takes too long. With **sectional timing** (Tier 1: **15 min per 25-question section = ~36 sec/Q**), speed recovery is priority #1.
  2. **English Grammar:** Weak on formal grammar rules / error spotting (huge weightage in Tier 2: 45 Qs, 135 marks, 40 min).
  3. **GK / General Awareness:** Has not studied static GK or current affairs before; needs high-yield, visual, spaced-repetition recall.
* **Daily Schedule Reality:** Variable commitment — **2–3 hours on good days, 0 hours on busy/low-energy days**. The app must **never** punish missed days with brittle calendars; it must show *"next in queue + yesterday's flashcards"* so even 5 minutes maintains momentum.

### SSC CGL 2026 / 2027 Timeline Snapshot (as of Dec 2026)
* **SSC CGL 2026:** Tier 1 held Sept 30 – Oct 28, 2026; Tier 2 expected early 2027 (~10,731 tentative vacancies).
* **SSC CGL 2027 (Target Cycle):**
  * Notification (tentative): **March–June 2027**
  * Tier 1 (tentative): **August–October 2027**
  * Tier 2 (tentative): **Late 2027 / Early 2028**
  * Realistic joining: **12–18+ months from Dec 2026**

### Study Method: Divide & Conquer Hybrid (Not PYQs Alone)
Per topic split:
* **30% Concept / Rule First** (skip beginner math derivations; focus deeply on English grammar rules and structured GK mental maps).
* **55% Timed PYQs (2018–2026 focus)** — practice under strict sectional clock (36s/Q Tier 1 target) to match modern wording and speed.
* **15% Flashcards & Mistake Recap** — every missed rule, slow shortcut, or forgotten GK fact becomes a flashcard reviewed the next day.

---

## 3. Curated YouTube Educators (1-Teacher-Per-Subject Rule)

To avoid channel-hopping and passive watching, commit to **one primary educator per subject** (switch only for a specific unclear sub-topic):

| Subject | Primary Educator / Channel | Key Playlist / Focus | Notes for This Profile |
| :--- | :--- | :--- | :--- |
| **Maths** | **Gagan Pratap Maths** (or **Abhinay Maths**) | Type-wise marathons / *88 Days Complete Course* | Watch at 1.25x–1.5x; focus on shortcuts & PYQ speed, not basic theory |
| **Maths (Alt / Mock Analysis)** | **RBE (Shubham Jain)** | Live mock analyses & Tier 2 standards | Data-driven shift & cutoff analysis |
| **English (Grammar)** | **Rani Ma'am** + **Neetu Singh Ma'am** | *60 Important Rules of Grammar* + *Plinth to Paramount* | Core focus area: learn the underlying rule, then drill error spotting |
| **GK / General Awareness** | **Parmar SSC** (+ **Parcham Classes**) | *Blitz Series*, Polity/History/Geography; visual Static GK | High-density, zero fluff; ideal for turning into flashcards |
| **Reasoning** | **e1 Coaching Center (Kamal Sir)** or **Piyush Varshney Sir** | Recent 2025–2026 playlists | Recent papers include harder analytical/puzzle & series patterns |

**Minimalist Companion Books (Optional Pairings):**
* Maths: *Pinnacle SSC Maths 6800+ TCS PYQ* (or Kiran)
* English: *Neetu Singh Vol 1* + *Black Book of English Vocabulary*
* Reasoning: *Pinnacle SSC Reasoning Chapter-Wise TCS PYQ*
* GK: *Lucent's GK* (History/Polity) + *Pinnacle SSC GK 6500+ TCS MCQs*

---

## 4. `Life Ontology OS` — Unity-Style Architecture

Inspired by **Databricks Unity Catalog**: keep the **Control Plane / Abstraction Layer** completely separate from **Domain Mode Instances**.

### Control Plane (Reusable Engine)
```text
Workspace / Mode    →  "ssc-cgl-hub" | "databricks-data" | "ai-learning"
  └── Group/Catalog →  e.g. Quant, English, GK, Reasoning  (or Pipelines, Design Docs, Papers)
        └── Entity/Node  →  Topic, Rule, Mistake, Task, Concept (status, mastery, priority)
              ├── Resource       →  YouTube video/playlist, book chapter, PDF, external link
              ├── CheckInLog     →  Raw daily text + structured facts (mins, Qs, accuracy, sec/Q)
              ├── Relation/Link  →  Cross-node edges (e.g. "slow_on", "depends_on", "review_due")
              └── Metric         →  Speed (sec/Q), accuracy %, confidence, streak
ImprovementRule     →  Versioned config/rules refined weekly from real usage logs
```

### Target Repository Layout
```text
life-ontology-os/
├── README.md
├── docs/
│   └── PROJECT_PLAN.md          # This handoff document
├── ontology/                    # Shared TypeScript/JSON schemas & seed utilities
├── modes/
│   ├── ssc-cgl-hub/             # Active Mode (V1)
│   │   ├── syllabus.json        # Divide & conquer topic tree + curated YouTube links
│   │   ├── flashcards.json      # Starter cards (English rules, GK high-yield, Maths shortcuts)
│   │   └── checkins/            # Exported JSON snapshots from mobile (optional Git backup)
│   ├── databricks-data/         # Stub mode (Unity Catalog, RAG evals, data books)
│   └── ai-learning/             # Stub mode (harnesses, orchestration, RSI notes)
└── app/                         # Mobile-first React + Vite PWA (local-first, offline-capable)
```

---

## 5. V1 Minimal Feature Spec (Mobile-First Local PWA)

1. **Mode Switcher:** Clean switcher between **SSC CGL Hub** (active), **Databricks / Data Books** (stub), and **AI Learning** (stub) using the same underlying engine.
2. **SSC CGL Hub — 4 Sub-Modes:**
   * **Learn:** Divide & conquer checklist per subject (Quant, English, GK, Reasoning) with direct YouTube links, 30/55/15 status pills, and zero clutter.
   * **Practice (Speed Recovery):** Built-in timed drill session tracker logging `questions`, `correct`, and `total time` → automatically computes **sec/question** vs. the **36s Tier 1 target** and flags chapters as *Fast & Accurate*, *Accurate but Slow*, or *Needs Review*.
   * **Flashcards (Yesterday's Recap):** Swipe/tap card queue for English grammar rules, GK facts, and Maths shortcuts (simple *Again / Good / Easy* spaced repetition). Supports adding new cards from mistakes.
   * **Daily Check-In (Chat Log):** Free-text box where you type what you did today (e.g., *"45m Percentage shortcuts, 20 Qs in 26m, 17 right, weak on successive discounts"*). A local offline parser extracts minutes, topic, Qs, accuracy, and speed—updating mastery & tomorrow's recap queue automatically. Works gracefully for 0-hour days.
3. **Local-First Persistence:**
   * Stored in `localStorage` / IndexedDB on the user's phone (no backend required, zero hosting cost, works offline).
   * Installable as a mobile web app (**Add to Home Screen** via PWA manifest).
   * One-tap **Export / Import JSON** so logs can be backed up to GitHub and fed into weekly improvement passes.

---

## 6. Recursive Self-Improvement Loop (Practical, Grounded)

1. **Ship Minimal V1** → use it daily on mobile for 1 week.
2. **Export Check-In JSON** → drop it into `modes/ssc-cgl-hub/checkins/`.
3. **Weekly Review with AI:** Analyze real bottlenecks (e.g., *"Geometry stuck at 78s/Q"*, *"GK cards piling up unread"*, *"skipped 3 days in a row"*).
4. **Evolve the Ontology & App:** Adjust `ImprovementRule` configs, prune unused UI, tighten drills, commit & push to `ak1484/life-ontology-os`.

---

## 7. Next Steps for the New Project / Conversation

When opening the fresh project/conversation connected to `ak1484/life-ontology-os`:
1. Ask the agent to read `docs/PROJECT_PLAN.md`.
2. Scaffold `ontology/` (shared types & mode registry) and `modes/ssc-cgl-hub/` (starter syllabus + curated YouTube links + starter English/GK/Maths flashcards).
3. Build `app/` as a clean, fast, mobile-first **React + Vite PWA** (Vanilla CSS, offline `localStorage`, JSON export/import, built-in speed-drill timer, flashcard spaced repetition, and daily chat check-in parser).
4. Run `npm run build` to verify, test visually in the browser on mobile viewport, and push to `main`.
