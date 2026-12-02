import React, { useState, useRef, useEffect } from 'react';
import './ChatWidget.css';

const QUICK_REPLIES = [
  'Bridal Saree Price',
  'Delivery Time & Charge',
  'Cash on Delivery?',
  'Talk to Stylist',
];

const getBotReply = (text) => {
  const q = text.toLowerCase();
  if (q.includes('cod') || q.includes('cash') || q.includes('payment')) {
    return 'Yes! We support Cash on Delivery across Bangladesh as well as instant online payment via bKash, Nagad, and Cards through ShurjoPay.';
  }
  if (q.includes('price') || q.includes('dam') || q.includes('bridal')) {
    return 'Our handloom sarees start from ৳6,800, and exclusive Bridal Couture ranges from ৳18,000 to ৳35,000. You can explore the Bridal Collection from the menu!';
  }
  if (q.includes('delivery') || q.includes('shipping') || q.includes('charge')) {
    return 'We deliver across Bangladesh within 2–4 business days. Enjoy FREE insured delivery on orders over ৳5,000!';
  }
  if (q.includes('stylist') || q.includes('help') || q.includes('contact')) {
    return 'Our Saree Stylist is available on WhatsApp & Hotline at +880 1700-000000 (10 AM – 10 PM). Or leave your query here!';
  }
  return 'Thank you for reaching out to ShareeGhor! Our bridal & handloom concierge will assist you shortly. Feel free to ask about fabric, price, or delivery.';
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to ShareeGhor ✨ Looking for a specific Banarasi, Jamdani, or Bridal weave? Ask me anything!',
      time: 'Now',
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (msgText) => {
    const clean = msgText.trim();
    if (!clean) return;

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: clean,
      time: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: getBotReply(clean),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 550);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="sg-chat-wrapper">
      {isOpen && (
        <div className="sg-chat-window">
          <div className="sg-chat-header">
            <div className="sg-chat-brand">
              <span className="sg-chat-dot" />
              <div>
                <h4>ShareeGhor Concierge</h4>
                <small>Online • Bridal &amp; Weave Stylist</small>
              </div>
            </div>
            <button
              type="button"
              className="sg-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Chat"
            >
              ✕
            </button>
          </div>

          <div className="sg-chat-body">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`sg-chat-bubble-row ${
                  m.sender === 'user' ? 'user' : 'bot'
                }`}
              >
                <div className="sg-chat-bubble">
                  <p>{m.text}</p>
                  <span>{m.time}</span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="sg-chat-quick-row">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form className="sg-chat-footer" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Write a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Send">
              ➤
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`sg-chat-fab ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Chat with ShareeGhor"
        title="Chat with us"
      >
        {isOpen ? (
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>✕</span>
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </div>
  );
}