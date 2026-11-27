import React, { useState } from 'react';

export default function CitationsBox({ sources }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className={`citations-box ${isOpen ? 'open' : ''}`}>
      <button
        className="citations-header-btn"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title="Click to view/hide grounded source excerpts"
      >
        <span className="citations-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
          <span>{sources.length} Grounded Sources</span>
          <span className="citations-badge-pill">Qdrant Verified</span>
        </span>
        <svg
          className="citations-chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      <div className="citations-grid">
        {sources.map((src, idx) => (
          <div key={src.doc_id ? `${src.doc_id}-${idx}` : idx} className="citation-card">
            <div className="citation-card-header">
              <span className="citation-doc-title" title={src.filename}>
                📄 {src.filename}
              </span>
              <span className="citation-score-badge">
                {(src.score * 100).toFixed(1)}% match
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="citation-tag">Page {src.page_number}</span>
            </div>
            <div className="citation-card-text">{src.chunk_text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
