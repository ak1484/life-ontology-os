import { createSeedModeState } from './engine';
import type { ModeId, ModeManifest, ModeState, OntologyExportSnapshot } from './schema';

const STORAGE_PREFIX = 'life_ontology_os:v1:mode:';
const ACTIVE_MODE_KEY = 'life_ontology_os:v1:active_mode';

function getStorageKey(modeId: ModeId): string {
  return `${STORAGE_PREFIX}${modeId}`;
}

export function loadActiveModeId(fallback: ModeId = 'ssc-cgl-hub'): ModeId {
  try {
    const saved = window.localStorage.getItem(ACTIVE_MODE_KEY);
    return (saved as ModeId) || fallback;
  } catch {
    return fallback;
  }
}

export function saveActiveModeId(modeId: ModeId): void {
  try {
    window.localStorage.setItem(ACTIVE_MODE_KEY, modeId);
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function loadModeState(manifest: ModeManifest): ModeState {
  try {
    const raw = window.localStorage.getItem(getStorageKey(manifest.id));
    if (!raw) return createSeedModeState(manifest);
    const parsed = JSON.parse(raw) as Partial<ModeState>;
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.nodes)) {
      return createSeedModeState(manifest);
    }
    return {
      schemaVersion: 1,
      modeId: manifest.id,
      nodes: parsed.nodes,
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
      relations: Array.isArray(parsed.relations) ? parsed.relations : [],
      rules: Array.isArray(parsed.rules) && parsed.rules.length > 0 ? parsed.rules : manifest.seedRules,
      lastUpdatedAt: parsed.lastUpdatedAt || new Date().toISOString(),
    };
  } catch {
    return createSeedModeState(manifest);
  }
}

export function saveModeState(state: ModeState): boolean {
  try {
    const next: ModeState = {
      ...state,
      lastUpdatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(getStorageKey(state.modeId), JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function buildExportSnapshot(manifest: ModeManifest, state: ModeState): OntologyExportSnapshot {
  return {
    app: 'life-ontology-os',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    modeId: manifest.id,
    modeName: manifest.name,
    state,
  };
}

export function downloadSnapshotJson(manifest: ModeManifest, state: ModeState): string {
  const snapshot = buildExportSnapshot(manifest, state);
  const datePart = snapshot.exportedAt.slice(0, 10);
  const filename = `${manifest.id}-snapshot-${datePart}.json`;
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export function parseImportSnapshot(
  rawJson: string,
  expectedModeId: ModeId,
): { ok: true; state: ModeState; exportedAt?: string } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON file.' };
    }

    // Accept either wrapped OntologyExportSnapshot or raw ModeState
    const stateCandidate: Partial<ModeState> =
      parsed.app === 'life-ontology-os' && parsed.state ? parsed.state : parsed;

    if (parsed.app === 'life-ontology-os' && parsed.modeId && parsed.modeId !== expectedModeId) {
      return {
        ok: false,
        error: `This backup belongs to "${parsed.modeId}". Switch to that mode before importing.`,
      };
    }

    if (
      stateCandidate.schemaVersion !== 1 ||
      !Array.isArray(stateCandidate.nodes) ||
      !Array.isArray(stateCandidate.flashcards)
    ) {
      return { ok: false, error: 'Backup does not match Life Ontology OS v1 schema.' };
    }

    return {
      ok: true,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : undefined,
      state: {
        schemaVersion: 1,
        modeId: expectedModeId,
        nodes: stateCandidate.nodes,
        flashcards: stateCandidate.flashcards,
        sessions: Array.isArray(stateCandidate.sessions) ? stateCandidate.sessions : [],
        checkIns: Array.isArray(stateCandidate.checkIns) ? stateCandidate.checkIns : [],
        relations: Array.isArray(stateCandidate.relations) ? stateCandidate.relations : [],
        rules: Array.isArray(stateCandidate.rules) ? stateCandidate.rules : [],
        lastUpdatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Make sure the file is valid.' };
  }
}
