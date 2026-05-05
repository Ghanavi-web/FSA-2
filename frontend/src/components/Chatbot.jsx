import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Loader } from 'lucide-react';

const API = 'http://localhost:5000';

const Chatbot = () => {
  const [isOpen, setIsOpen]     = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! 👋 I'm your IT Department AI Assistant powered by Gemini. Ask me anything about events, booking, or the platform!", isBot: true }
  ]);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef           = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => { scrollToBottom(); }, [messages, isOpen]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMsg = { text, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { text: data.reply || 'Sorry, I had trouble with that!', isBot: true }]);
    } catch {
      setMessages(prev => [...prev, { text: 'Connection error. Please try again later.', isBot: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const quickReplies = ['How do I book a ticket?', 'What events are available?', 'How does the QR ticket work?'];

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with AI Assistant"
        style={{
          position: 'fixed', bottom: '2rem', right: '2rem',
          width: '58px', height: '58px', borderRadius: '50%',
          background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
          color: 'white', border: 'none',
          boxShadow: '0 6px 20px rgba(99,102,241,0.5)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          transform: isOpen ? 'scale(0) rotate(90deg)' : 'scale(1) rotate(0deg)',
        }}
      >
        <MessageCircle size={26} />
      </button>

      {/* Chat Window */}
      <div style={{
        position: 'fixed', bottom: '2rem', right: '2rem',
        width: '360px', height: '520px',
        background: 'var(--bg-dark)',
        border: '1px solid var(--card-border)',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
        display: 'flex', flexDirection: 'column',
        zIndex: 1001,
        transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s',
        transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        overflow: 'hidden',
      }}>

        {/* Header */}
        <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={18} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>IT Event Assistant</div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                Powered by Gemini AI
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)}
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', cursor: 'pointer', padding: '0.3rem', borderRadius: '8px', display: 'flex', transition: 'background 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: '#0a0c14' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ alignSelf: msg.isBot ? 'flex-start' : 'flex-end', maxWidth: '82%', display: 'flex', gap: '0.5rem', flexDirection: msg.isBot ? 'row' : 'row-reverse', alignItems: 'flex-end' }}>
              {msg.isBot && (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={14} color="white" />
                </div>
              )}
              <div style={{
                padding: '0.65rem 0.9rem',
                borderRadius: msg.isBot ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                background: msg.isBot ? 'rgba(255,255,255,0.07)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)',
                color: '#f8fafc',
                fontSize: '0.87rem', lineHeight: 1.5,
                border: msg.isBot ? '1px solid rgba(255,255,255,0.08)' : 'none',
              }}>
                {msg.text}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={14} color="white" />
              </div>
              <div style={{ padding: '0.65rem 1rem', borderRadius: '16px 16px 16px 4px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '4px', alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <span key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#a78bfa', display: 'inline-block', animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick replies */}
        {messages.length <= 1 && !isTyping && (
          <div style={{ padding: '0.5rem 1rem', background: '#0a0c14', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {quickReplies.map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)}
                style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,92,246,0.15)'}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSubmit} style={{ padding: '0.75rem 1rem', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: '0.5rem', background: '#0d0f1a' }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask me anything..."
            disabled={isTyping}
            style={{ flex: 1, padding: '0.55rem 1rem', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#f8fafc', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit' }}
          />
          <button type="submit" disabled={isTyping || !input.trim()}
            style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: 'white', border: 'none', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: isTyping || !input.trim() ? 'not-allowed' : 'pointer', opacity: isTyping || !input.trim() ? 0.5 : 1, transition: 'all 0.2s', flexShrink: 0 }}>
            {isTyping ? <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default Chatbot;
