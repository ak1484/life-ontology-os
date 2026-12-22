import type {
  EntityNode,
  Flashcard,
  ModeManifest,
  ModeState,
  PracticeSession,
  ReviewGrade,
  SpeedBand,
} from './schema';

/** Return YYYY-MM-DD in the user's local timezone */
export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getLocalDateString(dt);
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Classify drill performance against target sec/Q and accuracy threshold.
 * - Fast & Accurate: secPerQ <= target && accuracyPct >= threshold
 * - Accurate but Slow: secPerQ > target && accuracyPct >= Math.max(70, threshold - 5)
 * - Needs Review: below accuracy threshold
 */
export function classifySpeedBand(
  secPerQ: number,
  accuracyPct: number,
  targetSecPerQ = 36,
  accuracyThresholdPct = 80,
): SpeedBand {
  if (!Number.isFinite(secPerQ) || secPerQ <= 0) return 'untested';
  const slowAccuracyFloor = Math.max(70, accuracyThresholdPct - 5);
  if (accuracyPct < slowAccuracyFloor) return 'needs_review';
  if (secPerQ <= targetSecPerQ && accuracyPct >= accuracyThresholdPct) return 'fast_accurate';
  if (secPerQ <= targetSecPerQ && accuracyPct >= slowAccuracyFloor) return 'needs_review';
  return 'accurate_slow';
}

export function getSpeedBandLabel(band: SpeedBand): string {
  switch (band) {
    case 'fast_accurate':
      return 'Fast & Accurate';
    case 'accurate_slow':
      return 'Accurate, Slow';
    case 'needs_review':
      return 'Needs Review';
    default:
      return 'Untested';
  }
}

export function getNodeSpeedBand(
  node: EntityNode,
  targetSecPerQ = 36,
  accuracyThresholdPct = 80,
): SpeedBand {
  if (node.metrics.attempts === 0 || node.metrics.lastSecPerQ == null || node.metrics.lastAccuracyPct == null) {
    return 'untested';
  }
  return classifySpeedBand(
    node.metrics.lastSecPerQ,
    node.metrics.lastAccuracyPct,
    targetSecPerQ,
    accuracyThresholdPct,
  );
}

/** Format seconds as M:SS or H:MM:SS */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Simple, resilient SM-2 lite spaced repetition update.
 * - again: reset reps, due tomorrow (so mistakes reliably surface in Yesterday's Recap)
 * - good:  1d → 3d → round(interval * ease)
 * - easy:  3d → round(interval * ease * 1.3)
 */
export function scheduleFlashcardReview(
  card: Flashcard,
  grade: ReviewGrade,
  todayStr: string = getLocalDateString(),
): Flashcard {
  let reps = card.reps;
  let ease = card.easeFactor || 2.3;
  let intervalDays = card.intervalDays || 0;

  if (grade === 'again') {
    reps = 0;
    intervalDays = 0; // Stays in today's session or re-queued immediately by caller; stored as tomorrow if desired
    ease = Math.max(1.5, Number((ease - 0.2).toFixed(2)));
    return {
      ...card,
      reps,
      easeFactor: ease,
      intervalDays: 1,
      dueDate: addDaysToDateString(todayStr, 1),
      lastReviewedAt: new Date().toISOString(),
    };
  }

  if (grade === 'good') {
    if (reps === 0) intervalDays = 1;
    else if (reps === 1) intervalDays = 3;
    else intervalDays = Math.max(4, Math.round(intervalDays * ease));
    reps += 1;
  } else {
    // easy
    if (reps === 0) intervalDays = 3;
    else if (reps === 1) intervalDays = 6;
    else intervalDays = Math.max(7, Math.round(intervalDays * ease * 1.3));
    reps += 1;
    ease = Math.min(2.8, Number((ease + 0.12).toFixed(2)));
  }

  return {
    ...card,
    reps,
    easeFactor: ease,
    intervalDays,
    dueDate: addDaysToDateString(todayStr, intervalDays),
    lastReviewedAt: new Date().toISOString(),
  };
}

export function getDueFlashcards(cards: Flashcard[], todayStr: string = getLocalDateString()): Flashcard[] {
  return cards
    .filter((c) => c.dueDate <= todayStr)
    .sort((a, b) => {
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return a.reps - b.reps;
    });
}

/** Pick the next best topic in queue without punishing missed days */
export function pickNextInQueue(
  nodes: EntityNode[],
  targetSecPerQ = 36,
  accuracyThresholdPct = 80,
): EntityNode | null {
  if (nodes.length === 0) return null;

  const active = nodes.filter((n) => n.status !== 'mastered');
  const pool = active.length > 0 ? active : nodes;

  const score = (n: EntityNode): number => {
    const band = getNodeSpeedBand(n, targetSecPerQ, accuracyThresholdPct);
    let s = 0;
    // Prefer items already in motion (review / drilling / learning)
    if (n.status === 'review') s += 50;
    if (n.status === 'drilling') s += 40;
    if (n.status === 'learning') s += 35;
    // Prefer flagged bottlenecks
    if (band === 'needs_review') s += 45;
    if (band === 'accurate_slow') s += 30;
    // Higher yield priority
    s += (4 - n.priority) * 12;
    // Slightly prefer partially completed divide & conquer nodes
    const doneCount = Number(n.phases.concept) + Number(n.phases.pyq) + Number(n.phases.recap);
    if (doneCount === 1 || doneCount === 2) s += 15;
    return s;
  };

  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

/** Apply a PracticeSession onto the target EntityNode's aggregated metrics and status */
export function applySessionToNode(
  node: EntityNode,
  session: PracticeSession,
  targetSecPerQ = 36,
  accuracyThresholdPct = 80,
): EntityNode {
  const totalQuestions = node.metrics.totalQuestions + session.questions;
  const totalCorrect = node.metrics.totalCorrect + session.correct;
  const totalSeconds = node.metrics.totalSeconds + session.durationSeconds;
  const bestSecPerQ =
    node.metrics.bestSecPerQ == null
      ? session.secPerQ
      : Math.min(node.metrics.bestSecPerQ, session.secPerQ);

  const band = classifySpeedBand(session.secPerQ, session.accuracyPct, targetSecPerQ, accuracyThresholdPct);

  let nextStatus = node.status;
  if (band === 'needs_review') nextStatus = 'review';
  else if (band === 'fast_accurate' && node.phases.concept && node.phases.recap) nextStatus = 'mastered';
  else if (node.status === 'not_started' || node.status === 'learning') nextStatus = 'drilling';

  return {
    ...node,
    status: nextStatus,
    phases: {
      ...node.phases,
      pyq: true,
    },
    metrics: {
      attempts: node.metrics.attempts + 1,
      totalQuestions,
      totalCorrect,
      totalSeconds,
      bestSecPerQ: Number(bestSecPerQ.toFixed(1)),
      lastSecPerQ: Number(session.secPerQ.toFixed(1)),
      lastAccuracyPct: Math.round(session.accuracyPct),
      lastPracticedAt: session.timestamp,
    },
  };
}

/** Read numeric improvement rule value with safe fallback */
export function getRuleNumber(state: ModeState, key: string, fallback: number): number {
  const rule = state.rules.find((r) => r.key === key);
  if (!rule) return fallback;
  const n = typeof rule.value === 'number' ? rule.value : Number(rule.value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Create fresh ModeState from a ModeManifest */
export function createSeedModeState(manifest: ModeManifest): ModeState {
  const today = getLocalDateString();
  return {
    schemaVersion: 1,
    modeId: manifest.id,
    nodes: manifest.seedNodes.map((n) => ({
      ...n,
      phases: { ...n.phases },
      metrics: { ...n.metrics },
      resources: [...n.resources],
    })),
    flashcards: manifest.seedFlashcards.map((c) => ({
      ...c,
      // Ensure starter cards are immediately available on day 1 if dueDate is blank
      dueDate: c.dueDate || today,
    })),
    sessions: [],
    checkIns: [],
    relations: [],
    rules: manifest.seedRules.map((r) => ({ ...r })),
    lastUpdatedAt: new Date().toISOString(),
  };
}

/** Compute overall catalog progress summary */
export function getCatalogSummary(nodes: EntityNode[], catalogId: string) {
  const items = nodes.filter((n) => n.catalogId === catalogId);
  const total = items.length;
  const mastered = items.filter((n) => n.status === 'mastered').length;
  const phaseStepsTotal = total * 3;
  const phaseStepsDone = items.reduce(
    (sum, n) => sum + Number(n.phases.concept) + Number(n.phases.pyq) + Number(n.phases.recap),
    0,
  );
  const pct = phaseStepsTotal > 0 ? Math.round((phaseStepsDone / phaseStepsTotal) * 100) : 0;
  return { total, mastered, pct, phaseStepsDone, phaseStepsTotal };
}

/** Compute today's gentle activity summary from sessions & check-ins */
export function getTodayStats(
  sessions: PracticeSession[],
  checkIns: { date: string; parsed: { minutes?: number; questions?: number } }[],
  todayStr: string = getLocalDateString(),
) {
  const todaySessions = sessions.filter((s) => s.timestamp.slice(0, 10) === todayStr);
  const todayCheckIns = checkIns.filter((c) => c.date === todayStr);

  const sessionMins = Math.round(todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60);
  const checkInMins = todayCheckIns.reduce((acc, c) => acc + (c.parsed.minutes ?? 0), 0);
  const sessionQs = todaySessions.reduce((acc, s) => acc + s.questions, 0);

  return {
    minutes: Math.max(sessionMins, checkInMins),
    questions: sessionQs,
    sessionsCount: todaySessions.length,
    checkInsCount: todayCheckIns.length,
  };
}
