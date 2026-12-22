import type { ModeId, ModeManifest } from '@ontology/schema';
import { aiLearningManifest } from './ai-learning/manifest';
import { databricksManifest } from './databricks-data/manifest';
import { sscCglManifest } from './ssc-cgl-hub/manifest';

/**
 * Central Mode Registry (Unity-style workspace catalog).
 *
 * Adding a new learning app later is 3 steps:
 *   1. Create modes/<new-mode>/manifest.ts (+ syllabus/flashcards/rules JSON)
 *   2. Import and append it to MODE_REGISTRY below
 *   3. Everything else (UI shell, offline storage, parser, export/import) works automatically.
 */
export const MODE_REGISTRY: ModeManifest[] = [
  sscCglManifest,
  databricksManifest,
  aiLearningManifest,
];

export const DEFAULT_MODE_ID: ModeId = 'ssc-cgl-hub';

export function getModeManifest(modeId: ModeId): ModeManifest {
  return MODE_REGISTRY.find((m) => m.id === modeId) ?? sscCglManifest;
}
