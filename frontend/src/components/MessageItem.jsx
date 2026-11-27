import React, { useMemo } from 'react';
import CitationsBox from './CitationsBox';
import { renderMarkdown } from '../utils/markdown';

export default function MessageItem({ message }) {
  const isUser = message.role === 'user';
  const htmlContent = useMemo(() => renderMarkdown(message.content), [message.content]);

  if (isUser) {
    return (
      <div className="message-row user">
        <div className="message-bubble">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="message-row bot">
      <div className="message-avatar bot">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="16" height="12" x="4" y="8" rx="2"></rect>
          <path d="M12 8V4H8"></path>
        </svg>
      </div>

      <div className="message-bubble">
        <div
          className={`bubble-content ${message.isStreaming ? 'streaming-cursor' : ''}`}
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        {message.sources && message.sources.length > 0 && (
          <CitationsBox sources={message.sources} />
        )}
      </div>
    </div>
  );
}
