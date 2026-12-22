import React from 'react';
import { getNodeSpeedBand, getSpeedBandLabel } from '@ontology/engine';
import type { EntityNode } from '@ontology/schema';
import { IconArrowRight, IconCards, IconTimer } from './Icons';

interface TodayQueueCardProps {
  nextNode: EntityNode | null;
  dueCount: number;
  todayMinutes: number;
  todayQuestions: number;
  targetSecPerQ: number;
  accuracyThresholdPct: number;
  onDrillNode: (nodeId: string) => void;
  onOpenCards: () => void;
}

export const TodayQueueCard: React.FC<TodayQueueCardProps> = ({
  nextNode,
  dueCount,
  todayMinutes,
  todayQuestions,
  targetSecPerQ,
  accuracyThresholdPct,
  onDrillNode,
  onOpenCards,
}) => {
  if (!nextNode) return null;

  const band = getNodeSpeedBand(nextNode, targetSecPerQ, accuracyThresholdPct);
  const todayLabel =
    todayMinutes > 0 || todayQuestions > 0
      ? `Today: ${todayMinutes}m${todayQuestions > 0 ? ` · ${todayQuestions}Q` : ''}`
      : 'No pressure · 5m counts';

  return (
    <section className="queue-hero" aria-label="Next in queue">
      <div className="queue-hero-top">
        <span className="queue-kicker">
          Next in queue{band !== 'untested' ? ` · ${getSpeedBandLabel(band)}` : ''}
        </span>
        <span className="queue-today-meta">{todayLabel}</span>
      </div>

      <div>
        <h2 className="queue-title">{nextNode.title}</h2>
        <p className="queue-focus">{nextNode.keyFocus}</p>
      </div>

      <div className="queue-actions">
        <button
          id="hero-drill-btn"
          type="button"
          className="btn-hero-primary"
          onClick={() => onDrillNode(nextNode.id)}
        >
          <IconTimer size={15} />
          Start Speed Drill
          <IconArrowRight size={13} />
        </button>

        <button
          id="hero-cards-btn"
          type="button"
          className="btn-hero-ghost"
          onClick={onOpenCards}
        >
          <IconCards size={15} />
          {dueCount > 0 ? `${dueCount} Recap Cards` : 'Flashcards'}
        </button>
      </div>
    </section>
  );
};
