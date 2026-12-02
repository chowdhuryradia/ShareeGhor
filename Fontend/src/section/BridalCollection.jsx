import React, { useState, useEffect } from 'react';
import './BridalCollection.css';

// আপনার SareeCurtain / ওয়েব ওপেনিংয়ে ব্যবহৃত শাড়ির ছবির পাথ
const OPENING_SAREE_IMG = '/assets/images/curtain.jpg';

const resolveImageUrl = (img) => {
  if (!img) return null;
  if (img.startsWith('http') || img.startsWith('/assets') || img.startsWith('data:')) {
    return img;
  }
  return `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img}`;
};

export default function BridalCollection({ onAddToCart }) {
  const [bridalItems, setBridalItems] = useState([]);
  const [showFullPage, setShowFullPage] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [bannerSrc, setBannerSrc] = useState('/assets/images/Bridal-Lehengas.jpg');
  const [shareeBgSrc, setShareeBgSrc] = useState(OPENING_SAREE_IMG);

  useEffect(() => {
    const loadBridalData = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (res.ok) {
          const data = await res.json();
          const allProducts = Array.isArray(data) ? data : data.products || [];

          const filteredBridal = allProducts.filter((item) => {
            const cat = (item.category || '').toLowerCase().trim();
            return cat.includes('bridal');
          });

          setBridalItems(filteredBridal);
          return;
        }
      } catch (err) {
        console.error('Error loading bridal products:', err);
      }

      const storedItems = JSON.parse(
        localStorage.getItem('shareeghor_bridal_products') || '[]'
      );
      setBridalItems(storedItems);
    };

    loadBridalData();

    const handleStorageSync = () => loadBridalData();
    window.addEventListener('storage', handleStorageSync);
    window.addEventListener('shareeghor-bridal-updated', handleStorageSync);
    window.addEventListener('shareeghor-category-updated', handleStorageSync);

    return () => {
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener('shareeghor-bridal-updated', handleStorageSync);
      window.removeEventListener('shareeghor-category-updated', handleStorageSync);
    };
  }, []);

  // Footer থেকে 'Bridal Edit' বা 'The Bridal Collection' ক্লিক করলে সরাসরি ফুল-পেজ ওপেন করা
  useEffect(() => {
    const handleOpenBridalFromFooter = () => {
      window.history.pushState({ page: 'bridal-collection' }, '');
      setShowFullPage(true);
      window.scrollTo(0, 0);
    };

    window.addEventListener('shareeghor-open-bridal', handleOpenBridalFromFooter);
    return () =>
      window.removeEventListener('shareeghor-open-bridal', handleOpenBridalFromFooter);
  }, []);

  useEffect(() => {
    const handlePop = () => {
      if (showFullPage) setShowFullPage(false);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [showFullPage]);

  const handleBannerFallback = () => {
    if (bannerSrc.endsWith('.jpg')) {
      setBannerSrc('/assets/images/Bridal-Lehengas.png');
    } else if (bannerSrc.endsWith('.png')) {
      setBannerSrc('/assets/images/Bridal-Lehengas.jpeg');
    }
  };

  const handleShareeFallback = () => {
    const candidates = [
      '/assets/images/curtain.jpg',
      '/assets/images/curtain.png',
      '/assets/images/saree-curtain.jpg',
      '/assets/images/saree.jpg',
      '/assets/images/hero.jpg',
      '/assets/images/home-bg.jpg',
      '/assets/woven/banarasi.jpg',
    ];
    const nextIdx = candidates.indexOf(shareeBgSrc) + 1;
    if (nextIdx > 0 && nextIdx < candidates.length) {
      setShareeBgSrc(candidates[nextIdx]);
    }
  };

  const openBridalPage = () => {
    window.history.pushState({ page: 'bridal-collection' }, '');
    setShowFullPage(true);
    window.scrollTo(0, 0);
  };

  const closeBridalPage = () => {
    setShowFullPage(false);
  };

  const handleAdd = async (e, item) => {
    e.stopPropagation();
    const itemPayload = {
      id: item._id || item.id,
      productId: item._id || item.id,
      name: item.name || item.title,
      price: Number(item.price),
      image: resolveImageUrl(item.image),
    };

    const savedUser = localStorage.getItem('shareeghor_user');
    if (!savedUser) {
      setShowFullPage(false);
      window.dispatchEvent(
        new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
      );
      if (onAddToCart) {
        await onAddToCart(itemPayload);
      }
      window.scrollTo(0, 0);
      return;
    }

    // Home.jsx-এর আসল কার্টে পাঠানো
    window.dispatchEvent(
      new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
    );

    if (onAddToCart) {
      await onAddToCart(itemPayload);
    }

    setToastMsg(`Added "${item.name || item.title}" to cart`);
    setTimeout(() => setToastMsg(''), 2400);
  };

  const getDiscountPercent = (price, oldPrice) => {
    if (!oldPrice || Number(oldPrice) <= Number(price)) return null;
    return Math.round(((Number(oldPrice) - Number(price)) / Number(oldPrice)) * 100);
  };

  // =========================================================================
  // ব্রাইডাল ছবিতে বা ফুটারের Bridal Edit-এ ক্লিক করলে খুলবে ফুল-স্ক্রিন পেজ
  // =========================================================================
  if (showFullPage) {
    return (
      <div className="sg-bridal-fullpage">
        {toastMsg && <div className="sg-bridal-toast">✔ {toastMsg}</div>}

        <div className="sg-bridal-fp-topbar">
          <button
            type="button"
            className="sg-bridal-back-btn"
            onClick={closeBridalPage}
          >
            ← Back to Home
          </button>
          <div className="sg-bridal-breadcrumb">
            <span>HOME</span> / <strong>BRIDAL COLLECTION</strong>
          </div>
        </div>

        <div className="sg-bridal-fp-header">
          <h1>The Bridal Collection</h1>
          <p>{bridalItems.length} Exclusive Bridal Sarees</p>
        </div>

        {bridalItems.length === 0 ? (
          <div className="sg-bridal-empty-box">
            <h3>No Bridal Sarees Uploaded Yet</h3>
            <p>
              Upload bridal sarees, prices, and photos from your Admin Panel —
              they will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="sg-bridal-fp-grid">
            {bridalItems.map((item, idx) => {
              const discount =
                item.discount || getDiscountPercent(item.price, item.oldPrice);
              const imgSrc = resolveImageUrl(item.image);

              return (
                <div key={item._id || item.id || idx} className="sg-bridal-fp-card">
                  <div className="sg-bridal-fp-img-wrap">
                    {discount && (
                      <span className="sg-bridal-discount-badge">-{discount}%</span>
                    )}
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.name || item.title} />
                    ) : (
                      <div className="sg-bridal-img-placeholder">Bridal Photo</div>
                    )}
                    <button
                      type="button"
                      className="sg-bridal-fp-add"
                      onClick={(e) => handleAdd(e, item)}
                    >
                      ADD TO CART
                    </button>
                  </div>

                  <div className="sg-bridal-fp-info">
                    <h4>{item.name || item.title}</h4>
                    <div className="sg-bridal-fp-prices">
                      <span className="sg-fp-now">
                        Tk. {Number(item.price).toLocaleString()}
                      </span>
                      {item.oldPrice && (
                        <span className="sg-fp-old">
                          Tk. {Number(item.oldPrice).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // স্কেচ অনুযায়ী লেআউট: Blur ব্যাকগ্রাউন্ড + Sharee ফ্রেম + সামনে Bridal Pic
  // =========================================================================
  return (
    <section className="sg-bridal-layered-section" id="bridal-collection">
      {/* উপরের ঢেউ খেলানো বর্ডার */}
      <div className="sg-bridal-wave sg-wave-top" aria-hidden="true">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
          <path d="M0,0 L1440,0 L1440,18 Q1380,48 1320,18 T1200,18 T1080,18 T960,18 T840,18 T720,18 T600,18 T480,18 T360,18 T240,18 T120,18 T0,18 Z" />
        </svg>
      </div>

      {/* ১. একদম পেছনে ফুল-উইডথ Blur ব্যাকগ্রাউন্ড */}
      <img
        src={shareeBgSrc}
        onError={handleShareeFallback}
        alt=""
        aria-hidden="true"
        className="sg-bridal-outer-blur"
      />
      <div className="sg-bridal-outer-tint" aria-hidden="true"></div>

      {/* ২. মাঝখানের ওভারল্যাপিং কম্পোজিশন (বামে/পেছনে Sharee ফ্রেম, সামনে Bridal pic) */}
      <div className="sg-bridal-collage-stage">
        {/* পেছনের বড় Sharee ফ্রেম */}
        <div className="sg-sharee-backdrop-card">
          <img
            src={shareeBgSrc}
            onError={handleShareeFallback}
            alt="Signature Sharee"
          />
          <div className="sg-sharee-card-shade"></div>
        </div>

        {/* সামনে ওভারল্যাপ করা Bridal Collection Pic (ক্লিকযোগ্য) */}
        <div
          className="sg-bridal-foreground-card"
          onClick={openBridalPage}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openBridalPage()}
        >
          <img
            src={bannerSrc}
            onError={handleBannerFallback}
            alt="The Bridal Collection"
          />
        </div>
      </div>

      {/* নিচে একপাশে (বাম কোণায়) Bridal Collection লেখা */}
      <div
        className="sg-bridal-bottom-left-text"
        onClick={openBridalPage}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && openBridalPage()}
      >
        <span className="sg-bridal-kicker">ROYAL WEDDING EDITION</span>
        <h2>The Bridal Collection</h2>
        <span className="sg-bridal-explore-link">View the collection →</span>
      </div>

      {/* নিচের ঢেউ খেলানো বর্ডার */}
      <div className="sg-bridal-wave sg-wave-bottom" aria-hidden="true">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
          <path d="M0,48 L1440,48 L1440,30 Q1380,0 1320,30 T1200,30 T1080,30 T960,30 T840,30 T720,30 T600,30 T480,30 T360,30 T240,30 T120,30 T0,30 Z" />
        </svg>
      </div>
    </section>
  );
}