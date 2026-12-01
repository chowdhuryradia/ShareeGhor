import React, { useState, useEffect, useRef } from 'react';
import './Navbar.css';

const STATIC_SITE_SAREES = [
  // New Drop 2026 (ChangeLookSection)
  {
    _id: 'cl-1',
    name: 'IVORY ORGANZA BLOOM',
    category: 'New Drop 2026',
    price: 18400,
    image: '/assets/images/ivory.jpg',
    description: 'Hand-embellished pure tissue organza drape finished with delicate zari resham florals.',
  },
  {
    _id: 'cl-2',
    name: 'ROSE NET EMBROIDERED',
    category: 'New Drop 2026',
    price: 21800,
    image: '/assets/images/pink.jpg',
    description: 'Featherlight blush-rose tulle net saree intricately hand-worked with antique sequin vines.',
  },
  {
    _id: 'cl-3',
    name: 'ROYAL CRIMSON KATAN SILK',
    category: 'New Drop 2026',
    price: 24500,
    image: '/assets/images/curtain.jpg',
    description: 'Authentic handloom Katan silk woven with pure gold-toned zari motifs.',
  },
  // ShareeGhor Archive (EditorialShowcase)
  {
    _id: 'ed-1',
    name: 'First Light Mustard & Ivory Silk Saree',
    category: 'ShareeGhor Archive',
    price: 16500,
    image: '/assets/images/haldi.jpg',
    description: 'Morning haldi & rituals silk weave.',
  },
  {
    _id: 'ed-2',
    name: 'Courtyard Air Maroon Zari Saree',
    category: 'ShareeGhor Archive',
    price: 19200,
    image: '/assets/images/curtain.jpg',
    description: 'Heritage courtyard festive weaves.',
  },
  {
    _id: 'ed-3',
    name: 'Golden Dusk Rose Embroidered Saree',
    category: 'ShareeGhor Archive',
    price: 22400,
    image: '/assets/images/pink.jpg',
    description: 'Twilight reception silk edition.',
  },
  {
    _id: 'ed-4',
    name: 'Wedding Circle Royal Bridal Saree',
    category: 'ShareeGhor Archive',
    price: 26800,
    image: '/assets/images/Bridal-Lehengas.jpg',
    description: 'Grand bridal heirloom collection.',
  },
  {
    _id: 'ed-5',
    name: 'Temple Steps Handloom Katan Saree',
    category: 'ShareeGhor Archive',
    price: 21500,
    image: '/assets/images/Royel.jpeg',
    description: 'Classic Katan & temple border drapes.',
  },
  // Best Sellers / Worth The Hype
  {
    _id: 'hype-1',
    name: 'Royal Crimson Katan Banarasi',
    category: 'Best Sellers',
    price: 8950,
    oldPrice: 11200,
    image: '/assets/woven/banarasi.jpg',
    description: 'Handwoven in pure mulberry katan silk with antique gold zari floral jaal.',
  },
  {
    _id: 'hype-2',
    name: 'Temple Gold Kanchipuram Silk',
    category: 'Best Sellers',
    price: 12500,
    oldPrice: 14800,
    image: '/assets/woven/kanchipuram.jpg',
    description: 'Lustrous South Indian Kanchipuram weave featuring traditional korvai temple borders.',
  },
  {
    _id: 'hype-3',
    name: 'Dhakai Fine Muslin Jamdani',
    category: 'Best Sellers',
    price: 7400,
    oldPrice: 8900,
    image: '/assets/woven/jamdani.jpg',
    description: 'Featherlight authentic Dhakai Jamdani hand-loomed with delicate floral buttis.',
  },
  {
    _id: 'hype-4',
    name: 'Peacock Motif Paithani Silk',
    category: 'Best Sellers',
    price: 11200,
    oldPrice: 13500,
    image: '/assets/woven/paithani.jpg',
    description: 'Signature Maharashtrian Paithani artistry boasting vibrant twin-peacock pallu motifs.',
  },
  {
    _id: 'hype-5',
    name: 'Patola Double Ikat Heritage',
    category: 'Best Sellers',
    price: 9600,
    oldPrice: 11500,
    image: '/assets/woven/patola.jpg',
    description: 'Authentic double-ikat Patola weave featuring geometric heritage motifs.',
  },
  {
    _id: 'hype-6',
    name: 'Tussar Georgette Zari Drape',
    category: 'Best Sellers',
    price: 6800,
    oldPrice: 8200,
    image: '/assets/woven/tussar.jpg',
    description: 'Fluid pure Tussar georgette finished with delicate antique gold zari borders.',
  },
];

export default function Navbar({ user, cartCount = 0, onNavigate, onSearch }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState(STATIC_SITE_SAREES);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (res.ok) {
          const data = await res.json();
          const dbItems = Array.isArray(data) ? data : data.products || [];
          const dbNames = new Set(
            dbItems.map((item) => (item.name || '').trim().toLowerCase())
          );
          const uniqueStatic = STATIC_SITE_SAREES.filter(
            (s) => !dbNames.has(s.name.trim().toLowerCase())
          );
          setAllProducts([...dbItems, ...uniqueStatic]);
          return;
        }
      } catch {
        // ব্যাকএন্ড অফ থাকলে স্ট্যাটিক শাড়িগুলো দেখাবে
      }
      setAllProducts(STATIC_SITE_SAREES);
    };

    fetchAllProducts();
    window.addEventListener('shareeghor-category-updated', fetchAllProducts);
    return () =>
      window.removeEventListener('shareeghor-category-updated', fetchAllProducts);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleGoHome = () => {
    setDrawerOpen(false);
    const homeEl = document.getElementById('home');
    if (homeEl) {
      homeEl.scrollIntoView({ behavior: 'smooth' });
    } else if (onNavigate) {
      onNavigate('home');
    }
  };

  const handleOpenPage = (pageName) => {
    setDrawerOpen(false);
    if (onNavigate) {
      onNavigate(pageName);
    }
  };

  const handleOpenBridal = () => {
    setDrawerOpen(false);
    window.dispatchEvent(new Event('shareeghor-open-bridal'));
  };

  const handleOpenShowcaseCategory = (catId) => {
    setDrawerOpen(false);
    window.dispatchEvent(
      new CustomEvent('shareeghor-open-showcase-cat', { detail: catId })
    );
  };

  const triggerFullSearch = (queryText) => {
    const clean = queryText.trim();
    if (!clean) return;
    setSearchOpen(false);
    if (onSearch) {
      onSearch(clean);
    } else {
      window.dispatchEvent(
        new CustomEvent('shareeghor-search-sarees', { detail: clean })
      );
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    triggerFullSearch(searchQuery);
  };

  const trimmed = searchQuery.trim().toLowerCase();
  const liveMatches = trimmed
    ? allProducts
        .filter((p) => {
          const inStock = p.stock === undefined || Number(p.stock) > 0;
          const matchesNameOrCat =
            (p.name || '').toLowerCase().includes(trimmed) ||
            (p.category || '').toLowerCase().includes(trimmed);
          return inStock && matchesNameOrCat;
        })
        .slice(0, 6)
    : [];

  return (
    <>
      <header className="sg-navbar">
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
            alt="শাড়িঘর লোগো"
            className="sg-brand-logo-img"
          />
          <span className="sg-brand-text">
            Sharee<span>Ghor</span>
          </span>
        </a>

        <div className="sg-nav-right">
          <div ref={searchWrapRef} style={{ position: 'relative' }}>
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
                onClick={() => {
                  if (searchOpen && searchQuery.trim()) {
                    triggerFullSearch(searchQuery);
                  } else {
                    setSearchOpen((prev) => !prev);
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
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </form>

            {searchOpen && trimmed.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '52px',
                  right: 0,
                  width: '320px',
                  background: '#190607',
                  border: '1px solid rgba(230, 184, 76, 0.45)',
                  borderRadius: '12px',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.75)',
                  zIndex: 1500,
                  overflow: 'hidden',
                  color: '#fff',
                }}
              >
                {liveMatches.length === 0 ? (
                  <div
                    style={{
                      padding: '14px 16px',
                      fontSize: '0.86rem',
                      color: '#cbbab7',
                    }}
                  >
                    No sarees found for &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <>
                    {liveMatches.map((item) => (
                      <div
                        key={item._id}
                        onClick={() => triggerFullSearch(item.name)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 14px',
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                          cursor: 'pointer',
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: '40px',
                            height: '50px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              color: '#f4cb66',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#cbbab7' }}>
                            {item.category} • ৳{Number(item.price).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => triggerFullSearch(searchQuery)}
                      style={{
                        width: '100%',
                        background: '#e5b749',
                        color: '#180506',
                        border: 'none',
                        padding: '9px',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      View All Results for &ldquo;{searchQuery}&rdquo; →
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="sg-nav-circle-btn"
            aria-label="Account"
            onClick={() => {
              if (user) {
                onNavigate && onNavigate('account');
              } else {
                onNavigate &&
                  onNavigate('auth', 'Please sign in to view your account.');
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
                onNavigate &&
                  onNavigate('auth', 'Please sign in to view your cart.');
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
              <button type="button" onClick={() => handleOpenPage('blog')}>
                Blog
              </button>
              <button type="button" onClick={() => handleOpenPage('contact')}>
                Contact Us
              </button>
              <button type="button" onClick={() => handleOpenPage('about')}>
                About Us
              </button>
              <button type="button" onClick={handleOpenBridal}>
                Bridal Collection
              </button>
              <button
                type="button"
                onClick={() => handleOpenShowcaseCategory('new-in')}
              >
                New In
              </button>
              <button
                type="button"
                onClick={() => handleOpenShowcaseCategory('party-saree')}
              >
                Party Saree
              </button>
              <button
                type="button"
                onClick={() => handleOpenShowcaseCategory('silk')}
              >
                Silk
              </button>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}