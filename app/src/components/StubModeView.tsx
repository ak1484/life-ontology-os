import React from 'react';
import type { ModeManifest } from '@ontology/schema';
import { IconArrowRight, IconCheck, ModeIcon } from './Icons';

interface StubModeViewProps {
  manifest: ModeManifest;
  onReturnToActive: () => void;
}

export const StubModeView: React.FC<StubModeViewProps> = ({ manifest, onReturnToActive }) => {
  return (
    <div className="stack-md">
      <div className="card stack-md">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="mode-option-icon"
            style={{ background: manifest.accent.soft, color: manifest.accent.primary }}
          >
            <ModeIcon name={manifest.icon} size={22} />
          </div>
          <div>
            <span className="badge badge-neutral">Planned Mode Stub</span>
            <h1 className="page-title" style={{ marginTop: 4, fontSize: 20 }}>
              {manifest.name}
            </h1>
          </div>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
          {manifest.description}
        </p>

        <div className="divider" />

        <div>
          <div className="section-label">Planned Catalogs (Reusing Same Engine)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {manifest.catalogs.map((cat) => (
              <span key={cat.id} className="badge badge-neutral">
                {cat.name}
              </span>
            ))}
          </div>
        </div>

        {manifest.plannedCapabilities && manifest.plannedCapabilities.length > 0 && (
          <div>
            <div className="section-label">Next-Phase Capabilities</div>
            <div className="blueprint-list">
              {manifest.plannedCapabilities.map((item, idx) => (
                <div key={idx} className="blueprint-item">
                  <span style={{ color: manifest.accent.primary, marginTop: 2 }}>
                    <IconCheck size={14} />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {manifest.stubStructure && manifest.stubStructure.length > 0 && (
          <div>
            <div className="section-label" style={{ marginBottom: 6 }}>
              Repository Slot
            </div>
            <div className="code-block">{manifest.stubStructure.join('\n')}</div>
          </div>
        )}

        <button
          id="return-ssc-btn"
          type="button"
          className="btn-primary full-width"
          style={{ background: '#1E3A5F' }}
          onClick={onReturnToActive}
        >
          Back to SSC CGL 2027 Hub
          <IconArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
