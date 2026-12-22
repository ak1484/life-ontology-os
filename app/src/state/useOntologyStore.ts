import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_MODE_ID, getModeManifest } from '@modes/registry';
import {
  applySessionToNode,
  classifySpeedBand,
  createSeedModeState,
  generateId,
  getDueFlashcards,
  getLocalDateString,
  getRuleNumber,
  getTodayStats,
  pickNextInQueue,
  scheduleFlashcardReview,
} from '@ontology/engine';
import { parseCheckInText } from '@ontology/parser';
import type {
  CheckInLog,
  Flashcard,
  ModeId,
  ModeState,
  NodeStatus,
  PracticeSession,
  ReviewGrade,
  StudyPhases,
} from '@ontology/schema';
import {
  downloadSnapshotJson,
  loadActiveModeId,
  loadModeState,
  parseImportSnapshot,
  saveActiveModeId,
  saveModeState,
} from '@ontology/storage';

export function useOntologyStore() {
  const [activeModeId, setActiveModeIdState] = useState<ModeId>(() => loadActiveModeId(DEFAULT_MODE_ID));
  const manifest = useMemo(() => getModeManifest(activeModeId), [activeModeId]);
  const [state, setState] = useState<ModeState>(() => loadModeState(getModeManifest(activeModeId)));

  // Reload isolated state whenever user switches modes
  const switchMode = useCallback((nextModeId: ModeId) => {
    const nextManifest = getModeManifest(nextModeId);
    saveActiveModeId(nextModeId);
    setActiveModeIdState(nextModeId);
    setState(loadModeState(nextManifest));
  }, []);

  // Persist every active-mode mutation locally on device
  useEffect(() => {
    if (manifest.status === 'active') {
      saveModeState(state);
    }
  }, [state, manifest.status]);

  const targetSecPerQ = useMemo(
    () => getRuleNumber(state, 'target_sec_per_q', manifest.targetSecPerQ),
    [state, manifest.targetSecPerQ],
  );
  const accuracyThresholdPct = useMemo(
    () => getRuleNumber(state, 'accuracy_threshold_pct', manifest.accuracyThresholdPct),
    [state, manifest.accuracyThresholdPct],
  );

  const todayStr = getLocalDateString();

  const dueCards = useMemo(() => getDueFlashcards(state.flashcards, todayStr), [state.flashcards, todayStr]);

  const nextNode = useMemo(
    () => pickNextInQueue(state.nodes, targetSecPerQ, accuracyThresholdPct),
    [state.nodes, targetSecPerQ, accuracyThresholdPct],
  );

  const todayStats = useMemo(
    () => getTodayStats(state.sessions, state.checkIns, todayStr),
    [state.sessions, state.checkIns, todayStr],
  );

  // Toggle a Divide & Conquer phase pill (30% Concept / 55% PYQs / 15% Recap)
  const toggleNodePhase = useCallback((nodeId: string, phase: keyof StudyPhases) => {
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        const phases = { ...node.phases, [phase]: !node.phases[phase] };
        const count = Number(phases.concept) + Number(phases.pyq) + Number(phases.recap);
        let status: NodeStatus = node.status;
        if (count === 3 && node.status !== 'review') status = 'mastered';
        else if (count === 0 && node.status === 'mastered') status = 'not_started';
        else if (count > 0 && node.status === 'not_started') status = phases.pyq ? 'drilling' : 'learning';
        else if (count < 3 && node.status === 'mastered') status = 'drilling';
        return { ...node, phases, status };
      }),
    }));
  }, []);

  const updateNodeStatus = useCallback((nodeId: string, status: NodeStatus) => {
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, status } : n)),
    }));
  }, []);

  // Log a timed or manual speed drill session and update the node's metrics automatically
  const recordPracticeSession = useCallback(
    (input: {
      nodeId: string;
      questions: number;
      correct: number;
      durationSeconds: number;
      source: 'timer' | 'manual' | 'checkin';
      note?: string;
    }): PracticeSession | null => {
      const node = state.nodes.find((n) => n.id === input.nodeId);
      if (!node || input.questions <= 0 || input.durationSeconds <= 0) return null;

      const correct = Math.min(Math.max(0, input.correct), input.questions);
      const secPerQ = Number((input.durationSeconds / input.questions).toFixed(1));
      const accuracyPct = Math.round((correct / input.questions) * 100);
      const speedBand = classifySpeedBand(secPerQ, accuracyPct, targetSecPerQ, accuracyThresholdPct);

      const session: PracticeSession = {
        id: generateId('ses'),
        nodeId: node.id,
        catalogId: node.catalogId,
        timestamp: new Date().toISOString(),
        questions: input.questions,
        correct,
        durationSeconds: Math.round(input.durationSeconds),
        secPerQ,
        accuracyPct,
        speedBand,
        source: input.source,
        note: input.note?.trim() || undefined,
      };

      setState((prev) => ({
        ...prev,
        sessions: [session, ...prev.sessions],
        nodes: prev.nodes.map((n) =>
          n.id === node.id ? applySessionToNode(n, session, targetSecPerQ, accuracyThresholdPct) : n,
        ),
        relations:
          speedBand === 'accurate_slow' || speedBand === 'needs_review'
            ? [
                {
                  id: generateId('rel'),
                  fromNodeId: node.id,
                  toNodeId: node.id,
                  type: speedBand === 'needs_review' ? 'review_due' : 'slow_on',
                  note: `${secPerQ}s/Q • ${accuracyPct}%`,
                  createdAt: session.timestamp,
                },
                ...prev.relations.slice(0, 60),
              ]
            : prev.relations,
      }));

      return session;
    },
    [state.nodes, targetSecPerQ, accuracyThresholdPct],
  );

  // Add a new flashcard (from mistakes, Learn view, or Flashcards view)
  const addFlashcard = useCallback(
    (input: {
      catalogId: string;
      nodeId?: string;
      front: string;
      back: string;
      tag: Flashcard['tag'];
      source?: Flashcard['source'];
      dueTomorrow?: boolean;
    }): Flashcard | null => {
      const front = input.front.trim();
      const back = input.back.trim();
      if (!front || !back) return null;

      const today = getLocalDateString();
      const dueDate = input.dueTomorrow
        ? (() => {
            const d = new Date();
            d.setDate(d.getDate() + 1);
            return getLocalDateString(d);
          })()
        : today;

      const card: Flashcard = {
        id: generateId('fc'),
        catalogId: input.catalogId,
        nodeId: input.nodeId,
        front,
        back,
        tag: input.tag,
        intervalDays: 0,
        easeFactor: 2.3,
        reps: 0,
        dueDate,
        source: input.source ?? 'user',
      };

      setState((prev) => ({
        ...prev,
        flashcards: [card, ...prev.flashcards],
        nodes: input.nodeId
          ? prev.nodes.map((n) =>
              n.id === input.nodeId ? { ...n, phases: { ...n.phases, recap: true } } : n,
            )
          : prev.nodes,
      }));

      return card;
    },
    [],
  );

  const reviewFlashcard = useCallback((cardId: string, grade: ReviewGrade) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((c) => (c.id === cardId ? scheduleFlashcardReview(c, grade) : c)),
    }));
  }, []);

  const deleteFlashcard = useCallback((cardId: string) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((c) => c.id !== cardId),
    }));
  }, []);

  // Save free-text daily check-in, run offline parser, optionally update topic & create mistake card
  const addCheckIn = useCallback(
    (rawText: string, createCardFromWeakNote: boolean): { log: CheckInLog; createdCard: boolean } | null => {
      const trimmed = rawText.trim();
      if (!trimmed) return null;

      const parsed = parseCheckInText(trimmed, state.nodes);
      const now = new Date();
      const date = getLocalDateString(now);
      const timestamp = now.toISOString();

      let createdCardId: string | undefined;
      let newCard: Flashcard | undefined;

      if (createCardFromWeakNote && parsed.weakNote) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        newCard = {
          id: generateId('fc'),
          catalogId: parsed.matchedCatalogId ?? manifest.catalogs[0]?.id ?? 'quant',
          nodeId: parsed.matchedNodeId,
          front: `Recap (${parsed.matchedTopicLabel ?? 'Check-in note'}): What tripped you up?`,
          back: parsed.weakNote,
          tag: 'mistake',
          intervalDays: 0,
          easeFactor: 2.3,
          reps: 0,
          dueDate: getLocalDateString(tomorrow),
          source: 'checkin',
        };
        createdCardId = newCard.id;
      }

      const log: CheckInLog = {
        id: generateId('chk'),
        date,
        timestamp,
        rawText: trimmed,
        parsed,
        appliedToNodeId: parsed.matchedNodeId,
        createdFlashcardId: createdCardId,
      };

      // If check-in contains structured drill numbers + matched topic, also record session!
      const canCreateSession =
        Boolean(parsed.matchedNodeId) &&
        parsed.questions != null &&
        parsed.questions > 0 &&
        parsed.secPerQ != null &&
        parsed.secPerQ > 0 &&
        parsed.correct != null;

      const newSession: PracticeSession | undefined = canCreateSession
        ? (() => {
            const q = parsed.questions!;
            const c = Math.min(Math.max(0, parsed.correct!), q);
            const dur = Math.round(parsed.secPerQ! * q);
            const acc = Math.round((c / q) * 100);
            const band = classifySpeedBand(parsed.secPerQ!, acc, targetSecPerQ, accuracyThresholdPct);
            return {
              id: generateId('ses'),
              nodeId: parsed.matchedNodeId!,
              catalogId: parsed.matchedCatalogId ?? manifest.catalogs[0]?.id ?? 'quant',
              timestamp,
              questions: q,
              correct: c,
              durationSeconds: dur,
              secPerQ: parsed.secPerQ!,
              accuracyPct: acc,
              speedBand: band,
              source: 'checkin',
              note: parsed.weakNote,
            };
          })()
        : undefined;

      setState((prev) => ({
        ...prev,
        checkIns: [log, ...prev.checkIns],
        flashcards: newCard ? [newCard, ...prev.flashcards] : prev.flashcards,
        sessions: newSession ? [newSession, ...prev.sessions] : prev.sessions,
        nodes: newSession
          ? prev.nodes.map((n) =>
              n.id === newSession.nodeId
                ? applySessionToNode(n, newSession, targetSecPerQ, accuracyThresholdPct)
                : n,
            )
          : prev.nodes,
      }));

      return { log, createdCard: Boolean(newCard) };
    },
    [state.nodes, manifest.catalogs, targetSecPerQ, accuracyThresholdPct],
  );

  const exportSnapshot = useCallback(() => {
    return downloadSnapshotJson(manifest, state);
  }, [manifest, state]);

  const importSnapshotJson = useCallback(
    (rawJson: string): { ok: true; message: string } | { ok: false; error: string } => {
      const result = parseImportSnapshot(rawJson, manifest.id);
      if (!result.ok) return result;
      setState(result.state);
      return {
        ok: true,
        message: `Imported ${result.state.nodes.length} topics, ${result.state.flashcards.length} cards, ${result.state.checkIns.length} logs.`,
      };
    },
    [manifest.id],
  );

  const resetCurrentMode = useCallback(() => {
    const fresh = createSeedModeState(manifest);
    setState(fresh);
  }, [manifest]);

  return {
    activeModeId,
    manifest,
    state,
    targetSecPerQ,
    accuracyThresholdPct,
    dueCards,
    nextNode,
    todayStats,
    switchMode,
    toggleNodePhase,
    updateNodeStatus,
    recordPracticeSession,
    addFlashcard,
    reviewFlashcard,
    deleteFlashcard,
    addCheckIn,
    exportSnapshot,
    importSnapshotJson,
    resetCurrentMode,
  };
}
