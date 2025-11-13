import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const DEFAULT_SESSION = () => 'sess-' + Math.random().toString(36).slice(2, 10);

export default function App() {
  const [sessionId] = useState(DEFAULT_SESSION);
  const [messages, setMessages] = useState([
    { id: 0, role: 'assistant', text: "Hi — I'm Tina. Press Send to start. I'll ask permission first." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickReplies, setQuickReplies] = useState([]);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages]);

  // Send message function
  async function sendMessage(e, textOverride) {
    if (e) e.preventDefault();
    const text = textOverride || input.trim();
    if (!text) return;

    const userMessage = { id: Date.now(), role: 'user', text };
    setMessages(m => [...m, userMessage]);
    setInput('');
    setQuickReplies([]);
    setLoading(true);

    try {
      const resp = await axios.post(`${import.meta.env.VITE_API_BASE || 'http://localhost:4000'}/chat`, {
        sessionId,
        message: text
      }, { timeout: 120000 });

      const { reply, suggestions } = resp.data;
      setMessages(m => [...m, { id: Date.now() + 1, role: 'assistant', text: reply }]);
      if (suggestions?.length) setQuickReplies(suggestions);
    } catch (err) {
      console.error(err);
      setMessages(m => [...m, { id: Date.now() + 2, role: 'assistant', text: 'Sorry — something went wrong calling the AI service.' }]);
    } finally {
      setLoading(false);
    }
  }

  // Handle Enter key for sending
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="header">
        <h1>Tina — Insurance Recommender</h1>
      </header>

      <main className="chat-area">
        <div className="messages" ref={messagesRef}>
          {messages.map(msg => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="meta">{msg.role === 'assistant' ? 'Tina' : 'You'}</div>
              <div className="text">{msg.text}</div>
            </div>
          ))}
          {loading && (
            <div className="message assistant typing-indicator">
              <div className="meta">Tina</div>
              <div className="text">Typing…</div>
            </div>
          )}
        </div>

        {quickReplies.length > 0 && (
          <div className="quick-replies">
            {quickReplies.map((q, i) => (
              <button key={i} className="quick-btn" onClick={() => sendMessage(null, q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <form className="composer" onSubmit={sendMessage}>
          <textarea
            className="input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer here..."
            rows={2}
          ></textarea>
          <button type="submit" className="send-btn" disabled={loading}>Send</button>
        </form>
      </main>
    </div>
  );
}
