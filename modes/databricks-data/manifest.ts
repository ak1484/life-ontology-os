import type { ModeManifest } from '@ontology/schema';

export const databricksManifest: ModeManifest = {
  id: 'databricks-data',
  name: 'Databricks & Data Books',
  shortName: 'Databricks',
  tagline: 'Unity Catalog, Spark internals & RAG context design',
  description:
    'Planned separate mode on the exact same Life Ontology OS engine — turn engineering books, pipeline notes, and day-job context architecture into nodes, flashcards, and check-ins.',
  status: 'stub',
  icon: 'database',
  accent: {
    primary: '#B5452B',
    soft: '#FBF0EC',
    onPrimary: '#FFFFFF',
  },
  targetSecPerQ: 60,
  accuracyThresholdPct: 80,
  phaseLabels: {
    concept: 'Read / Notes',
    pyq: 'Build / Lab',
    recap: 'Card Recap',
  },
  catalogs: [
    { id: 'unity', name: 'Unity Catalog & Governance', shortName: 'Unity', resources: [] },
    { id: 'spark', name: 'Spark & Delta Lake Internals', shortName: 'Spark', resources: [] },
    { id: 'rag', name: 'Enterprise RAG & Context Eval', shortName: 'RAG', resources: [] },
    { id: 'books', name: 'Data Engineering Books', shortName: 'Books', resources: [] },
  ],
  seedNodes: [],
  seedFlashcards: [],
  seedRules: [],
  plannedCapabilities: [
    'Catalogs for Unity Catalog, Spark/Delta, RAG Evaluation, and DDIA-style book notes',
    'Hands-on lab & ticket-pattern check-in parser (replacing Qs/sec with lab milestones)',
    'Spaced-repetition cards for SQL/PySpark gotchas, architecture trade-offs, and interview facts',
    'Separate localStorage namespace + independent JSON export snapshots',
  ],
  stubStructure: [
    'modes/databricks-data/manifest.ts  ✓ Registered',
    'modes/databricks-data/syllabus.json  (next)',
    'modes/databricks-data/flashcards.json  (next)',
    'modes/databricks-data/rules.json  (next)',
  ],
};
