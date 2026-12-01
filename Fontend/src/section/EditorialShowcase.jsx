import React, { useState, useEffect } from 'react';
import './EditorialShowcase.css';

const DEFAULT_EDITORIAL_SLIDES = [
  {
    id: 'ed-1',
    title: 'First Light',
    subtitle: 'MORNING HALDI & RITUALS',
    price: 16500,
    productName: 'First Light Mustard & Ivory Silk Saree',
    image: '/assets/images/haldi.jpg',
    fallbackImage: '/assets/images/Bridal-Lehengas.jpg',
  },
  {
    id: 'ed-2',
    title: 'Courtyard Air',
    subtitle: 'HERITAGE COURTYARD FESTIVE WEAVES',
    price: 19200,
    productName: 'Courtyard Air Maroon Zari Saree',
    image: '/assets/images/curtain.jpg',
    fallbackImage: '/assets/images/Royel.jpeg',
  },
  {
    id: 'ed-3',
    title: 'Golden Dusk',
    subtitle: 'TWILIGHT RECEPTION SILK EDITION',
    price: 22400,
    productName: 'Golden Dusk Rose Embroidered Saree',
    image: '/assets/images/pink.jpg',
    fallbackImage: '/assets/images/Bridal-Lehengas.jpg',
  },
  {
    id: 'ed-4',
    title: 'Wedding Circle',
    subtitle: 'GRAND BRIDAL HEIRLOOM COLLECTION',
    price: 26800,
    productName: 'Wedding Circle Royal Bridal Saree',
    image: '/assets/images/Bridal-Lehengas.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
  {
    id: 'ed-5',
    title: 'Temple Steps',
    subtitle: 'CLASSIC KATAN & TEMPLE BORDER DRAPES',
    price: 21500,
    productName: 'Temple Steps Handloom Katan Saree',
    image: '/assets/images/Royel.jpeg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
];

export default function EditorialShowcase() {
  const [slides, setSlides] = useState(DEFAULT_EDITORIAL_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const loadArchiveSarees = async () => {
      try {
        const res = await fetch(
          'http://localhost:5000/api/products?category=shareeghor-archive'
        );
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.products || [];
          if (items.length > 0) {
            const dbSlides = items.map((p) => ({
              id: p._id,
              productId: p._id,
              title: p.name,
              subtitle: (p.description || 'SHAREEGHOR ARCHIVE EDITION').toUpperCase(),
              price: Number(p.price),
              productName: p.name,
              image: p.image,
              fallbackImage: '/assets/images/curtain.jpg',
            }));
            setSlides([...dbSlides, ...DEFAULT_EDITORIAL_SLIDES]);
            setActiveIndex(0);
          } else {
            setSlides(DEFAULT_EDITORIAL_SLIDES);
          }
        }
      } catch {
        setSlides(DEFAULT_EDITORIAL_SLIDES);
      }
    };

    loadArchiveSarees();
    window.addEventListener('focus', loadArchiveSarees);
    window.addEventListener('shareeghor-category-updated', loadArchiveSarees);
    return () => {
      window.removeEventListener('focus', loadArchiveSarees);
      window.removeEventListener('shareeghor-category-updated', loadArchiveSarees);
    };
  }, []);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const currentSlide = slides[safeIndex] || DEFAULT_EDITORIAL_SLIDES[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const handleAddToCart = () => {
    const productPayload = {
      id: currentSlide.productId || currentSlide.id,
      productId: currentSlide.productId || currentSlide.id,
      name: currentSlide.productName,
      price: currentSlide.price,
      image: currentSlide.image,
    };

    window.dispatchEvent(
      new CustomEvent('shareeghor-add-to-cart', { detail: productPayload })
    );

    const savedUser = localStorage.getItem('shareeghor_user');
    if (savedUser) {
      setToastMsg(`✔ Added "${currentSlide.productName}" to cart`);
      setTimeout(() => setToastMsg(''), 2600);
    }
  };

  return (
    <section className="sg-editorial-section">
      {toastMsg && <div className="sg-ed-toast">{toastMsg}</div>}

      {/* ফুল-স্ক্রিন ডার্ক-সিনেমাটিক ব্যাকগ্রাউন্ড ইমেজ */}
      <div key={currentSlide.id} className="sg-ed-bg-layer">
        <img
          src={currentSlide.image}
          onError={(e) => {
            e.currentTarget.src = currentSlide.fallbackImage;
          }}
          alt={currentSlide.title}
        />
        <div className="sg-ed-dark-vignette" />
      </div>

      {/* ওপরের কাউন্টার */}
      <div className="sg-ed-top-counter">
        {String(safeIndex + 1).padStart(2, '0')} /{' '}
        {String(slides.length).padStart(2, '0')}
      </div>

      {/* মাঝের ক্যাম্পেইন টাইটেল, ফিল্মস্ট্রিপ থাম্বনেইল এবং + ADD TO CART */}
      <div className="sg-ed-content-stage">
        <div className="sg-ed-title-block" key={`title-${currentSlide.id}`}>
          <h2 className="sg-ed-main-title">{currentSlide.title}</h2>
          <p className="sg-ed-sub-caption">{currentSlide.subtitle}</p>
        </div>

        <div className="sg-ed-strip-wrapper">
          {/* ফিল্মস্ট্রিপ থাম্বনেইল রো */}
          <div className="sg-ed-filmstrip">
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  className={`sg-ed-thumb-card ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={slide.title}
                >
                  <img
                    src={slide.image}
                    onError={(e) => {
                      e.currentTarget.src = slide.fallbackImage;
                    }}
                    alt={slide.title}
                  />
                </button>
              );
            })}
          </div>

          {/* ডানপাশের + ADD TO CART বাটন */}
          <button
            type="button"
            className="sg-ed-add-btn"
            onClick={handleAddToCart}
          >
            <span>+ ADD TO CART</span>
          </button>
        </div>
      </div>

      {/* নিচের বার: বামপাশে সংক্ষিপ্ত কোড ও নেভিগেশন তীর চিহ্ন */}
      <div className="sg-ed-bottom-bar">
        <div className="sg-ed-nav-controls">
          <span className="sg-ed-code">
            SG—{String(safeIndex + 1).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="sg-ed-arrow-btn"
            onClick={handlePrev}
            aria-label="Previous"
          >
            ←
          </button>
          <button
            type="button"
            className="sg-ed-arrow-btn"
            onClick={handleNext}
            aria-label="Next"
          >
            →
          </button>
        </div>

        <span className="sg-ed-footer-note">
          SHAREEGHOR ARCHIVE • ৳{currentSlide.price.toLocaleString()}
        </span>
      </div>
    </section>
  );
}