import React, { useState } from 'react';
import './ExtraPages.css';

export default function ContactPage({ onBackHome }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [sentToast, setSentToast] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const savedUser = localStorage.getItem('shareeghor_user');
    if (!savedUser) {
      window.dispatchEvent(
        new CustomEvent('shareeghor-add-to-cart', {
          detail: { redirectMessage: 'Please sign in first to send us a message.' },
        })
      );
      window.scrollTo(0, 0);
      return;
    }

    setSending(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSentToast(true);
        setFormData({ name: '', email: '', phone: '', message: '' });
        setTimeout(() => setSentToast(false), 3200);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="sg-extra-page">
      {sentToast && (
        <div className="sg-extra-toast">
          ✔ Thank you! Your message has been received by ShareeGhor.
        </div>
      )}

      <div className="sg-extra-topbar">
        <button type="button" className="sg-extra-back" onClick={onBackHome}>
          ← Back to Home
        </button>
        <span className="sg-extra-crumb">
          HOME / <strong>CONTACT US</strong>
        </span>
      </div>

      <div className="sg-extra-hero">
        <span className="sg-extra-kicker">GET IN TOUCH</span>
        <h1>Visit Our Flagship & Concierge</h1>
        <p>
          Connect with our bridal stylists, inquire about custom weaves, or
          visit our boutique.
        </p>
      </div>

      <div className="sg-contact-grid">
        {/* বামপাশে সোশ্যাল আইকন (Instagram, Facebook, WhatsApp নম্বর) ও ঠিকানা */}
        <div className="sg-contact-info-card">
          <h3>Connect With ShareeGhor</h3>
          <p className="sg-contact-sub">
            Click any icon below to visit our official pages or chat directly on
            WhatsApp.
          </p>

          <div className="sg-social-links-stack">
            {/* WhatsApp */}
            <a
              href="https://wa.me/8801700000000"
              target="_blank"
              rel="noopener noreferrer"
              className="sg-social-box whatsapp"
            >
              <span className="sg-social-svg">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.459 3.475 1.331 4.988L2 22l5.184-1.359a9.927 9.927 0 0 0 4.847 1.26h.004c5.515 0 9.969-4.454 9.969-9.969A9.93 9.93 0 0 0 19.08 4.92 9.91 9.91 0 0 0 12.031 2zm5.82 14.273c-.246.693-1.434 1.326-1.994 1.41-.51.076-1.156.108-1.865-.117-.43-.137-.982-.32-1.69-.625-2.975-1.284-4.918-4.283-5.066-4.48-.148-.198-1.21-1.61-1.21-3.071 0-1.461.766-2.18 1.038-2.477.272-.297.594-.371.792-.371.198 0 .396.002.569.01.183.009.428-.07.669.51.247.594.841 2.055.915 2.204.074.148.124.322.025.52-.099.198-.148.322-.297.495-.148.173-.312.387-.446.52-.148.148-.303.309-.13.606.173.297.769 1.269 1.651 2.055 1.135 1.012 2.091 1.326 2.388 1.474.297.148.47.124.643-.074.173-.198.742-.866.94-1.163.198-.297.396-.247.668-.148.272.099 1.732.817 2.029.965.297.148.495.223.569.346.074.124.074.718-.172 1.411z" />
                </svg>
              </span>
              <div>
                <small>WHATSAPP DIRECT</small>
                <strong>+880 1700-000000</strong>
              </div>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/shareeghor"
              target="_blank"
              rel="noopener noreferrer"
              className="sg-social-box instagram"
            >
              <span className="sg-social-svg">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </span>
              <div>
                <small>INSTAGRAM</small>
                <strong>@shareeghor.official</strong>
              </div>
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/shareeghor"
              target="_blank"
              rel="noopener noreferrer"
              className="sg-social-box facebook"
            >
              <span className="sg-social-svg">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </span>
              <div>
                <small>FACEBOOK PAGE</small>
                <strong>fb.com/shareeghor</strong>
              </div>
            </a>
          </div>

          <div className="sg-boutique-address">
            <strong>Flagship Boutique</strong>
            <p>Zindabazar Heritage Avenue, Sylhet & Banani Road 11, Dhaka</p>
            <p>Hours: Saturday – Thursday, 10:30 AM – 9:00 PM</p>
          </div>
        </div>

        {/* ডানপাশে মেসেজ ফর্ম */}
        <form className="sg-contact-form-card" onSubmit={handleSubmit}>
          <h3>Send Us a Message</h3>

          <label>Your Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <label>Phone / WhatsApp Number</label>
          <input
            type="tel"
            placeholder="+880 1XXX-XXXXXX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />

          <label>Your Inquiry</label>
          <textarea
            rows="4"
            placeholder="Tell us about the saree, bridal customization, or order query..."
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            required
          />

          <button type="submit" className="sg-extra-submit-btn" disabled={sending}>
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>

      {/* নিচে ফুল-উইডথ ইন্টারেক্টিভ লোকেশন ম্যাপ */}
      <div className="sg-contact-map-wrap">
        <div className="sg-map-header">
          <h3>Find Us on Map</h3>
          <span>Sylhet • Dhaka Flagship Locations</span>
        </div>
        <iframe
          title="ShareeGhor Boutique Location"
          src="https://www.google.com/maps?q=Zindabazar,Sylhet,Bangladesh&output=embed"
          width="100%"
          height="380"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
        />
      </div>
    </div>
  );
}