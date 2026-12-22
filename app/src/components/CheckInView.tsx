import React, { useMemo, useState } from 'react';
import { parseCheckInText } from '@ontology/parser';
import type { CheckInLog, EntityNode } from '@ontology/schema';
import { IconCheck } from './Icons';

interface CheckInViewProps {
  nodes: EntityNode[];
  checkIns: CheckInLog[];
  onAddCheckIn: (rawText: string, createCardFromWeakNote: boolean) => { log: CheckInLog; createdCard: boolean } | null;
  onNotify: (msg: string) => void;
}

const EXAMPLE_PROMPTS = [
  '45m Percentage shortcuts, 20 Qs in 26m, 17 right, weak on successive discounts',
  '30m English Subject-Verb Agreement rules, 15/20 right in 12m',
  '0 hrs today, busy day at work',
];

export const CheckInView: React.FC<CheckInViewProps> = ({
  nodes,
  checkIns,
  onAddCheckIn,
  onNotify,
}) => {
  const [text, setText] = useState('');
  const [autoCard, setAutoCard] = useState(true);

  const preview = useMemo(() => parseCheckInText(text, nodes), [text, nodes]);

  const hasPreviewSignals =
    preview.isRestDay ||
    preview.minutes != null ||
    preview.questions != null ||
    preview.matchedTopicLabel != null ||
    preview.weakNote != null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = onAddCheckIn(text, autoCard);
    if (res) {
      setText('');
      if (res.log.parsed.isRestDay) {
        onNotify('Logged rest day — pick up anytime, no penalty');
      } else if (res.createdCard) {
        onNotify('Check-in saved + mistake card queued for tomorrow');
      } else {
        onNotify('Check-in saved locally');
      }
    }
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Check-In</h1>
          <p className="page-subtitle">Free-text log · offline parser updates your ontology</p>
        </div>
        <span className="badge badge-neutral">0–3 hr friendly</span>
      </div>

      <form className="card stack-sm" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="checkin-textarea">
          What did you cover today?
        </label>
        <textarea
          id="checkin-textarea"
          className="textarea-input"
          placeholder="e.g. 45m Percentage shortcuts, 20 Qs in 26m, 17 right, weak on successive discounts"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        {/* Quick example chips when empty */}
        {!text && (
          <div className="chip-row" aria-label="Example check-in entries">
            {EXAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                className="chip"
                style={{ fontSize: 12 }}
                onClick={() => setText(sample)}
              >
                {idx === 0 ? 'Sample Quant drill' : idx === 1 ? 'Sample English' : '0-hr rest day'}
              </button>
            ))}
          </div>
        )}

        {/* Live Offline Parse Preview */}
        {hasPreviewSignals && (
          <div className="card-subtle stack-sm" aria-live="polite">
            <span className="section-label">Offline Parser Detected</span>
            <div className="parse-preview">
              {preview.isRestDay && (
                <span className="badge badge-neutral">Rest / 0-hr day (no penalty)</span>
              )}
              {preview.matchedTopicLabel && (
                <span className="badge badge-accent">{preview.matchedTopicLabel}</span>
              )}
              {preview.minutes != null && !preview.isRestDay && (
                <span className="badge badge-neutral mono">{preview.minutes} min</span>
              )}
              {preview.questions != null && (
                <span className="badge badge-neutral mono">
                  {preview.correct != null ? `${preview.correct}/${preview.questions} Q` : `${preview.questions} Q`}
                </span>
              )}
              {preview.accuracyPct != null && (
                <span className="badge badge-neutral mono">{preview.accuracyPct}% acc</span>
              )}
              {preview.secPerQ != null && (
                <span className={`badge mono ${preview.secPerQ <= 36 ? 'badge-fast' : 'badge-slow'}`}>
                  {preview.secPerQ}s/Q
                </span>
              )}
              {preview.weakNote && (
                <span className="badge badge-review">Weak: {preview.weakNote}</span>
              )}
            </div>

            {preview.weakNote && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12.5,
                  color: 'var(--ink-secondary)',
                  cursor: 'pointer',
                  marginTop: 2,
                }}
              >
                <input
                  type="checkbox"
                  checked={autoCard}
                  onChange={(e) => setAutoCard(e.target.checked)}
                />
                Auto-create flashcard from weak note for tomorrow’s recap
              </label>
            )}
          </div>
        )}

        <button
          id="save-checkin-btn"
          type="submit"
          className="btn-primary full-width"
          disabled={!text.trim()}
        >
          <IconCheck size={15} />
          Save Check-In
        </button>
      </form>

      {/* Check-in History Feed */}
      <section className="stack-sm">
        <span className="section-label">Check-In History ({checkIns.length})</span>

        {checkIns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">No logs yet</div>
            <p className="empty-desc">
              Even a 1-line note or a 0-hour rest day gives your weekly ontology review clean signal.
            </p>
          </div>
        ) : (
          <div className="log-feed">
            {checkIns.map((entry) => (
              <article key={entry.id} className="log-item">
                <div className="log-item-head">
                  <span className="log-date">{entry.date}</span>
                  {entry.parsed.isRestDay ? (
                    <span className="badge badge-neutral">Rest Day</span>
                  ) : entry.parsed.secPerQ != null ? (
                    <span
                      className={`badge mono ${
                        entry.parsed.secPerQ <= 36 ? 'badge-fast' : 'badge-slow'
                      }`}
                    >
                      {entry.parsed.secPerQ}s/Q
                    </span>
                  ) : entry.parsed.minutes != null ? (
                    <span className="badge badge-neutral mono">{entry.parsed.minutes}m</span>
                  ) : null}
                </div>

                <p className="log-raw">{entry.rawText}</p>

                <div className="parse-preview" style={{ paddingTop: 0 }}>
                  {entry.parsed.matchedTopicLabel && (
                    <span className="badge badge-accent">{entry.parsed.matchedTopicLabel}</span>
                  )}
                  {entry.parsed.accuracyPct != null && (
                    <span className="badge badge-neutral mono">{entry.parsed.accuracyPct}% acc</span>
                  )}
                  {entry.createdFlashcardId && (
                    <span className="badge badge-fast">+Card queued</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
