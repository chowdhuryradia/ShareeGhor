import React, { useState, useEffect } from 'react';
import './ChangeLookSection.css';

const DEFAULT_LOOKBOOK_ITEMS = [
  {
    id: 'cl-1',
    title: 'IVORY ORGANZA BLOOM',
    price: 18400,
    rating: '4.9',
    reviews: 128,
    watermark: 'Organza',
    description:
      'Hand-embellished pure tissue organza drape finished with delicate zari resham florals, scalloped pearl edging, and an heirloom sheer pallu.',
    fabric: 'Pure Tissue Organza',
    blouse: 'Unstitched (0.8m)',
    delivery: '3–5 Business Days',
    image: '/assets/images/ivory.jpg',
    fallbackImage: '/assets/images/Bridal-Lehengas.jpg',
    shades: [
      { name: 'Ivory Gold', hex: '#e8d7c3' },
      { name: 'Blush Rose', hex: '#d89b9e' },
      { name: 'Crimson Wine', hex: '#7a1626' },
    ],
  },
  {
    id: 'cl-2',
    title: 'ROSE NET EMBROIDERED',
    price: 21800,
    rating: '5.0',
    reviews: 94,
    watermark: 'Net',
    description:
      'Featherlight blush-rose tulle net saree intricately hand-worked with antique sequin vines, cut-dana borders, and matching raw silk blouse piece.',
    fabric: 'Soft Tulle Net & Silk',
    blouse: 'Unstitched (0.8m)',
    delivery: '3–5 Business Days',
    image: '/assets/images/pink.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
    shades: [
      { name: 'Pastel Rose', hex: '#e4a7b2' },
      { name: 'Champagne', hex: '#e5d4b7' },
      { name: 'Ruby Red', hex: '#8b1224' },
    ],
  },
  {
    id: 'cl-3',
    title: 'ROYAL CRIMSON KATAN SILK',
    price: 24500,
    rating: '4.9',
    reviews: 156,
    watermark: 'Silk',
    description:
      'Authentic handloom Katan silk woven with pure gold-toned zari motifs and a grand bridal temple border crafted for timeless celebrations.',
    fabric: 'Pure Handloom Katan',
    blouse: 'Unstitched (0.8m)',
    delivery: '3–5 Business Days',
    image: '/assets/images/curtain.jpg',
    fallbackImage: '/assets/images/Royel.jpeg',
    shades: [
      { name: 'Bridal Crimson', hex: '#7c0f1e' },
      { name: 'Ivory Cream', hex: '#eae0d2' },
      { name: 'Dusty Pink', hex: '#cf8e95' },
    ],
  },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export default function ChangeLookSection() {
  const [lookbookItems, setLookbookItems] = useState(DEFAULT_LOOKBOOK_ITEMS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedShade, setSelectedShade] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const loadNewDropSarees = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products?category=new-drop-2026');
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.products || [];
          if (items.length > 0) {
            const mappedDbItems = items.map((p) => ({
              id: p._id,
              productId: p._id,
              title: p.name.toUpperCase(),
              price: Number(p.price),
              rating: '5.0',
              reviews: 42,
              watermark: 'New 2026',
              description:
                p.description ||
                `Exclusive New Drop 2026 ${p.name} crafted with luxury handloom detailing and a matching unstitched blouse piece.`,
              fabric: 'Handloom Silk & Zari',
              blouse: 'Unstitched (0.8m)',
              delivery: '3–5 Business Days',
              image: p.image,
              fallbackImage: '/assets/images/curtain.jpg',
              shades: [
                { name: 'Signature Gold', hex: '#d4a02d' },
                { name: 'Royal Maroon', hex: '#7c0f1e' },
                { name: 'Ivory Silk', hex: '#e8d7c3' },
              ],
            }));
            setLookbookItems([...mappedDbItems, ...DEFAULT_LOOKBOOK_ITEMS]);
            setActiveIndex(0);
          } else {
            setLookbookItems(DEFAULT_LOOKBOOK_ITEMS);
          }
        }
      } catch {
        setLookbookItems(DEFAULT_LOOKBOOK_ITEMS);
      }
    };

    loadNewDropSarees();
    window.addEventListener('focus', loadNewDropSarees);
    window.addEventListener('shareeghor-category-updated', loadNewDropSarees);
    return () => {
      window.removeEventListener('focus', loadNewDropSarees);
      window.removeEventListener('shareeghor-category-updated', loadNewDropSarees);
    };
  }, []);

  const safeIndex = activeIndex < lookbookItems.length ? activeIndex : 0;
  const currentLook = lookbookItems[safeIndex] || DEFAULT_LOOKBOOK_ITEMS[0];

  const handleSelectLook = (idx) => {
    if (idx === safeIndex) return;
    setSlideDir(idx > safeIndex ? 'next' : 'prev');
    setActiveIndex(idx);
    setSelectedShade(0);
  };

  const handlePrev = () => {
    setSlideDir('prev');
    setActiveIndex((prev) =>
      prev === 0 ? lookbookItems.length - 1 : prev - 1
    );
    setSelectedShade(0);
  };

  const handleNext = () => {
    setSlideDir('next');
    setActiveIndex((prev) =>
      prev === lookbookItems.length - 1 ? 0 : prev + 1
    );
    setSelectedShade(0);
  };

  const handleAddBag = () => {
    const shadeName =
      currentLook.shades[selectedShade]?.name || currentLook.shades[0].name;

    const productPayload = {
      id: currentLook.productId || `${currentLook.id}-${selectedSize}-${shadeName}`,
      productId: currentLook.productId || currentLook.id,
      name: `${currentLook.title} (${shadeName}, Size: ${selectedSize})`,
      price: currentLook.price,
      image: currentLook.image,
    };

    window.dispatchEvent(
      new CustomEvent('shareeghor-add-to-cart', { detail: productPayload })
    );

    const savedUser = localStorage.getItem('shareeghor_user');
    if (savedUser) {
      setToastMsg(`✔ Added "${currentLook.title}" (${selectedSize}) to cart`);
      setTimeout(() => setToastMsg(''), 2600);
    }
  };

  return (
    <section className="sg-changelook-section">
      {toastMsg && <div className="sg-cl-toast">{toastMsg}</div>}

      <div className="sg-changelook-container">
        <div className="sg-cl-left">
          <span className="sg-cl-script-label">Change look</span>

          <div className="sg-cl-thumbs">
            {lookbookItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`sg-cl-thumb-btn ${
                  idx === safeIndex ? 'active' : ''
                }`}
                onClick={() => handleSelectLook(idx)}
                aria-label={`Select ${item.title}`}
              >
                <img
                  src={item.image}
                  onError={(e) => {
                    e.currentTarget.src = item.fallbackImage;
                  }}
                  alt={item.title}
                />
              </button>
            ))}
          </div>

          <span className="sg-cl-drop-tag">New Drop 2026</span>
        </div>

        <div className="sg-cl-center">
          <div className="sg-cl-arch-ring">
            <span className="sg-cl-watermark">{currentLook.watermark}</span>
          </div>

          <button
            type="button"
            className="sg-cl-nav-arrow left"
            onClick={handlePrev}
            aria-label="Previous look"
          >
            ‹
          </button>

          <div
            key={currentLook.id}
            className={`sg-cl-model-stage ${
              slideDir === 'next' ? 'slide-next' : 'slide-prev'
            }`}
          >
            <img
              src={currentLook.image}
              onError={(e) => {
                e.currentTarget.src = currentLook.fallbackImage;
              }}
              alt={currentLook.title}
            />
          </div>

          <button
            type="button"
            className="sg-cl-nav-arrow right"
            onClick={handleNext}
            aria-label="Next look"
          >
            ›
          </button>

          <div className="sg-cl-bottom-bar">
            <span className="sg-cl-counter">
              <strong>{String(safeIndex + 1).padStart(2, '0')}</strong> /{' '}
              {String(lookbookItems.length).padStart(2, '0')}
            </span>
            <div className="sg-cl-progress-track">
              <div
                className="sg-cl-progress-fill"
                style={{
                  width: `${((safeIndex + 1) / lookbookItems.length) * 100}%`,
                }}
              />
            </div>
            <div className="sg-cl-mini-dots">
              {lookbookItems.map((dot, i) => (
                <span
                  key={dot.id}
                  onClick={() => handleSelectLook(i)}
                  className={i === safeIndex ? 'active' : ''}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="sg-cl-right" key={`info-${currentLook.id}`}>
          <div className="sg-cl-rating">
            <span className="stars">★★★★★</span>
            <span className="count">
              {currentLook.rating} ({currentLook.reviews} Reviews)
            </span>
          </div>

          <h2 className="sg-cl-title">{currentLook.title}</h2>

          <div className="sg-cl-price">
            ৳{currentLook.price.toLocaleString()}
          </div>

          <p className="sg-cl-desc">{currentLook.description}</p>

          <div className="sg-cl-specs">
            <div>
              <small>FABRIC</small>
              <strong>{currentLook.fabric}</strong>
            </div>
            <div>
              <small>BLOUSE</small>
              <strong>{currentLook.blouse}</strong>
            </div>
            <div>
              <small>DISPATCH</small>
              <strong>{currentLook.delivery}</strong>
            </div>
          </div>

          <div className="sg-cl-option-block">
            <span className="sg-cl-opt-label">SELECT BLOUSE SIZE</span>
            <div className="sg-cl-size-row">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`sg-cl-size-btn ${
                    selectedSize === sz ? 'active' : ''
                  }`}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="sg-cl-option-block">
            <span className="sg-cl-opt-label">
              SELECT SAREE SHADE:{' '}
              <strong>{currentLook.shades[selectedShade]?.name}</strong>
            </span>
            <div className="sg-cl-swatch-row">
              {currentLook.shades.map((shade, idx) => (
                <button
                  key={shade.name}
                  type="button"
                  className={`sg-cl-swatch ${
                    selectedShade === idx ? 'active' : ''
                  }`}
                  style={{ backgroundColor: shade.hex }}
                  onClick={() => setSelectedShade(idx)}
                  title={shade.name}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="sg-cl-curved-cta"
        onClick={handleAddBag}
      >
        <span>ADD TO CART</span>
        <span className="sg-cl-cta-circle">→</span>
      </button>
    </section>
  );
}