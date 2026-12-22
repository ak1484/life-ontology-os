import React, { useEffect, useMemo, useState } from 'react';
import {
  classifySpeedBand,
  formatDuration,
  getSpeedBandLabel,
} from '@ontology/engine';
import type { EntityNode, ModeManifest, PracticeSession } from '@ontology/schema';
import { IconCheck, IconPause, IconPlay, IconRotate } from './Icons';

interface PracticeViewProps {
  manifest: ModeManifest;
  nodes: EntityNode[];
  sessions: PracticeSession[];
  initialNodeId?: string;
  targetSecPerQ: number;
  accuracyThresholdPct: number;
  onSaveSession: (input: {
    nodeId: string;
    questions: number;
    correct: number;
    durationSeconds: number;
    source: 'timer' | 'manual';
    note?: string;
  }) => PracticeSession | null;
  onNotify: (msg: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  manifest,
  nodes,
  sessions,
  initialNodeId,
  targetSecPerQ,
  accuracyThresholdPct,
  onSaveSession,
  onNotify,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    initialNodeId || nodes[0]?.id || '',
  );
  const [entryMode, setEntryMode] = useState<'timer' | 'manual'>('timer');

  // Timer state
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Question counters
  const [questions, setQuestions] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [manualMinutes, setManualMinutes] = useState(15);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const effectiveSeconds = entryMode === 'timer' ? elapsedSeconds : Math.max(0, manualMinutes * 60);
  const effectiveQs = questions;
  const effectiveCorrect = Math.min(correct, effectiveQs);

  const liveSecPerQ = effectiveQs > 0 && effectiveSeconds > 0 ? effectiveSeconds / effectiveQs : 0;
  const liveAccuracy = effectiveQs > 0 ? Math.round((effectiveCorrect / effectiveQs) * 100) : 0;
  const liveBand =
    effectiveQs > 0 && effectiveSeconds > 0
      ? classifySpeedBand(liveSecPerQ, liveAccuracy, targetSecPerQ, accuracyThresholdPct)
      : 'untested';

  // Gauge marker position: target (36s) sits at 50%, range 0 → 72s+
  const gaugePct = liveSecPerQ > 0 ? Math.min(98, Math.max(2, (liveSecPerQ / (targetSecPerQ * 2)) * 100)) : 50;

  const nodeTitleById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const n of nodes) map[n.id] = n.title;
    return map;
  }, [nodes]);

  const groupedNodes = useMemo(() => {
    return manifest.catalogs.map((cat) => ({
      catalog: cat,
      items: nodes.filter((n) => n.catalogId === cat.id),
    }));
  }, [manifest.catalogs, nodes]);

  const handleReset = () => {
    setRunning(false);
    setElapsedSeconds(0);
    setQuestions(0);
    setCorrect(0);
    setNote('');
  };

  const handleTapRight = () => {
    setQuestions((q) => q + 1);
    setCorrect((c) => c + 1);
  };

  const handleTapWrong = () => {
    setQuestions((q) => q + 1);
  };

  const handleSave = () => {
    if (!selectedNodeId || effectiveQs <= 0 || effectiveSeconds <= 0) return;
    setRunning(false);
    const saved = onSaveSession({
      nodeId: selectedNodeId,
      questions: effectiveQs,
      correct: effectiveCorrect,
      durationSeconds: effectiveSeconds,
      source: entryMode,
      note,
    });
    if (saved) {
      onNotify(`Saved: ${saved.secPerQ}s/Q · ${saved.accuracyPct}% (${getSpeedBandLabel(saved.speedBand)})`);
      setElapsedSeconds(0);
      setQuestions(0);
      setCorrect(0);
      setNote('');
    }
  };

  const bandClass =
    liveBand === 'fast_accurate'
      ? 'badge-fast'
      : liveBand === 'accurate_slow'
        ? 'badge-slow'
        : liveBand === 'needs_review'
          ? 'badge-review'
          : 'badge-neutral';

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Practice</h1>
          <p className="page-subtitle">Speed recovery vs. Tier 1 sectional pace</p>
        </div>
        <span className="badge badge-accent mono">{targetSecPerQ}s/Q goal</span>
      </div>

      {/* Topic Selector */}
      <div className="form-field">
        <label className="field-label" htmlFor="drill-topic-select">Chapter / Topic</label>
        <select
          id="drill-topic-select"
          className="select-input"
          value={selectedNodeId}
          onChange={(e) => setSelectedNodeId(e.target.value)}
        >
          {groupedNodes.map(({ catalog, items }) => (
            <optgroup key={catalog.id} label={catalog.name}>
              {items.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Mode toggle: Live Timer vs Manual Quick Log */}
      <div className="chip-row" role="tablist" aria-label="Drill tracking mode">
        <button
          id="drill-mode-timer"
          type="button"
          className={`chip ${entryMode === 'timer' ? 'active' : ''}`}
          onClick={() => setEntryMode('timer')}
        >
          Live Timer
        </button>
        <button
          id="drill-mode-manual"
          type="button"
          className={`chip ${entryMode === 'manual' ? 'active' : ''}`}
          onClick={() => {
            setRunning(false);
            setEntryMode('manual');
            if (questions === 0) {
              setQuestions(25);
              setCorrect(20);
            }
          }}
        >
          Quick Log PYQ Set
        </button>
      </div>

      {entryMode === 'timer' ? (
        <section className="timer-panel" aria-label="Timed drill stopwatch">
          <div style={{ textAlign: 'center' }}>
            <div className="timer-display">{formatDuration(elapsedSeconds)}</div>
            <div className="timer-target-note">
              {questions > 0
                ? `${questions} Qs · Target ${formatDuration(questions * targetSecPerQ)}`
                : `25 Qs in 15:00 = ${targetSecPerQ}s/Q`}
            </div>
          </div>

          <div className="timer-controls">
            <button
              id="timer-start-pause"
              type="button"
              className="btn-primary full-width"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? <IconPause size={15} /> : <IconPlay size={15} />}
              {running ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start Clock'}
            </button>
            <button
              id="timer-reset"
              type="button"
              className="btn-secondary"
              onClick={handleReset}
              aria-label="Reset drill timer"
            >
              <IconRotate size={15} />
            </button>
          </div>

          {/* One-thumb live scoring taps */}
          <div className="live-tap-row">
            <button
              id="tap-right-btn"
              type="button"
              className="tap-btn tap-btn-right"
              onClick={handleTapRight}
            >
              <span>+1 Right</span>
              <span className="tap-btn-sub">{correct} correct</span>
            </button>
            <button
              id="tap-wrong-btn"
              type="button"
              className="tap-btn tap-btn-wrong"
              onClick={handleTapWrong}
            >
              <span>+1 Wrong / Skip</span>
              <span className="tap-btn-sub">{Math.max(0, questions - correct)} missed</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="card stack-md" aria-label="Manual drill logger">
          <div className="input-row-2">
            <div className="form-field">
              <span className="field-label">Questions</span>
              <div className="stepper-box">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => {
                    const next = Math.max(0, questions - 1);
                    setQuestions(next);
                    if (correct > next) setCorrect(next);
                  }}
                >
                  −
                </button>
                <input
                  id="manual-questions-input"
                  type="number"
                  min={0}
                  max={200}
                  className="stepper-input"
                  value={questions}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value) || 0);
                    setQuestions(v);
                    if (correct > v) setCorrect(v);
                  }}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setQuestions((q) => q + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="form-field">
              <span className="field-label">Correct</span>
              <div className="stepper-box">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setCorrect((c) => Math.max(0, c - 1))}
                >
                  −
                </button>
                <input
                  id="manual-correct-input"
                  type="number"
                  min={0}
                  max={questions}
                  className="stepper-input"
                  value={effectiveCorrect}
                  onChange={(e) =>
                    setCorrect(Math.min(questions, Math.max(0, Number(e.target.value) || 0)))
                  }
                />
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setCorrect((c) => Math.min(questions, c + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="form-field">
            <span className="field-label">Total Time (minutes)</span>
            <div className="stepper-box">
              <button
                type="button"
                className="stepper-btn"
                onClick={() => setManualMinutes((m) => Math.max(1, m - 1))}
              >
                −
              </button>
              <input
                id="manual-minutes-input"
                type="number"
                min={1}
                max={180}
                className="stepper-input"
                value={manualMinutes}
                onChange={(e) => setManualMinutes(Math.max(1, Number(e.target.value) || 1))}
              />
              <button
                type="button"
                className="stepper-btn"
                onClick={() => setManualMinutes((m) => m + 1)}
              >
                +
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Live Computed Readout & Speed Gauge */}
      <section className="card stack-sm" aria-label="Speed breakdown">
        <div className="row-between">
          <span className="section-label">Live Speed Readout</span>
          <span className={`badge ${bandClass}`}>{getSpeedBandLabel(liveBand)}</span>
        </div>

        <div className="metric-grid">
          <div className="metric-tile">
            <div className="metric-value">
              {liveSecPerQ > 0 ? `${liveSecPerQ.toFixed(1)}s` : '—'}
            </div>
            <div className="metric-label">Sec / Q</div>
          </div>
          <div className="metric-tile">
            <div className="metric-value">{effectiveQs > 0 ? `${liveAccuracy}%` : '—'}</div>
            <div className="metric-label">Accuracy</div>
          </div>
          <div className="metric-tile">
            <div className="metric-value">
              {effectiveCorrect}/{effectiveQs}
            </div>
            <div className="metric-label">Score</div>
          </div>
        </div>

        <div className="speed-gauge" aria-hidden="true">
          <div className="speed-gauge-track">
            <div className="speed-gauge-target" />
            {liveSecPerQ > 0 && (
              <div className="speed-gauge-marker" style={{ left: `${gaugePct}%` }} />
            )}
          </div>
          <div className="speed-gauge-labels">
            <span>Fast</span>
            <span>Goal {targetSecPerQ}s</span>
            <span>{targetSecPerQ * 2}s+</span>
          </div>
        </div>

        <input
          id="drill-note-input"
          type="text"
          className="text-input"
          placeholder="Optional note (e.g. slow on successive discount)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button
          id="save-drill-btn"
          type="button"
          className="btn-primary full-width"
          disabled={effectiveQs <= 0 || effectiveSeconds <= 0}
          onClick={handleSave}
        >
          <IconCheck size={16} />
          Save Drill &amp; Update Chapter
        </button>
      </section>

      {/* Recent Drills */}
      {sessions.length > 0 && (
        <section className="card">
          <div className="section-label" style={{ marginBottom: 6 }}>
            Recent Drills ({sessions.length})
          </div>
          {sessions.slice(0, 6).map((s) => {
            const cls =
              s.speedBand === 'fast_accurate'
                ? 'badge-fast'
                : s.speedBand === 'accurate_slow'
                  ? 'badge-slow'
                  : 'badge-review';
            return (
              <div key={s.id} className="history-row">
                <div style={{ minWidth: 0 }}>
                  <div className="history-title">{nodeTitleById[s.nodeId] || s.nodeId}</div>
                  <div className="history-meta">
                    {s.correct}/{s.questions} ({s.accuracyPct}%) · {formatDuration(s.durationSeconds)} ·{' '}
                    {s.timestamp.slice(5, 10)}
                  </div>
                </div>
                <span className={`badge ${cls} mono`}>{s.secPerQ}s/Q</span>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
