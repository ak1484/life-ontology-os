/**
 * Life Ontology OS — Core Control Plane Schema (Unity Catalog–style)
 *
 * Separation of concerns:
 *   - Control Plane (this folder): reusable types, pure engines, parser, local persistence.
 *   - Domain Mode Instances (../modes/<mode-id>/): isolated data & rules implementing ModeManifest.
 *
 * Hierarchy:
 *   Mode (Workspace)
 *     └── Catalog (Group / Subject)
 *           └── EntityNode (Topic / Rule / Concept / Mistake)
 *                 ├── Resource       (YouTube playlist, book, doc, link)
 *                 ├── CheckInLog     (Raw daily text + structured facts)
 *                 ├── PracticeSession (Timed drill → sec/Q vs target)
 *                 ├── Relation       (Cross-node edges: slow_on, depends_on, review_due)
 *                 └── Flashcard      (Spaced-repetition recall unit)
 *   ImprovementRule (versioned config refined from real usage logs)
 */

export type ModeId = 'ssc-cgl-hub' | 'databricks-data' | 'ai-learning' | (string & {});

export type ModeStatus = 'active' | 'stub';

export type NodeStatus = 'not_started' | 'learning' | 'drilling' | 'review' | 'mastered';

/** Divide & Conquer 30 / 55 / 15 phase completion flags on a topic node */
export interface StudyPhases {
  concept: boolean; // ~30%: rule/concept clarity first
  pyq: boolean; // ~55%: timed PYQs (2018–2026)
  recap: boolean; // ~15%: mistake cards & next-day recap
}

export type SpeedBand = 'fast_accurate' | 'accurate_slow' | 'needs_review' | 'untested';

export type RelationType = 'depends_on' | 'slow_on' | 'review_due' | 'reinforces';

export interface Resource {
  id: string;
  type: 'youtube' | 'book' | 'article' | 'pdf' | 'note';
  title: string;
  creator?: string;
  url?: string;
  note?: string;
}

export interface Catalog {
  id: string;
  name: string;
  shortName: string;
  primaryEducator?: string;
  companionBook?: string;
  targetSecPerQ?: number;
  weightageNote?: string;
  resources: Resource[];
}

export interface EntityNode {
  id: string;
  catalogId: string;
  title: string;
  kind: 'topic' | 'rule' | 'concept' | 'mistake';
  priority: 1 | 2 | 3; // 1 = highest yield
  estimatedMinutes: number;
  keyFocus: string;
  status: NodeStatus;
  phases: StudyPhases;
  resources: Resource[];
  /** Aggregated drill metrics updated automatically after each PracticeSession / CheckIn */
  metrics: {
    attempts: number;
    totalQuestions: number;
    totalCorrect: number;
    totalSeconds: number;
    bestSecPerQ?: number;
    lastSecPerQ?: number;
    lastAccuracyPct?: number;
    lastPracticedAt?: string; // ISO string
  };
  notes?: string;
}

export interface Relation {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  type: RelationType;
  note?: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  catalogId: string;
  nodeId?: string;
  front: string;
  back: string;
  tag: 'rule' | 'shortcut' | 'fact' | 'pattern' | 'mistake';
  /** SM-2 lite scheduling state */
  intervalDays: number;
  easeFactor: number;
  reps: number;
  dueDate: string; // YYYY-MM-DD (local date)
  lastReviewedAt?: string;
  source?: 'seed' | 'user' | 'checkin';
}

export type ReviewGrade = 'again' | 'good' | 'easy';

export interface PracticeSession {
  id: string;
  nodeId: string;
  catalogId: string;
  timestamp: string; // ISO string
  questions: number;
  correct: number;
  durationSeconds: number;
  secPerQ: number;
  accuracyPct: number;
  speedBand: SpeedBand;
  source: 'timer' | 'manual' | 'checkin';
  note?: string;
}

export interface ParsedCheckInFacts {
  minutes?: number;
  questions?: number;
  correct?: number;
  accuracyPct?: number;
  secPerQ?: number;
  matchedNodeId?: string;
  matchedCatalogId?: string;
  matchedTopicLabel?: string;
  weakNote?: string;
  isRestDay: boolean;
}

export interface CheckInLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string
  rawText: string;
  parsed: ParsedCheckInFacts;
  appliedToNodeId?: string;
  createdFlashcardId?: string;
}

export interface ImprovementRule {
  id: string;
  version: string;
  label: string;
  description: string;
  key: 'target_sec_per_q' | 'accuracy_threshold_pct' | 'daily_card_cap' | 'phase_split' | 'rest_day_policy';
  value: string | number;
  updatedAt: string;
}

/** Persistent per-mode state stored locally on the device */
export interface ModeState {
  schemaVersion: 1;
  modeId: ModeId;
  nodes: EntityNode[];
  flashcards: Flashcard[];
  sessions: PracticeSession[];
  checkIns: CheckInLog[];
  relations: Relation[];
  rules: ImprovementRule[];
  lastUpdatedAt: string;
}

/** Snapshot envelope for one-tap JSON Export / Import */
export interface OntologyExportSnapshot {
  app: 'life-ontology-os';
  schemaVersion: 1;
  exportedAt: string;
  modeId: ModeId;
  modeName: string;
  state: ModeState;
}

export interface ModeAccent {
  primary: string;
  soft: string;
  onPrimary: string;
}

export interface ModeManifest {
  id: ModeId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  status: ModeStatus;
  icon: 'compass' | 'database' | 'cpu' | 'layers';
  accent: ModeAccent;
  targetSecPerQ: number;
  accuracyThresholdPct: number;
  phaseLabels: {
    concept: string;
    pyq: string;
    recap: string;
  };
  catalogs: Catalog[];
  seedNodes: EntityNode[];
  seedFlashcards: Flashcard[];
  seedRules: ImprovementRule[];
  plannedCapabilities?: string[];
  stubStructure?: string[];
}
