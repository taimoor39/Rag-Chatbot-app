import React from 'react';

export default function ChatNavbar() {
  return (
    <div className="chat-navbar">
      <div className="nav-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10a37f" strokeWidth="2">
          <rect width="16" height="12" x="4" y="8" rx="2"></rect>
          <path d="M12 8V4H8"></path>
          <path d="M2 14h2"></path>
          <path d="M20 14h2"></path>
          <path d="M15 13v2"></path>
          <path d="M9 13v2"></path>
        </svg>
        <span>OpenAI RAG Assistant</span>
      </div>
      <div className="engine-pill">
        <span>Qdrant + Valkey Engine</span>
      </div>
    </div>
  );
}
