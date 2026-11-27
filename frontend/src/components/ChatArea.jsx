import React, { useState, useRef, useEffect } from 'react';
import ChatNavbar from './ChatNavbar';
import MessageItem from './MessageItem';

const SUGGESTIONS = [
  {
    title: 'Summarize document',
    sub: 'Extract the key takeaways and main concepts',
    prompt: 'Summarize the key findings from my uploaded document.',
  },
  {
    title: 'Analyze conclusions',
    sub: 'Review conclusions with page citations',
    prompt: 'What are the main topics and conclusions mentioned in the text?',
  },
  {
    title: 'Extract statistics',
    sub: 'List numbers, dates, and quantitative data',
    prompt: 'Extract any dates, numbers, and critical statistics mentioned in the document.',
  },
];

export default function ChatArea({
  messages = [],
  isGenerating = false,
  onSendMessage,
  onAttachClick,
}) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom smoothly on message change or streaming update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Adjust textarea height dynamically
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isGenerating) return;

    onSendMessage(trimmed);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
    }
  };

  const handleSuggestionClick = (prompt) => {
    if (isGenerating) return;
    onSendMessage(prompt);
  };

  return (
    <main className="chat-main">
      <ChatNavbar />

      <div className="messages-container">
        <div className="messages-inner">
          {messages.length === 0 ? (
            <div className="hero-screen">
              <div className="hero-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 8V4H8"></path>
                  <rect width="16" height="12" x="4" y="8" rx="2"></rect>
                  <path d="M2 14h2"></path>
                  <path d="M20 14h2"></path>
                  <path d="M15 13v2"></path>
                  <path d="M9 13v2"></path>
                </svg>
              </div>

              <h1 className="hero-title">How can I help with your documents?</h1>
              <p className="hero-sub">
                Upload your PDF documents on the left. The Valkey background worker will extract, embed, and store them
                in Qdrant for accurate retrieval.
              </p>

              <div className="suggestions-grid">
                {SUGGESTIONS.map((item, idx) => (
                  <div
                    key={idx}
                    className="suggestion-card"
                    onClick={() => handleSuggestionClick(item.prompt)}
                  >
                    <div className="suggestion-title">{item.title}</div>
                    <div className="suggestion-sub">{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <MessageItem key={msg.id} message={msg} />)
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Floating Input Capsule */}
      <div className="input-container-wrapper">
        <div className="input-box">
          <button
            className="btn-icon-action"
            type="button"
            title="Attach PDF Document"
            onClick={onAttachClick}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
            </svg>
          </button>

          <textarea
            ref={textareaRef}
            className="chat-textarea"
            rows={1}
            placeholder="Ask a question about your uploaded documents..."
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />

          <button
            className="btn-icon-action btn-send"
            type="button"
            title="Send message"
            disabled={!inputText.trim() || isGenerating}
            onClick={handleSend}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m22 2-7 20-4-9-9-4Z"></path>
              <path d="M22 2 11 13"></path>
            </svg>
          </button>
        </div>

        <div className="disclaimer-text">
          RAG AI retrieves relevant chunks from Qdrant vector database and streams answers grounded in your documents.
        </div>
      </div>
    </main>
  );
}
