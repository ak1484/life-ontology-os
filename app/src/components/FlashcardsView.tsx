import React, { useMemo, useState } from 'react';
import { getLocalDateString } from '@ontology/engine';
import type { EntityNode, Flashcard, ModeManifest, ReviewGrade } from '@ontology/schema';
import { IconCheck, IconPlus, IconTrash } from './Icons';

interface FlashcardsViewProps {
  manifest: ModeManifest;
  cards: Flashcard[];
  nodes: EntityNode[];
  prefillNode?: EntityNode | null;
  onClearPrefill?: () => void;
  onReview: (cardId: string, grade: ReviewGrade) => void;
  onAddCard: (input: {
    catalogId: string;
    nodeId?: string;
    front: string;
    back: string;
    tag: Flashcard['tag'];
  }) => Flashcard | null;
  onDeleteCard: (cardId: string) => void;
  onNotify: (msg: string) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  manifest,
  cards,
  nodes,
  prefillNode,
  onClearPrefill,
  onReview,
  onAddCard,
  onDeleteCard,
  onNotify,
}) => {
  const todayStr = getLocalDateString();
  const [selectedCatalog, setSelectedCatalog] = useState<string>('all');
  const [revealed, setRevealed] = useState(false);
  const [showAllMode, setShowAllMode] = useState(false);
  const [showComposer, setShowComposer] = useState(Boolean(prefillNode));

  // New card form state
  const [newCatalogId, setNewCatalogId] = useState<string>(
    prefillNode?.catalogId || manifest.catalogs[0]?.id || 'english',
  );
  const [newTag, setNewTag] = useState<Flashcard['tag']>('rule');
  const [newFront, setNewFront] = useState(prefillNode ? `${prefillNode.title}: ` : '');
  const [newBack, setNewBack] = useState('');

  const catalogNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of manifest.catalogs) map[c.id] = c.shortName;
    return map;
  }, [manifest.catalogs]);

  const filteredCards = useMemo(
    () => (selectedCatalog === 'all' ? cards : cards.filter((c) => c.catalogId === selectedCatalog)),
    [cards, selectedCatalog],
  );

  const dueQueue = useMemo(
    () =>
      filteredCards
        .filter((c) => c.dueDate <= todayStr)
        .sort((a, b) => a.reps - b.reps),
    [filteredCards, todayStr],
  );

  const activeDeck = showAllMode ? filteredCards : dueQueue;
  const currentCard = activeDeck[0] ?? null;

  const handleGrade = (grade: ReviewGrade) => {
    if (!currentCard) return;
    setRevealed(false);
    onReview(currentCard.id, grade);
    if (grade === 'again') {
      onNotify('Queued for tomorrow’s recap');
    } else if (grade === 'easy') {
      onNotify('Pushed further out — solid recall');
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    const created = onAddCard({
      catalogId: newCatalogId,
      nodeId: prefillNode?.id || nodes.find((n) => n.catalogId === newCatalogId)?.id,
      front: newFront,
      back: newBack,
      tag: newTag,
    });
    if (created) {
      setNewFront('');
      setNewBack('');
      setShowComposer(false);
      onClearPrefill?.();
      onNotify('Card added to today’s recap queue');
    }
  };

  const totalDueAll = cards.filter((c) => c.dueDate <= todayStr).length;

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Flashcards</h1>
          <p className="page-subtitle">Yesterday’s recap &amp; spaced repetition</p>
        </div>
        <button
          id="toggle-new-card-btn"
          type="button"
          className="btn-secondary"
          style={{ minHeight: 38, padding: '6px 12px' }}
          onClick={() => setShowComposer((s) => !s)}
        >
          <IconPlus size={14} />
          New Card
        </button>
      </div>

      {/* Add Card Composer */}
      {showComposer && (
        <form className="card stack-sm" onSubmit={handleCreateCard}>
          <div className="row-between">
            <span className="section-label">Create Mistake / Rule Card</span>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setShowComposer(false);
                onClearPrefill?.();
              }}
            >
              Cancel
            </button>
          </div>

          <div className="input-row-2">
            <select
              id="new-card-catalog"
              className="select-input"
              value={newCatalogId}
              onChange={(e) => setNewCatalogId(e.target.value)}
            >
              {manifest.catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
            <select
              id="new-card-tag"
              className="select-input"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value as Flashcard['tag'])}
            >
              <option value="rule">Rule</option>
              <option value="shortcut">Shortcut</option>
              <option value="fact">GK Fact</option>
              <option value="pattern">Pattern</option>
              <option value="mistake">Mistake</option>
            </select>
          </div>

          <input
            id="new-card-front"
            type="text"
            className="text-input"
            placeholder="Front (question, rule trigger, or GK cue)"
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            required
          />
          <textarea
            id="new-card-back"
            className="textarea-input"
            style={{ minHeight: 74 }}
            placeholder="Back (exact rule, formula, or answer)"
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            required
          />
          <button id="save-new-card-btn" type="submit" className="btn-primary full-width">
            <IconCheck size={15} />
            Save Card
          </button>
        </form>
      )}

      {/* Subject Filter */}
      <div className="chip-row" role="tablist" aria-label="Filter flashcards by subject">
        <button
          type="button"
          className={`chip ${selectedCatalog === 'all' ? 'active' : ''}`}
          onClick={() => {
            setSelectedCatalog('all');
            setRevealed(false);
          }}
        >
          All <span className="chip-count">{totalDueAll}</span>
        </button>
        {manifest.catalogs.map((c) => {
          const due = cards.filter((fc) => fc.catalogId === c.id && fc.dueDate <= todayStr).length;
          return (
            <button
              key={c.id}
              type="button"
              className={`chip ${selectedCatalog === c.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedCatalog(c.id);
                setRevealed(false);
              }}
            >
              {c.shortName} <span className="chip-count">{due}</span>
            </button>
          );
        })}
      </div>

      {/* Active Flashcard */}
      {currentCard ? (
        <div className="stack-sm">
          <div className="row-between">
            <span className="section-label mono">
              {dueQueue.length > 0 && !showAllMode
                ? `${dueQueue.length} due today`
                : `Browsing ${activeDeck.length} cards`}
            </span>
            <button
              type="button"
              className="btn-ghost btn-danger-ghost"
              style={{ padding: '4px 8px' }}
              onClick={() => {
                setRevealed(false);
                onDeleteCard(currentCard.id);
                onNotify('Card deleted');
              }}
              aria-label="Delete this flashcard"
            >
              <IconTrash size={14} />
              Delete
            </button>
          </div>

          <div className="flashcard-stage">
            <button
              id="flashcard-flip-btn"
              type="button"
              className={`flashcard-surface ${revealed ? 'revealed' : ''}`}
              onClick={() => setRevealed((r) => !r)}
              aria-label={revealed ? 'Hide answer' : 'Reveal answer'}
            >
              <div className="flashcard-meta">
                <span className="badge badge-accent">
                  {catalogNameById[currentCard.catalogId] || currentCard.catalogId}
                </span>
                <span className="badge badge-neutral">{currentCard.tag}</span>
              </div>

              <div className="stack-sm">
                <div className="flashcard-front-text">{currentCard.front}</div>
                {revealed && <div className="flashcard-back-box">{currentCard.back}</div>}
              </div>

              <div className="flashcard-hint">
                {revealed ? 'Rate recall below' : 'Tap card to reveal answer'}
              </div>
            </button>
          </div>

          {revealed ? (
            <div className="grade-row" role="group" aria-label="Rate flashcard recall">
              <button
                id="grade-again-btn"
                type="button"
                className="grade-btn grade-again"
                onClick={() => handleGrade('again')}
              >
                Again
                <span className="grade-btn-sub">Tomorrow</span>
              </button>
              <button
                id="grade-good-btn"
                type="button"
                className="grade-btn grade-good"
                onClick={() => handleGrade('good')}
              >
                Good
                <span className="grade-btn-sub">
                  {currentCard.reps === 0 ? '1d' : currentCard.reps === 1 ? '3d' : `${Math.max(4, Math.round(currentCard.intervalDays * currentCard.easeFactor))}d`}
                </span>
              </button>
              <button
                id="grade-easy-btn"
                type="button"
                className="grade-btn grade-easy"
                onClick={() => handleGrade('easy')}
              >
                Easy
                <span className="grade-btn-sub">
                  {currentCard.reps === 0 ? '3d' : currentCard.reps === 1 ? '6d' : `${Math.max(7, Math.round(currentCard.intervalDays * currentCard.easeFactor * 1.3))}d`}
                </span>
              </button>
            </div>
          ) : (
            <button
              id="reveal-card-btn"
              type="button"
              className="btn-primary full-width"
              onClick={() => setRevealed(true)}
            >
              Show Answer
            </button>
          )}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-title">All caught up for today</div>
          <p className="empty-desc">
            Zero overdue cards in this view. Add a mistake card or wait for tomorrow’s recap queue.
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            {filteredCards.length > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowAllMode(true);
                  setRevealed(false);
                }}
              >
                Review All ({filteredCards.length})
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowComposer(true)}
            >
              <IconPlus size={15} />
              Add Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
