/**
 * ChatUI.tsx — CMPE 280 Week 13, Part 2 (Group Challenge / Stretch Goal)
 *
 * Full campus chatbot UI with:
 *  - Chat message bubbles (user + assistant)
 *  - Typing indicator animation
 *  - Suggested question chips
 *  - Expandable citation source cards
 *  - Confidence badge per answer
 *  - Multi-turn conversation history
 *  - Export chat transcript (stretch)
 */

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useRAGQuery, RAGResult } from '../hooks/useRAGQuery';
import { GuardrailBanner } from './GuardrailBanner';
import { Citation } from '../data/knowledgeBase';

/* ---- Suggested Questions ---- */
const SUGGESTED_QUESTIONS = [
  'Who founded SJSU?',
  'When was SJSU founded?',
  'Where is SJSU located?',
  'How many students attend SJSU?',
  'What programs does SJSU offer?',
  'Who are some notable SJSU alumni?',
  'Where can I get medical help on campus?',
];

/* ---- Message types ---- */
interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  result?: RAGResult;
}

/* ---- Markdown-ish renderer for bold (**text**) and newlines ---- */
function renderMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\n)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part === '\n') return <br key={i} />;
    return <span key={i}>{part}</span>;
  });
}

/* ---- Citation Card ---- */
function CitationCard({ citation, index }: { citation: Citation; index: number }) {
  const typeColors: Record<string, string> = {
    official: '#4ade80',
    wikipedia: '#60a5fa',
    news: '#f97316',
    academic: '#a78bfa',
  };

  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className="citation-card"
      id={`citation-${citation.id}`}
      aria-label={`Source ${index + 1}: ${citation.title}`}
    >
      <div className="citation-header">
        <span
          className="citation-type-badge"
          style={{ '--badge-color': typeColors[citation.type] || '#9ca3af' } as React.CSSProperties}
        >
          {citation.type}
        </span>
        <span className="citation-num" aria-hidden="true">[{index + 1}]</span>
      </div>
      <div className="citation-title">{citation.title}</div>
      <div className="citation-snippet">"{citation.snippet}"</div>
      <div className="citation-url" aria-hidden="true">🔗 {citation.url.replace('https://', '')}</div>
    </a>
  );
}

/* ---- Sources Panel ---- */
function SourcesPanel({ citations, isOpen, onToggle }: {
  citations: Citation[];
  isOpen: boolean;
  onToggle: () => void;
}) {
  if (citations.length === 0) return null;

  return (
    <div className="sources-panel">
      <button
        type="button"
        className="sources-toggle"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="sources-list"
        id="sources-toggle-btn"
      >
        <span className="sources-icon" aria-hidden="true">📚</span>
        {citations.length} Source{citations.length !== 1 ? 's' : ''}
        <span className="sources-chevron" aria-hidden="true" style={{ transform: isOpen ? 'rotate(180deg)' : undefined }}>▾</span>
      </button>
      {isOpen && (
        <div id="sources-list" className="sources-list" role="list">
          {citations.map((c, i) => (
            <CitationCard key={c.id} citation={c} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---- Typing Indicator ---- */
function TypingIndicator() {
  return (
    <div className="message assistant-message typing-message" aria-label="SJSU Assistant is typing" aria-live="polite">
      <div className="message-avatar assistant-avatar" aria-hidden="true">🎓</div>
      <div className="message-bubble typing-bubble">
        <span className="typing-dot" aria-hidden="true" />
        <span className="typing-dot" aria-hidden="true" />
        <span className="typing-dot" aria-hidden="true" />
      </div>
    </div>
  );
}

/* ---- Confidence Badge ---- */
function ConfidenceBadge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  const color = confidence >= 0.9 ? '#4ade80' : confidence >= 0.7 ? '#facc15' : '#f87171';
  return (
    <span
      className="confidence-badge"
      style={{ '--conf-color': color } as React.CSSProperties}
      title={`AI confidence: ${pct}%`}
      aria-label={`Confidence ${pct}%`}
    >
      {pct}% confident
    </span>
  );
}

/* ---- Message Component ---- */
function MessageBubble({ message }: { message: Message }) {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const isAssistant = message.role === 'assistant';

  return (
    <div
      className={`message ${isAssistant ? 'assistant-message' : 'user-message'}`}
      role="article"
      aria-label={`${isAssistant ? 'Assistant' : 'You'}: ${message.text.slice(0, 60)}`}
    >
      {isAssistant && (
        <div className="message-avatar assistant-avatar" aria-hidden="true">🎓</div>
      )}
      <div className="message-body">
        <div className={`message-bubble ${isAssistant ? 'assistant-bubble' : 'user-bubble'}`}>
          <div className="message-text">
            {renderMarkdown(message.text)}
          </div>
          {isAssistant && message.result && (
            <div className="message-meta">
              <ConfidenceBadge confidence={message.result.confidence} />
              <span className="message-duration" aria-label={`Retrieved in ${message.result.duration}ms`}>
                ⚡ {message.result.duration}ms
              </span>
            </div>
          )}
        </div>

        {/* Citations */}
        {isAssistant && message.result && message.result.citations.length > 0 && (
          <SourcesPanel
            citations={message.result.citations}
            isOpen={sourcesOpen}
            onToggle={() => setSourcesOpen(o => !o)}
          />
        )}

        {/* Part 3 Guardrail Banner */}
        {isAssistant && message.result && (
          <GuardrailBanner
            isMedical={message.result.isMedical}
            confidence={message.result.confidence}
            onRetry={() => {
              // Scroll to input and pre-fill with rephrase hint
              const input = document.getElementById('chat-input') as HTMLInputElement;
              if (input) {
                input.value = `Please explain more about: ${message.result!.query}`;
                input.focus();
              }
            }}
          />
        )}

        <time
          className="message-time"
          dateTime={message.timestamp.toISOString()}
          aria-label={`Sent at ${message.timestamp.toLocaleTimeString()}`}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </time>
      </div>
      {!isAssistant && (
        <div className="message-avatar user-avatar" aria-hidden="true">👤</div>
      )}
    </div>
  );
}

/* ====================================================================
   Main ChatUI Component
   ==================================================================== */
export function ChatUI() {
  const { query, isLoading, result, error } = useRAGQuery();
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "👋 Hi! I'm the SJSU Campus Assistant powered by RAG (Retrieval-Augmented Generation). Ask me anything about San José State University!\n\nTry: \"Who founded SJSU?\" or \"When was SJSU founded?\"",
      timestamp: new Date(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // When we get a result, add assistant message
  useEffect(() => {
    if (result) {
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: result.answer,
        timestamp: new Date(),
        result,
      };
      setMessages(prev => [...prev, assistantMsg]);
    }
  }, [result]);

  const sendMessage = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: messageText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    await query(messageText);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const exportChat = () => {
    const lines = messages.map(m =>
      `[${m.timestamp.toLocaleTimeString()}] ${m.role === 'user' ? 'You' : 'SJSU Assistant'}: ${m.text}`
    );
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sjsu-chat-transcript.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="chat-wrapper" role="main" aria-label="SJSU Campus Chatbot">
      {/* Header */}
      <header className="chat-header">
        <div className="chat-header-left">
          <div className="chat-avatar" aria-hidden="true">🎓</div>
          <div>
            <h1 className="chat-title">SJSU Campus Assistant</h1>
            <p className="chat-subtitle">Powered by RAG — CMPE 280 Week 13</p>
          </div>
        </div>
        <div className="chat-header-right">
          <div className="status-dot" aria-label="AI assistant is online" title="Online" />
          <button
            id="export-chat-btn"
            type="button"
            className="btn-export"
            onClick={exportChat}
            aria-label="Export chat transcript as text file"
            title="Export chat"
          >
            ↓ Export
          </button>
        </div>
      </header>

      {/* Messages */}
      <div
        className="messages-container"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && <TypingIndicator />}
        {error && (
          <div className="error-message" role="alert">
            ⚠️ {error}
          </div>
        )}
        <div ref={messagesEndRef} aria-hidden="true" />
      </div>

      {/* Suggested Questions */}
      <div className="suggestions-bar" aria-label="Suggested questions">
        <div className="suggestions-scroll" role="list">
          {SUGGESTED_QUESTIONS.map(q => (
            <button
              key={q}
              type="button"
              className="suggestion-chip"
              onClick={() => sendMessage(q)}
              disabled={isLoading}
              role="listitem"
              aria-label={`Ask: ${q}`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="chat-input-area" role="form" aria-label="Send a message">
        <div className="input-row">
          <label htmlFor="chat-input" className="sr-only">Type your question about SJSU</label>
          <input
            ref={inputRef}
            id="chat-input"
            type="text"
            className="chat-input"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about SJSU history, programs, campus life…"
            aria-label="Type your question"
            aria-multiline="false"
            disabled={isLoading}
            maxLength={500}
            autoComplete="off"
            spellCheck="true"
          />
          <button
            id="send-message-btn"
            type="button"
            className="btn-send"
            onClick={() => sendMessage()}
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
            aria-busy={isLoading}
          >
            {isLoading ? (
              <span className="send-spinner" aria-hidden="true" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" x2="11" y1="2" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            )}
          </button>
        </div>
        <p className="input-hint" aria-live="off">
          Press <kbd>Enter</kbd> to send · <kbd>↓</kbd> Export for Canvas submission
        </p>
      </div>

      {/* Screen reader only styles */}
      <style>{`.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }`}</style>
    </div>
  );
}

export default ChatUI;
