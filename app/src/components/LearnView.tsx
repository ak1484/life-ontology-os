import React, { useMemo, useState } from 'react';
import { getCatalogSummary, getNodeSpeedBand, getSpeedBandLabel } from '@ontology/engine';
import type { EntityNode, ModeManifest, StudyPhases } from '@ontology/schema';
import { IconCheck, IconExternal, IconPlus, IconTimer } from './Icons';
import { TodayQueueCard } from './TodayQueueCard';

interface LearnViewProps {
  manifest: ModeManifest;
  nodes: EntityNode[];
  nextNode: EntityNode | null;
  dueCount: number;
  todayMinutes: number;
  todayQuestions: number;
  targetSecPerQ: number;
  accuracyThresholdPct: number;
  onTogglePhase: (nodeId: string, phase: keyof StudyPhases) => void;
  onDrillNode: (nodeId: string) => void;
  onAddCardForNode: (node: EntityNode) => void;
  onOpenCards: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  manifest,
  nodes,
  nextNode,
  dueCount,
  todayMinutes,
  todayQuestions,
  targetSecPerQ,
  accuracyThresholdPct,
  onTogglePhase,
  onDrillNode,
  onAddCardForNode,
  onOpenCards,
}) => {
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>('all');

  const activeCatalog = useMemo(
    () => manifest.catalogs.find((c) => c.id === selectedCatalogId) ?? null,
    [manifest.catalogs, selectedCatalogId],
  );

  const visibleNodes = useMemo(() => {
    const filtered =
      selectedCatalogId === 'all' ? nodes : nodes.filter((n) => n.catalogId === selectedCatalogId);
    // Keep active/high-priority topics at top, mastered gently tucked below
    return [...filtered].sort((a, b) => {
      if (a.status === 'mastered' && b.status !== 'mastered') return 1;
      if (a.status !== 'mastered' && b.status === 'mastered') return -1;
      return a.priority - b.priority;
    });
  }, [nodes, selectedCatalogId]);

  const catalogNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of manifest.catalogs) map[c.id] = c.shortName;
    return map;
  }, [manifest.catalogs]);

  const renderSpeedBadge = (node: EntityNode) => {
    const band = getNodeSpeedBand(node, targetSecPerQ, accuracyThresholdPct);
    if (band === 'untested') {
      if (node.priority === 1) return <span className="badge badge-accent">High Yield</span>;
      return null;
    }
    const cls =
      band === 'fast_accurate'
        ? 'badge-fast'
        : band === 'accurate_slow'
          ? 'badge-slow'
          : 'badge-review';
    return (
      <span className={`badge ${cls}`}>
        {node.metrics.lastSecPerQ}s/Q · {getSpeedBandLabel(band)}
      </span>
    );
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Learn</h1>
          <p className="page-subtitle">Divide &amp; conquer · 1 teacher per subject</p>
        </div>
        <span className="badge badge-neutral mono">Target ≤{targetSecPerQ}s/Q</span>
      </div>

      <TodayQueueCard
        nextNode={nextNode}
        dueCount={dueCount}
        todayMinutes={todayMinutes}
        todayQuestions={todayQuestions}
        targetSecPerQ={targetSecPerQ}
        accuracyThresholdPct={accuracyThresholdPct}
        onDrillNode={onDrillNode}
        onOpenCards={onOpenCards}
      />

      {/* Catalog Overview Grid (acts as quick subject selector) */}
      <div className="catalog-mini-grid" role="group" aria-label="Subject progress">
        {manifest.catalogs.map((cat) => {
          const sum = getCatalogSummary(nodes, cat.id);
          const isActive = selectedCatalogId === cat.id;
          return (
            <button
              key={cat.id}
              id={`catalog-card-${cat.id}`}
              type="button"
              className={`catalog-mini-card ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedCatalogId(isActive ? 'all' : cat.id)}
            >
              <div className="catalog-mini-top">
                <span className="catalog-mini-name">{cat.shortName}</span>
                <span className="catalog-mini-pct">{sum.pct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${sum.pct}%` }} />
              </div>
              <span style={{ fontSize: 11, color: 'var(--ink-tertiary)' }}>
                {sum.mastered}/{sum.total} mastered
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Chips */}
      <div className="chip-row" role="tablist" aria-label="Filter syllabus by subject">
        <button
          id="filter-cat-all"
          type="button"
          className={`chip ${selectedCatalogId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCatalogId('all')}
        >
          All <span className="chip-count">{nodes.length}</span>
        </button>
        {manifest.catalogs.map((cat) => {
          const count = nodes.filter((n) => n.catalogId === cat.id).length;
          return (
            <button
              key={cat.id}
              id={`filter-cat-${cat.id}`}
              type="button"
              className={`chip ${selectedCatalogId === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCatalogId(cat.id)}
            >
              {cat.shortName} <span className="chip-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Educator Strip (when focused on one subject) */}
      {activeCatalog && (
        <div className="educator-strip">
          <div className="educator-strip-info">
            <div className="educator-strip-label">1-Teacher Rule · {activeCatalog.shortName}</div>
            <div className="educator-strip-name">{activeCatalog.primaryEducator}</div>
            {activeCatalog.companionBook && (
              <div className="educator-strip-meta">Book: {activeCatalog.companionBook}</div>
            )}
          </div>
          {activeCatalog.resources[0]?.url && (
            <a
              href={activeCatalog.resources[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="educator-link"
            >
              Playlist
              <IconExternal size={12} />
            </a>
          )}
        </div>
      )}

      {/* Topic Cards */}
      <div className="topic-list">
        {visibleNodes.map((node) => {
          const primaryRes = node.resources[0];
          const isMastered = node.status === 'mastered';
          return (
            <article
              key={node.id}
              className={`topic-card ${isMastered ? 'is-mastered' : ''}`}
            >
              <div className="topic-head">
                <div>
                  <h3 className="topic-title">{node.title}</h3>
                  <div className="topic-meta-row">
                    <span className="topic-catalog-tag">
                      {catalogNameById[node.catalogId]} · ~{node.estimatedMinutes}m
                    </span>
                    {node.metrics.attempts > 0 && (
                      <span className="topic-catalog-tag mono">
                        Best {node.metrics.bestSecPerQ}s/Q · {node.metrics.lastAccuracyPct}% acc
                      </span>
                    )}
                  </div>
                </div>
                {renderSpeedBadge(node)}
              </div>

              <p className="topic-focus">{node.keyFocus}</p>

              {/* 30 / 55 / 15 Phase Toggles */}
              <div className="phase-row">
                {(['concept', 'pyq', 'recap'] as const).map((phaseKey) => {
                  const done = node.phases[phaseKey];
                  return (
                    <button
                      key={phaseKey}
                      type="button"
                      className={`phase-pill ${done ? 'done' : ''}`}
                      onClick={() => onTogglePhase(node.id, phaseKey)}
                      aria-pressed={done}
                    >
                      {done && <IconCheck size={12} />}
                      {manifest.phaseLabels[phaseKey]}
                    </button>
                  );
                })}
              </div>

              <div className="topic-footer">
                <div className="topic-footer-links">
                  {primaryRes?.url && (
                    <a
                      href={primaryRes.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mini-action secondary"
                    >
                      YouTube
                      <IconExternal size={11} />
                    </a>
                  )}
                  <button
                    type="button"
                    className="mini-action secondary"
                    onClick={() => onAddCardForNode(node)}
                  >
                    <IconPlus size={12} />
                    Card
                  </button>
                </div>

                <button
                  type="button"
                  className="mini-action"
                  onClick={() => onDrillNode(node.id)}
                >
                  <IconTimer size={12} />
                  Drill
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
