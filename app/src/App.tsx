import React, { useCallback, useEffect, useState } from 'react';
import type { EntityNode } from '@ontology/schema';
import { CheckInView } from './components/CheckInView';
import { DataSheet } from './components/DataSheet';
import { FlashcardsView } from './components/FlashcardsView';
import {
  IconBook,
  IconCards,
  IconChevronDown,
  IconMessage,
  IconSliders,
  IconTimer,
  ModeIcon,
} from './components/Icons';
import { LearnView } from './components/LearnView';
import { ModeSwitcherModal } from './components/ModeSwitcherModal';
import { PracticeView } from './components/PracticeView';
import { StubModeView } from './components/StubModeView';
import { useOntologyStore } from './state/useOntologyStore';

type TabKey = 'learn' | 'practice' | 'cards' | 'checkin';

export default function App() {
  const store = useOntologyStore();
  const { manifest, state } = store;

  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [drillNodeId, setDrillNodeId] = useState<string | undefined>(undefined);
  const [prefillCardNode, setPrefillCardNode] = useState<EntityNode | null>(null);
  const [showModeSwitcher, setShowModeSwitcher] = useState(false);
  const [showDataSheet, setShowDataSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply active mode accent tokens to document shell cleanly
  const shellStyle = {
    '--accent': manifest.accent.primary,
    '--accent-soft': manifest.accent.soft,
    '--accent-on': manifest.accent.onPrimary,
  } as React.CSSProperties;

  const handleDrillNode = (nodeId: string) => {
    setDrillNodeId(nodeId);
    setActiveTab('practice');
  };

  const handleAddCardForNode = (node: EntityNode) => {
    setPrefillCardNode(node);
    setActiveTab('cards');
  };

  return (
    <div className="app-viewport">
      <div className="app-shell" style={shellStyle}>
        {/* Compact Sticky Top Bar */}
        <header className="topbar">
          <button
            id="mode-switcher-trigger"
            type="button"
            className="mode-trigger"
            onClick={() => setShowModeSwitcher(true)}
            aria-label="Switch learning mode"
          >
            <span className="mode-mark">
              <ModeIcon name={manifest.icon} size={15} />
            </span>
            <span className="mode-trigger-text">
              <span className="mode-trigger-kicker">Life Ontology OS</span>
              <span className="mode-trigger-name">{manifest.shortName}</span>
            </span>
            <IconChevronDown size={15} />
          </button>

          <div className="topbar-actions">
            {manifest.status === 'active' && (
              <button
                id="open-data-sheet-btn"
                type="button"
                className="icon-btn"
                onClick={() => setShowDataSheet(true)}
                aria-label="Local data, export, import and rules"
                title="Local Data & Backup"
              >
                <IconSliders size={17} />
              </button>
            )}
          </div>
        </header>

        {/* Active View */}
        <main className="app-main">
          {manifest.status === 'stub' ? (
            <StubModeView
              manifest={manifest}
              onReturnToActive={() => {
                store.switchMode('ssc-cgl-hub');
                setActiveTab('learn');
              }}
            />
          ) : activeTab === 'learn' ? (
            <LearnView
              manifest={manifest}
              nodes={state.nodes}
              nextNode={store.nextNode}
              dueCount={store.dueCards.length}
              todayMinutes={store.todayStats.minutes}
              todayQuestions={store.todayStats.questions}
              targetSecPerQ={store.targetSecPerQ}
              accuracyThresholdPct={store.accuracyThresholdPct}
              onTogglePhase={store.toggleNodePhase}
              onDrillNode={handleDrillNode}
              onAddCardForNode={handleAddCardForNode}
              onOpenCards={() => setActiveTab('cards')}
            />
          ) : activeTab === 'practice' ? (
            <PracticeView
              key={`${manifest.id}:${drillNodeId ?? 'default'}`}
              manifest={manifest}
              nodes={state.nodes}
              sessions={state.sessions}
              initialNodeId={drillNodeId ?? store.nextNode?.id}
              targetSecPerQ={store.targetSecPerQ}
              accuracyThresholdPct={store.accuracyThresholdPct}
              onSaveSession={store.recordPracticeSession}
              onNotify={notify}
            />
          ) : activeTab === 'cards' ? (
            <FlashcardsView
              key={`${manifest.id}:${prefillCardNode?.id ?? 'default'}`}
              manifest={manifest}
              cards={state.flashcards}
              nodes={state.nodes}
              prefillNode={prefillCardNode}
              onClearPrefill={() => setPrefillCardNode(null)}
              onReview={store.reviewFlashcard}
              onAddCard={store.addFlashcard}
              onDeleteCard={store.deleteFlashcard}
              onNotify={notify}
            />
          ) : (
            <CheckInView
              nodes={state.nodes}
              checkIns={state.checkIns}
              onAddCheckIn={store.addCheckIn}
              onNotify={notify}
            />
          )}
        </main>

        {/* Thumb-Friendly Bottom Navigation (active modes only) */}
        {manifest.status === 'active' && (
          <nav className="bottom-nav" aria-label="Primary navigation">
            <button
              id="nav-learn"
              type="button"
              className={`nav-tab ${activeTab === 'learn' ? 'active' : ''}`}
              onClick={() => setActiveTab('learn')}
            >
              <IconBook size={20} />
              <span>Learn</span>
            </button>

            <button
              id="nav-practice"
              type="button"
              className={`nav-tab ${activeTab === 'practice' ? 'active' : ''}`}
              onClick={() => setActiveTab('practice')}
            >
              <IconTimer size={20} />
              <span>Practice</span>
            </button>

            <button
              id="nav-cards"
              type="button"
              className={`nav-tab ${activeTab === 'cards' ? 'active' : ''}`}
              onClick={() => setActiveTab('cards')}
            >
              <IconCards size={20} />
              {store.dueCards.length > 0 && (
                <span className="nav-badge" aria-label={`${store.dueCards.length} due cards`}>
                  {store.dueCards.length > 99 ? '99+' : store.dueCards.length}
                </span>
              )}
              <span>Cards</span>
            </button>

            <button
              id="nav-checkin"
              type="button"
              className={`nav-tab ${activeTab === 'checkin' ? 'active' : ''}`}
              onClick={() => setActiveTab('checkin')}
            >
              <IconMessage size={20} />
              <span>Log</span>
            </button>
          </nav>
        )}

        {/* Mode Switcher Sheet */}
        {showModeSwitcher && (
          <ModeSwitcherModal
            activeModeId={store.activeModeId}
            onSelectMode={(modeId) => {
              store.switchMode(modeId);
              setActiveTab('learn');
            }}
            onClose={() => setShowModeSwitcher(false)}
          />
        )}

        {/* Data / Backup / Rules Sheet */}
        {showDataSheet && (
          <DataSheet
            manifest={manifest}
            state={state}
            onExport={store.exportSnapshot}
            onImport={store.importSnapshotJson}
            onReset={store.resetCurrentMode}
            onNotify={notify}
            onClose={() => setShowDataSheet(false)}
          />
        )}

        {/* Subtle Ephemeral Toast */}
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
