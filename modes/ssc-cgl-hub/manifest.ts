import type { Catalog, EntityNode, Flashcard, ImprovementRule, ModeManifest } from '@ontology/schema';
import flashcardsRaw from './flashcards.json';
import rulesRaw from './rules.json';
import syllabusRaw from './syllabus.json';

export const sscCglManifest: ModeManifest = {
  id: 'ssc-cgl-hub',
  name: 'SSC CGL 2027 Hub',
  shortName: 'SSC CGL',
  tagline: 'Speed recovery, grammar rules & daily recall',
  description:
    'Divide & conquer prep engine tuned for a variable 0–3 hr/day schedule. 30% rules first, 55% timed PYQs vs 36s/Q target, 15% next-day flashcards.',
  status: 'active',
  icon: 'compass',
  accent: {
    primary: '#1E3A5F',
    soft: '#EEF3F8',
    onPrimary: '#FFFFFF',
  },
  targetSecPerQ: 36,
  accuracyThresholdPct: 80,
  phaseLabels: {
    concept: '30% Concept',
    pyq: '55% PYQs',
    recap: '15% Recap',
  },
  catalogs: syllabusRaw.catalogs as Catalog[],
  seedNodes: syllabusRaw.nodes as EntityNode[],
  seedFlashcards: flashcardsRaw as Flashcard[],
  seedRules: rulesRaw as ImprovementRule[],
};
