import React from 'react';
import { MODE_REGISTRY } from '@modes/registry';
import type { ModeId } from '@ontology/schema';
import { IconCheck, IconClose, ModeIcon } from './Icons';

interface ModeSwitcherModalProps {
  activeModeId: ModeId;
  onSelectMode: (modeId: ModeId) => void;
  onClose: () => void;
}

export const ModeSwitcherModal: React.FC<ModeSwitcherModalProps> = ({
  activeModeId,
  onSelectMode,
  onClose,
}) => {
  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Switch Life Ontology OS Mode"
      onClick={onClose}
    >
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div>
            <h2 className="sheet-title">Learning Modes</h2>
            <p className="page-subtitle">Same ontology engine · isolated mode data</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close mode switcher">
            <IconClose size={17} />
          </button>
        </div>

        <div className="stack-sm">
          {MODE_REGISTRY.map((mode) => {
            const isActive = mode.id === activeModeId;
            return (
              <button
                key={mode.id}
                id={`switch-mode-${mode.id}`}
                type="button"
                className={`mode-option ${isActive ? 'active' : ''}`}
                style={
                  isActive
                    ? { borderColor: mode.accent.primary }
                    : undefined
                }
                onClick={() => {
                  onSelectMode(mode.id);
                  onClose();
                }}
              >
                <div
                  className="mode-option-icon"
                  style={{ background: mode.accent.soft, color: mode.accent.primary }}
                >
                  <ModeIcon name={mode.icon} size={20} />
                </div>
                <div className="mode-option-body">
                  <div className="mode-option-head">
                    <span className="mode-option-title">{mode.name}</span>
                    {mode.status === 'active' ? (
                      <span className="badge badge-fast">
                        {isActive && <IconCheck size={11} />}
                        Active
                      </span>
                    ) : (
                      <span className="badge badge-neutral">Stub</span>
                    )}
                  </div>
                  <p className="mode-option-desc">{mode.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="card-subtle stack-sm">
          <span className="section-label">Add Any Future App</span>
          <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
            Every sub-project lives under <span className="mono">modes/&lt;name&gt;/</span> and plugs
            into the same <span className="mono">ontology/</span> control plane.
          </p>
          <div className="code-block">{`1. Create modes/<topic>/manifest.ts
2. Add syllabus.json + flashcards.json
3. Register it in modes/registry.ts`}</div>
        </div>
      </div>
    </div>
  );
};
