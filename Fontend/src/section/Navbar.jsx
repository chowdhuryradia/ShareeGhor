import React, { useState } from 'react';
import './Navbar.css';

export default function Navbar({ user, cartCount = 0, onNavigate, onSearch }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGoHome = () => {
    setDrawerOpen(false);
    const homeEl = document.getElementById('home');
    if (homeEl) {
      homeEl.scrollIntoView({ behavior: 'smooth' });
    } else if (onNavigate) {
      onNavigate('home');
    }
  };

  const handleGoWorthTheHype = () => {
    setDrawerOpen(false);
    const hypeEl = document.getElementById('worth-the-hype');
    if (hypeEl) {
      hypeEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <>
      <header className="sg-navbar">
        {/* বামপাশে শাড়িঘর লোগো ও ব্র্যান্ড নাম */}
        <a
          href="#home"
          className="sg-nav-brand"
          onClick={(e) => {
            e.preventDefault();
            handleGoHome();
          }}
        >
          <img
            src="/assets/images/logo.png"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.triedJpg) {
                img.dataset.triedJpg = 'true';
                img.src = '/assets/images/logo.jpg';
              } else if (!img.dataset.triedJpeg) {
                img.dataset.triedJpeg = 'true';
                img.src = '/assets/images/logo.jpeg';
              } else if (!img.dataset.triedWebp) {
                img.dataset.triedWebp = 'true';
                img.src = '/assets/images/logo.webp';
              }
            }}
            alt="শাড়িঘর লোগো"
            className="sg-brand-logo-img"
          />
          <span className="sg-brand-text">
            Sharee<span>Ghor</span>
          </span>
        </a>

        {/* ডানপাশে Search, Account, Cart ও Burger Menu */}
        <div className="sg-nav-right">
          <form
            className={`sg-nav-search ${searchOpen ? 'open' : ''}`}
            onSubmit={handleSearchSubmit}
          >
            {searchOpen && (
              <input
                type="text"
                placeholder="Search sarees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            )}
            <button
              type="button"
              className="sg-nav-circle-btn"
              aria-label="Search"
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>

          <button
            type="button"
            className="sg-nav-circle-btn"
            aria-label="Account"
            onClick={() => {
              if (user) {
                onNavigate && onNavigate('account');
              } else {
                onNavigate && onNavigate('auth', 'Please sign in to view your account.');
              }
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>

          <button
            type="button"
            className="sg-nav-circle-btn"
            aria-label="Cart"
            onClick={() => {
              if (user) {
                onNavigate && onNavigate('cart');
              } else {
                onNavigate && onNavigate('auth', 'Please sign in to view your cart.');
              }
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="sg-cart-badge">{cartCount}</span>}
          </button>

          {/* বার্গার মেনু বাটন */}
          <button
            type="button"
            className="sg-burger-circle"
            aria-label="Open Menu"
            onClick={() => setDrawerOpen(true)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      {/* ফুল-হাইট সাইড ড্রয়ার মেনু (শুধু Home ও Worth the Hype) */}
      {drawerOpen && (
        <div
          className="sg-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="sg-side-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sg-drawer-top">
              <span className="sg-drawer-title">MENU</span>
              <button
                type="button"
                className="sg-drawer-close"
                aria-label="Close Menu"
                onClick={() => setDrawerOpen(false)}
              >
                ✕
              </button>
            </div>

            <nav className="sg-drawer-nav">
              <button type="button" onClick={handleGoHome}>
                Home
              </button>
              <button type="button" onClick={handleGoWorthTheHype}>
                Worth the Hype
              </button>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}