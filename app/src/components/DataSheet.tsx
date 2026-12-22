import React, { useRef } from 'react';
import type { ModeManifest, ModeState } from '@ontology/schema';
import { IconClose, IconDownload, IconRotate, IconUpload } from './Icons';

interface DataSheetProps {
  manifest: ModeManifest;
  state: ModeState;
  onExport: () => string;
  onImport: (rawJson: string) => { ok: true; message: string } | { ok: false; error: string };
  onReset: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export const DataSheet: React.FC<DataSheetProps> = ({
  manifest,
  state,
  onExport,
  onImport,
  onReset,
  onNotify,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImport(content);
      if (result.ok) {
        onNotify(result.message);
        onClose();
      } else {
        onNotify(result.error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm(`Reset local data for "${manifest.name}" back to starter seed? Export JSON first if you want a backup.`)) {
      onReset();
      onNotify('Mode reset to starter seed');
      onClose();
    }
  };

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Local Data, Rules & Backup"
      onClick={onClose}
    >
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div>
            <h2 className="sheet-title">Local Data &amp; Rules</h2>
            <p className="page-subtitle">Stored on this phone only · zero backend</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close data sheet">
            <IconClose size={17} />
          </button>
        </div>

        {/* Mode Data Summary */}
        <div className="metric-grid">
          <div className="metric-tile">
            <div className="metric-value">{state.nodes.length}</div>
            <div className="metric-label">Nodes</div>
          </div>
          <div className="metric-tile">
            <div className="metric-value">{state.flashcards.length}</div>
            <div className="metric-label">Cards</div>
          </div>
          <div className="metric-tile">
            <div className="metric-value">{state.sessions.length + state.checkIns.length}</div>
            <div className="metric-label">Logs</div>
          </div>
        </div>

        {/* Export / Import */}
        <div className="stack-sm">
          <button
            id="export-json-btn"
            type="button"
            className="btn-primary full-width"
            onClick={() => {
              const filename = onExport();
              onNotify(`Exported ${filename}`);
            }}
          >
            <IconDownload size={16} />
            Export JSON Snapshot
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button
            id="import-json-btn"
            type="button"
            className="btn-secondary full-width"
            onClick={() => fileInputRef.current?.click()}
          >
            <IconUpload size={16} />
            Import JSON Backup
          </button>
        </div>

        {/* Active Ontology Improvement Rules */}
        {state.rules.length > 0 && (
          <div className="card-subtle stack-sm">
            <span className="section-label">Active Improvement Rules (v1.0)</span>
            {state.rules.map((r) => (
              <div key={r.id} className="row-between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 650 }}>{r.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{r.description}</div>
                </div>
                <span className="badge badge-neutral mono">{String(r.value)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Phone Install Tip */}
        <div className="card-subtle stack-sm">
          <span className="section-label">Install on Phone (Offline PWA)</span>
          <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
            Open in Chrome (Android) or Safari (iOS) → tap <strong>Add to Home Screen</strong>.
            All tabs, timer, flashcards, and check-in parsing work offline. Save exported JSON files
            to <span className="mono">modes/{manifest.id}/checkins/</span> for weekly reviews.
          </p>
        </div>

        <button
          id="reset-mode-btn"
          type="button"
          className="btn-ghost btn-danger-ghost full-width"
          onClick={handleReset}
        >
          <IconRotate size={14} />
          Reset {manifest.shortName} to Starter Seed
        </button>
      </div>
    </div>
  );
};
