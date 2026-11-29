import React, { useRef, useState } from 'react';

export default function Sidebar({
  documents = [],
  indexing = {},
  health = {},
  user = null,
  onNewChat,
  onUpload,
  onDeleteDoc,
  onLogout,
}) {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        alert('Please upload a PDF (.pdf) file.');
        return;
      }
      onUpload(file);
      e.target.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        alert('Please upload a PDF (.pdf) file.');
        return;
      }
      onUpload(file);
    }
  };

  const isHealthy = health.valkey_connected && health.qdrant_connected;

  return (
    <aside className="sidebar">
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="brand-title">
          <div className="brand-icon-wrap">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10a37f" strokeWidth="2.2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
          </div>
          <span>Chatbot-1122</span>
          <span className="brand-badge">Valkey</span>
        </div>

        <button className="btn-new-chat" onClick={onNewChat} type="button">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14"></path>
          </svg>
          <span>New conversation</span>
        </button>
      </div>

      {/* Document Knowledge Base Section */}
      <div className="sidebar-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span className="section-label">Vector Knowledge Base</span>
          <span className="badge-count">{documents.length}</span>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          className={`dropzone ${isDragOver ? 'dragover' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="dropzone-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
          </div>
          <p className="dropzone-text">
            <strong>Upload PDF</strong> or drag & drop
          </p>
          <p className="dropzone-sub">Indexes via Valkey background queue</p>
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        {/* Asynchronous Indexing Status Card */}
        {indexing.active && (
          <div className="indexing-status-card">
            <div className="indexing-title">{indexing.title || 'Processing in Valkey...'}</div>
            <div className="progress">
              <div
                className={`progress-bar-animated-custom ${indexing.isError ? 'progress-bar-error' : ''}`}
                style={{ width: `${indexing.progress || 15}%` }}
              />
            </div>
          </div>
        )}

        {/* Indexed Documents List */}
        <div className="docs-list">
          {documents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              No PDF documents indexed yet.
              <br />
              Upload a PDF above to get started.
            </div>
          ) : (
            documents.map((doc) => (
              <div key={doc.document_id} className="doc-item">
                <div style={{ overflow: 'hidden' }}>
                  <div className="doc-name" title={doc.filename}>
                    📄 {doc.filename}
                  </div>
                  <div className="doc-meta">{doc.chunk_count} chunks indexed</div>
                </div>

                <button
                  className="btn-delete-doc"
                  type="button"
                  title="Delete document"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Remove "${doc.filename}" from Qdrant vector database?`)) {
                      onDeleteDoc(doc.document_id);
                    }
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* User Profile Bar */}
      {user && (
        <div className="user-profile-section">
          <div className="user-profile-info">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="user-avatar-placeholder">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <div className="user-text">
              <span className="user-name" title={user.displayName || 'User'}>
                {user.displayName || 'User'}
              </span>
              <span className="user-email" title={user.email || ''}>
                {user.email || ''}
              </span>
            </div>
          </div>

          <button
            className="btn-logout"
            type="button"
            title="Sign out"
            onClick={onLogout}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      )}

      {/* Sidebar Footer with Health Status */}
      <div className="sidebar-footer">
        <div className={`status-badge ${!isHealthy ? 'degraded' : ''}`}>
          <span className={`status-dot ${!isHealthy ? 'degraded' : ''}`}></span>
          <span>
            {isHealthy
              ? 'Valkey & Qdrant Online'
              : health.status === 'offline'
              ? 'Backend Offline'
              : 'Services Degraded'}
          </span>
        </div>
        <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>v1.0 (React)</span>
      </div>
    </aside>
  );
}
