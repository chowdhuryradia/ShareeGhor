import React, { useState, useEffect } from 'react';
import './BrandFooter.css';

const MINI_SLIDER_IMAGES = [
  {
    src: '/assets/images/ivory.jpg',
    fallback: '/assets/images/Bridal-Lehengas.jpg',
    alt: 'Ivory Heritage Weave',
  },
  {
    src: '/assets/images/pink.jpg',
    fallback: '/assets/images/curtain.jpg',
    alt: 'Blush Festive Drape',
  },
  {
    src: '/assets/images/curtain.jpg',
    fallback: '/assets/images/Royel.jpeg',
    alt: 'Royal Crimson Silk',
  },
  {
    src: '/assets/images/Royel.jpeg',
    fallback: '/assets/images/Bridal-Lehengas.jpg',
    alt: 'Bridal Couture',
  },
];

const RANGE_ITEMS = [
  {
    label: 'Six Moods',
    action: 'scroll-six-moods',
  },
  {
    label: 'Dhakai Muslin Jamdani',
    action: 'open-jamdani-page',
  },
  {
    label: 'Silk',
    action: 'open-silk-page',
  },
  {
    label: 'The Bridal Collection',
    action: 'scroll-bridal',
  },
];

export default function BrandFooter() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % MINI_SLIDER_IMAGES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRangeClick = (action) => {
    if (action === 'scroll-six-moods') {
      scrollToSection('six-moods-section');
    } else if (action === 'open-jamdani-page') {
      window.dispatchEvent(
        new CustomEvent('shareeghor-open-category-page', {
          detail: 'Dhakai Muslin Jamdani',
        })
      );
    } else if (action === 'open-new-in-page') {
      // CategoryShowcase-এর NEW IN পেজ ওপেন করবে
      window.dispatchEvent(
        new CustomEvent('shareeghor-open-showcase-cat', {
          detail: 'new-in',
        })
      );
    } else if (action === 'open-silk-page') {
      // CategoryShowcase-এর Silk পেজ ওপেন করবে
      window.dispatchEvent(
        new CustomEvent('shareeghor-open-showcase-cat', {
          detail: 'silk',
        })
      );
    } else if (action === 'open-party-saree-page') {
      // CategoryShowcase-এর Party Saree পেজ ওপেন করবে
      window.dispatchEvent(
        new CustomEvent('shareeghor-open-showcase-cat', {
          detail: 'party-saree',
        })
      );
    } else if (action === 'scroll-bridal') {
      window.dispatchEvent(new Event('shareeghor-open-bridal'));
      scrollToSection('bridal-collection-section');
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('⚠ Please enter a valid email address.');
      return;
    }
    showToast(`✔ Subscribed (${email}) to ShareeGhor updates!`);
    setEmail('');
  };

  const currentCard = MINI_SLIDER_IMAGES[slideIdx];

  return (
    <footer className="sg-brand-footer">
      {toastMsg && <div className="sg-ft-toast">{toastMsg}</div>}

      {/* পেছনের কম ওপাসিটির ফুল-ব্যাকগ্রাউন্ড ইমেজ */}
      <div className="sg-ft-bg-wrap">
        <img
          src="/assets/images/footer.jpg"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.triedPng) {
              img.dataset.triedPng = 'true';
              img.src = '/assets/images/footer.png';
            } else if (!img.dataset.triedJpeg) {
              img.dataset.triedJpeg = 'true';
              img.src = '/assets/images/footer.jpeg';
            } else {
              img.src = '/assets/images/Bridal-Lehengas.jpg';
            }
          }}
          alt="ShareeGhor Bridal Background"
          className="sg-ft-bg-image"
        />
        <div className="sg-ft-bg-tint" />
      </div>

      <div className="sg-ft-content-layer">
        {/* ১. ওপরের অংশ: TRENDS | মিনি স্লাইডার | Explore The Range */}
        <div className="sg-ft-top-showcase">
          <div className="sg-ft-top-left">
            <h2 className="sg-ft-giant-title">TRENDS</h2>
            <button
              type="button"
              className="sg-ft-pill-btn"
              onClick={() => scrollToSection('shop-categories')}
            >
              Browse All
            </button>

            <div className="sg-ft-story-note">
              <strong>Woven Behind The Drape</strong>
              <p>
                Crafted in heritage looms with pure silk, zari threads, and
                timeless Bengali artistry tailored for modern grace.
              </p>
            </div>
          </div>

          <div className="sg-ft-top-center">
            <div className="sg-ft-mini-frame">
              <img
                key={currentCard.src}
                src={currentCard.src}
                onError={(e) => {
                  e.currentTarget.src = currentCard.fallback;
                }}
                alt={currentCard.alt}
              />
            </div>
            <div className="sg-ft-mini-dots">
              {MINI_SLIDER_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  className={idx === slideIdx ? 'active' : ''}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
          </div>

          {/* ডানপাশের Explore The Range লিস্ট */}
          <div className="sg-ft-top-right">
            <h3 className="sg-ft-range-heading">Explore The Range</h3>
            <ul className="sg-ft-range-list">
              {RANGE_ITEMS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => handleRangeClick(item.action)}
                  >
                    <span>{item.label}</span>
                    <span className="sg-ft-arrow">→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ২. মাঝের ৫-কলাম ফুটার নেভিগেশন ও নিউজলেটার */}
        <div className="sg-ft-middle-grid">
          <div className="sg-ft-col-brand">
            <div className="sg-ft-logo-script">SHAREEGHOR</div>
            <p>
              Heirloom handloom sarees & bridal couture celebrating quiet luxury
              and traditional craftsmanship.
            </p>
          </div>

          <div className="sg-ft-col-links">
            <h4>Shop</h4>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('open-new-in-page')}
                >
                  New In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('open-silk-page')}
                >
                  Silk Sarees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('open-party-saree-page')}
                >
                  Party Saree
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('scroll-bridal')}
                >
                  Bridal Edit
                </button>
              </li>
            </ul>
          </div>

          <div className="sg-ft-col-links">
            <h4>Explore</h4>
            <ul>
              <li>
                <button type="button" onClick={() => scrollToSection('home')}>
                  Our Heritage
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('open-jamdani-page')}
                >
                  Dhakai Jamdani
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRangeClick('scroll-six-moods')}
                >
                  Six Moods
                </button>
              </li>
            </ul>
          </div>

          <div className="sg-ft-col-links">
            <h4>Support</h4>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => showToast('📞 Helpline: +880 1700-000000')}
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    showToast('🚚 Free delivery on orders over ৳5,000!')
                  }
                >
                  Shipping & Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    showToast('✨ Dry clean recommended for pure silk & zari.')
                  }
                >
                  Saree Care Guide
                </button>
              </li>
            </ul>
          </div>

          <div className="sg-ft-col-newsletter">
            <h4>Stay updated</h4>
            <p>
              Receive private previews of new handloom drops and festive edits.
            </p>
            <form className="sg-ft-sub-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="sg-ft-pill-btn">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* ৩. নিচের কপিরাইট বার */}
        <div className="sg-ft-copyright-bar">
          <span>© 2026 ShareeGhor. All rights reserved.</span>
          <span>Dhaka • Sylhet • Worldwide Shipping</span>
        </div>
      </div>
    </footer>
  );
}