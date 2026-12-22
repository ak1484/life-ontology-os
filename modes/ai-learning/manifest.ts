import type { ModeManifest } from '@ontology/schema';

export const aiLearningManifest: ModeManifest = {
  id: 'ai-learning',
  name: 'AI Learning & Harnesses',
  shortName: 'AI Learning',
  tagline: 'Agentic harnesses, eval loops & RSI experiments',
  description:
    'Planned separate mode for papers, orchestration patterns, context engineering experiments, and lessons learned while evolving Life Ontology OS itself.',
  status: 'stub',
  icon: 'cpu',
  accent: {
    primary: '#175E63',
    soft: '#ECF5F5',
    onPrimary: '#FFFFFF',
  },
  targetSecPerQ: 60,
  accuracyThresholdPct: 80,
  phaseLabels: {
    concept: 'Paper / Idea',
    pyq: 'Prototype',
    recap: 'Eval Note',
  },
  catalogs: [
    { id: 'harnesses', name: 'Agentic Harnesses & Loops', shortName: 'Harnesses', resources: [] },
    { id: 'context', name: 'Context & Ontology Design', shortName: 'Context', resources: [] },
    { id: 'evals', name: 'Verifiability & Evals', shortName: 'Evals', resources: [] },
  ],
  seedNodes: [],
  seedFlashcards: [],
  seedRules: [],
  plannedCapabilities: [
    'Track Planner → Generator → Evaluator experiments and failure modes',
    'Link real Life Ontology OS improvement passes back to papers & mental models',
    'Flashcards for architectural principles and eval patterns',
    'Cloneable template for spinning up any future learning project',
  ],
  stubStructure: [
    'modes/ai-learning/manifest.ts  ✓ Registered',
    'modes/ai-learning/syllabus.json  (next)',
    'modes/ai-learning/flashcards.json  (next)',
    'modes/ai-learning/rules.json  (next)',
  ],
};
