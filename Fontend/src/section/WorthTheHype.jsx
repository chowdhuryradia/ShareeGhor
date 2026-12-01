import React, { useState, useEffect } from 'react';
import './WorthTheHype.css';

const DEFAULT_HYPE_PRODUCTS = [
  {
    id: 'hype-1',
    title: 'Royal Crimson Katan Banarasi',
    price: 8950,
    oldPrice: 11200,
    rating: 4.9,
    reviewsCount: 148,
    fabric: 'Pure Silk',
    finish: 'Zari Woven',
    colorName: 'Crimson Maroon',
    colors: ['#6b0f1a', '#b8860b', '#1b4332'],
    blouseOption: 'With Unstitched Blouse (0.8m)',
    image: '/assets/woven/banarasi.jpg',
    hoverImage: '/assets/woven/kanchipuram.jpg',
    gallery: [
      '/assets/woven/banarasi.jpg',
      '/assets/woven/kanchipuram.jpg',
      '/assets/woven/paithani.jpg',
    ],
    about:
      'Handwoven in pure mulberry katan silk with intricate antique gold zari floral jaal. Lightweight drape crafted for weddings and grand festive evenings.',
    details:
      'Length: 6.3 meters (including 0.8m blouse piece) • Pure Silk Mark Certified • Dry Clean Only.',
  },
  {
    id: 'hype-2',
    title: 'Temple Gold Kanchipuram Silk',
    price: 12500,
    oldPrice: 14800,
    rating: 4.8,
    reviewsCount: 96,
    fabric: 'Kanchipuram Silk',
    finish: 'Temple Border',
    colorName: 'Antique Gold & Plum',
    colors: ['#581845', '#d4af37', '#800020'],
    blouseOption: 'With Contrast Zari Blouse',
    image: '/assets/woven/kanchipuram.jpg',
    hoverImage: '/assets/woven/banarasi.jpg',
    gallery: [
      '/assets/woven/kanchipuram.jpg',
      '/assets/woven/banarasi.jpg',
      '/assets/woven/jamdani.jpg',
    ],
    about:
      'Lustrous South Indian Kanchipuram weave featuring traditional korvai temple borders and rich pallu motifs.',
    details:
      'Length: 6.25 meters • Pure Mulberry Silk & Tested Zari • Dry Clean Recommended.',
  },
  {
    id: 'hype-3',
    title: 'Dhakai Fine Muslin Jamdani',
    price: 7400,
    oldPrice: 8900,
    rating: 5.0,
    reviewsCount: 214,
    fabric: 'Muslin Jamdani',
    finish: 'Handloom Matte',
    colorName: 'Ivory & Rose Gold',
    colors: ['#f3e5ab', '#c08081', '#2b070b'],
    blouseOption: 'Running Blouse Piece',
    image: '/assets/woven/jamdani.jpg',
    hoverImage: '/assets/woven/patola.jpg',
    gallery: [
      '/assets/woven/jamdani.jpg',
      '/assets/woven/patola.jpg',
      '/assets/woven/tussar.jpg',
    ],
    about:
      'Featherlight authentic Dhakai Jamdani hand-loomed over weeks with delicate floral buttis across a breathable muslin base.',
    details:
      'Length: 6.0 meters • 100% Handloom Cotton-Silk Muslin • Gentle Dry Clean.',
  },
  {
    id: 'hype-4',
    title: 'Peacock Motif Paithani Silk',
    price: 11200,
    oldPrice: 13500,
    rating: 4.9,
    reviewsCount: 83,
    fabric: 'Paithani Silk',
    finish: 'Lustrous Gloss',
    colorName: 'Royal Magenta',
    colors: ['#8b1e3f', '#2d6a4f', '#e09f3e'],
    blouseOption: 'With Brocade Blouse',
    image: '/assets/woven/paithani.jpg',
    hoverImage: '/assets/woven/banarasi.jpg',
    gallery: [
      '/assets/woven/paithani.jpg',
      '/assets/woven/banarasi.jpg',
      '/assets/woven/kanchipuram.jpg',
    ],
    about:
      'Signature Maharashtrian Paithani artistry boasting vibrant twin-peacock pallu motifs and kaleidoscope silk sheen.',
    details:
      'Length: 6.3 meters • Handcrafted Pure Silk • Store wrapped in muslin cloth.',
  },
  {
    id: 'hype-5',
    title: 'Patola Double Ikat Heritage',
    price: 9600,
    oldPrice: 11500,
    rating: 4.7,
    reviewsCount: 64,
    fabric: 'Patola Silk',
    finish: 'Double Ikat',
    colorName: 'Royal Emerald & Gold',
    colors: ['#1b4332', '#b8860b', '#6b0f1a'],
    blouseOption: 'With Ikat Blouse',
    image: '/assets/woven/patola.jpg',
    hoverImage: '/assets/woven/tussar.jpg',
    gallery: [
      '/assets/woven/patola.jpg',
      '/assets/woven/tussar.jpg',
      '/assets/woven/jamdani.jpg',
    ],
    about:
      'Authentic double-ikat Patola weave featuring geometric heritage motifs and vibrant natural silk lustre.',
    details: 'Length: 6.2 meters • Handcrafted Pure Silk • Dry Clean Only.',
  },
  {
    id: 'hype-6',
    title: 'Tussar Georgette Zari Drape',
    price: 6800,
    oldPrice: 8200,
    rating: 4.8,
    reviewsCount: 112,
    fabric: 'Tussar Georgette',
    finish: 'Fluid Drape',
    colorName: 'Antique Bronze',
    colors: ['#4a0e17', '#1d3557', '#b5838d'],
    blouseOption: 'With Zari Border Blouse',
    image: '/assets/woven/tussar.jpg',
    hoverImage: '/assets/woven/paithani.jpg',
    gallery: [
      '/assets/woven/tussar.jpg',
      '/assets/woven/paithani.jpg',
      '/assets/woven/banarasi.jpg',
    ],
    about:
      'Fluid pure Tussar georgette finished with delicate antique gold zari borders for effortless grace.',
    details: 'Length: 6.3 meters • Lightweight fluid fall • Dry Clean Only.',
  },
];

export default function WorthTheHype({ onAddToCart }) {
  const [hypeProducts, setHypeProducts] = useState(DEFAULT_HYPE_PRODUCTS);
  const [viewMode, setViewMode] = useState('section'); // 'section' | 'bestsellers' | 'details'
  const [startIndex, setStartIndex] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeGalleryImg, setActiveGalleryImg] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState('about');
  const [toastMsg, setToastMsg] = useState('');

  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedFinishes, setSelectedFinishes] = useState([]);
  const [sortBy, setSortBy] = useState('recommended');

  useEffect(() => {
    const loadBestSellers = async () => {
      try {
        const res = await fetch(
          'http://localhost:5000/api/products?category=best-sellers'
        );
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.products || [];
          if (items.length > 0) {
            const dbHype = items.map((p) => ({
              id: p._id,
              productId: p._id,
              title: p.name,
              price: Number(p.price),
              oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
              rating: 5.0,
              reviewsCount: 54,
              fabric: 'Pure Silk',
              finish: 'Zari Woven',
              colorName: p.color || 'Signature Edition',
              colors: ['#6b0f1a', '#d4af37', '#1b4332'],
              blouseOption: 'With Unstitched Blouse (0.8m)',
              image: p.image,
              hoverImage: p.image,
              gallery: [p.image],
              about:
                p.description ||
                `Handcrafted ${p.name} from ShareeGhor Best Sellers collection, woven with intricate traditional detailing.`,
              details:
                'Length: 6.3 meters (including 0.8m blouse piece) • Authentic Handloom • Dry Clean Only.',
            }));
            setHypeProducts([...dbHype, ...DEFAULT_HYPE_PRODUCTS]);
            setStartIndex(0);
          } else {
            setHypeProducts(DEFAULT_HYPE_PRODUCTS);
          }
        }
      } catch {
        setHypeProducts(DEFAULT_HYPE_PRODUCTS);
      }
    };

    loadBestSellers();
    window.addEventListener('focus', loadBestSellers);
    window.addEventListener('shareeghor-category-updated', loadBestSellers);
    return () => {
      window.removeEventListener('focus', loadBestSellers);
      window.removeEventListener('shareeghor-category-updated', loadBestSellers);
    };
  }, []);

  useEffect(() => {
    const handlePop = () => {
      if (viewMode !== 'section') {
        setViewMode('section');
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [viewMode]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2400);
  };

  const handleQuickAdd = async (e, product, count = 1) => {
    e.stopPropagation();
    const prodId = product.productId || product.id;
    const itemPayload = {
      id: prodId,
      productId: prodId,
      name: product.title,
      price: product.price,
      image: product.image,
    };

    for (let i = 0; i < count; i++) {
      window.dispatchEvent(
        new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
      );
      if (onAddToCart) {
        await onAddToCart(itemPayload);
      }
    }

    const savedUser = localStorage.getItem('shareeghor_user');
    if (savedUser) {
      triggerToast(`Added "${product.title}" to cart`);
    }
  };

  const openBestSellersPage = () => {
    window.history.pushState({ hypePage: 'bestsellers' }, '');
    setViewMode('bestsellers');
  };

  const openProductDetails = (product) => {
    setSelectedProduct(product);
    setActiveGalleryImg(product.gallery[0]);
    setSelectedColor(0);
    setQty(1);
    setOpenAccordion('about');
    window.history.pushState({ hypePage: 'details' }, '');
    setViewMode('details');
  };

  const closeOverlayPage = () => {
    setViewMode('section');
  };

  const handleSlideNext = () => {
    setStartIndex((prev) => (prev + 1) % hypeProducts.length);
  };

  const handleSlidePrev = () => {
    setStartIndex((prev) => (prev - 1 + hypeProducts.length) % hypeProducts.length);
  };

  const visibleCards = Array.from(
    { length: Math.min(4, hypeProducts.length) },
    (_, i) => hypeProducts[(startIndex + i) % hypeProducts.length]
  );

  const toggleFilter = (value, list, setList) => {
    if (list.includes(value)) setList(list.filter((item) => item !== value));
    else setList([...list, value]);
  };

  const filteredBestSellers = hypeProducts
    .filter((item) => {
      const fabricMatch =
        selectedFabrics.length === 0 || selectedFabrics.includes(item.fabric);
      const finishMatch =
        selectedFinishes.length === 0 || selectedFinishes.includes(item.finish);
      return fabricMatch && finishMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });

  // =========================================================
  // ১. আলাদা PRODUCT DETAILS ফুল-স্ক্রিন পেজ
  // =========================================================
  if (viewMode === 'details' && selectedProduct) {
    return (
      <div className="sg-hype-fullscreen-overlay">
        {toastMsg && <div className="sg-hype-toast">✔ {toastMsg}</div>}

        <div className="sg-hype-sub-nav">
          <button type="button" onClick={closeOverlayPage}>
            ← Back to Home
          </button>
          <span>/</span>
          <button type="button" onClick={() => setViewMode('bestsellers')}>
            Best Sellers
          </button>
          <span>/</span>
          <strong>{selectedProduct.title}</strong>
        </div>

        <div className="sg-pdp-container">
          <div className="sg-pdp-thumbs">
            {selectedProduct.gallery.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                className={`sg-pdp-thumb-btn ${
                  activeGalleryImg === imgUrl ? 'active' : ''
                }`}
                onClick={() => setActiveGalleryImg(imgUrl)}
              >
                <img src={imgUrl} alt="" />
              </button>
            ))}
          </div>

          <div className="sg-pdp-main-img">
            <img src={activeGalleryImg} alt={selectedProduct.title} />
          </div>

          <div className="sg-pdp-info">
            <span className="sg-pdp-brand">SHAREEGHOR SIGNATURE</span>
            <h1>{selectedProduct.title}</h1>

            <div className="sg-pdp-rating">
              ★★★★★ <span>({selectedProduct.reviewsCount} Verified Reviews)</span>
            </div>

            <div className="sg-pdp-price-row">
              <span className="sg-pdp-price">
                ৳{selectedProduct.price.toLocaleString()}
              </span>
              {selectedProduct.oldPrice && (
                <span className="sg-pdp-old-price">
                  ৳{selectedProduct.oldPrice.toLocaleString()}
                </span>
              )}
            </div>

            <div className="sg-pdp-option-block">
              <p>
                Shade: <strong>{selectedProduct.colorName}</strong>
              </p>
              <div className="sg-pdp-swatches">
                {selectedProduct.colors.map((hex, i) => (
                  <button
                    key={hex}
                    type="button"
                    className={`sg-swatch-circle ${
                      selectedColor === i ? 'selected' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                    onClick={() => setSelectedColor(i)}
                  />
                ))}
              </div>
            </div>

            <div className="sg-pdp-option-block">
              <p>Blouse Piece:</p>
              <span className="sg-pdp-size-pill">
                {selectedProduct.blouseOption}
              </span>
            </div>

            <div className="sg-pdp-cart-row">
              <div className="sg-pdp-qty">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty(qty + 1)}>
                  +
                </button>
              </div>

              <button
                type="button"
                className="sg-pdp-add-btn"
                onClick={(e) => handleQuickAdd(e, selectedProduct, qty)}
              >
                Add to Cart
              </button>
            </div>

            <div className="sg-pdp-accordions">
              <div className="sg-acc-item">
                <button
                  type="button"
                  className="sg-acc-header"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'about' ? '' : 'about')
                  }
                >
                  <span>About This Weave</span>
                  <span>{openAccordion === 'about' ? '−' : '+'}</span>
                </button>
                {openAccordion === 'about' && (
                  <p className="sg-acc-body">{selectedProduct.about}</p>
                )}
              </div>

              <div className="sg-acc-item">
                <button
                  type="button"
                  className="sg-acc-header"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === 'details' ? '' : 'details'
                    )
                  }
                >
                  <span>Specifications &amp; Care</span>
                  <span>{openAccordion === 'details' ? '−' : '+'}</span>
                </button>
                {openAccordion === 'details' && (
                  <p className="sg-acc-body">{selectedProduct.details}</p>
                )}
              </div>

              <div className="sg-acc-item">
                <button
                  type="button"
                  className="sg-acc-header"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === 'shipping' ? '' : 'shipping'
                    )
                  }
                >
                  <span>Shipping &amp; Authenticity</span>
                  <span>{openAccordion === 'shipping' ? '−' : '+'}</span>
                </button>
                {openAccordion === 'shipping' && (
                  <p className="sg-acc-body">
                    Complimentary insured delivery across Bangladesh within 2–4
                    business days. Includes Silk Mark authenticity guarantee.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="sg-pdp-reviews-section">
          <h2>Customer Reviews</h2>
          <div className="sg-pdp-review-summary">
            <span className="sg-big-score">{selectedProduct.rating}</span>
            <div>
              <div className="sg-stars-gold">★★★★★</div>
              <p>Based on {selectedProduct.reviewsCount} customer ratings</p>
            </div>
          </div>

          <div className="sg-review-card">
            <div className="sg-review-top">
              <strong>Nusrat Jahan</strong>
              <span>Verified Buyer • 2026-11-10</span>
            </div>
            <div className="sg-stars-gold">★★★★★</div>
            <p>
              The zari craftsmanship and drape of this saree exceeded my
              expectations. Looks even richer in person under evening lights!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // ২. আলাদা BEST SELLERS ফুল-স্ক্রিন পেজ
  // =========================================================
  if (viewMode === 'bestsellers') {
    const allFabrics = [
      'Pure Silk',
      'Kanchipuram Silk',
      'Muslin Jamdani',
      'Paithani Silk',
      'Patola Silk',
      'Tussar Georgette',
    ];
    const allFinishes = [
      'Zari Woven',
      'Temple Border',
      'Handloom Matte',
      'Lustrous Gloss',
      'Double Ikat',
      'Fluid Drape',
    ];

    return (
      <div className="sg-hype-fullscreen-overlay">
        {toastMsg && <div className="sg-hype-toast">✔ {toastMsg}</div>}

        <div className="sg-hype-sub-nav">
          <button type="button" onClick={closeOverlayPage}>
            ← Back to Home
          </button>
          <span>/</span>
          <strong>Best Sellers ({filteredBestSellers.length} Items)</strong>
        </div>

        <div className="sg-bs-header">
          <h1>Best Sellers</h1>
          <div className="sg-bs-sort">
            <label>Sort By:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="rating">Top Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="sg-bs-layout">
          <aside className="sg-bs-sidebar">
            <div className="sg-bs-filter-head">
              <h3>Filter</h3>
              {(selectedFabrics.length > 0 ||
                selectedFinishes.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFabrics([]);
                    setSelectedFinishes([]);
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="sg-bs-filter-group">
              <h4>Weave &amp; Fabric</h4>
              {allFabrics.map((fab) => (
                <label key={fab} className="sg-bs-check">
                  <input
                    type="checkbox"
                    checked={selectedFabrics.includes(fab)}
                    onChange={() =>
                      toggleFilter(fab, selectedFabrics, setSelectedFabrics)
                    }
                  />
                  <span>{fab}</span>
                </label>
              ))}
            </div>

            <div className="sg-bs-filter-group">
              <h4>Finish</h4>
              {allFinishes.map((fin) => (
                <label key={fin} className="sg-bs-check">
                  <input
                    type="checkbox"
                    checked={selectedFinishes.includes(fin)}
                    onChange={() =>
                      toggleFilter(fin, selectedFinishes, setSelectedFinishes)
                    }
                  />
                  <span>{fin}</span>
                </label>
              ))}
            </div>
          </aside>

          <main className="sg-bs-grid">
            {filteredBestSellers.map((item) => (
              <div
                key={item.id}
                className="sg-bs-card"
                onClick={() => openProductDetails(item)}
              >
                <div className="sg-bs-img-wrap">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="sg-img-primary"
                  />
                  <img
                    src={item.hoverImage}
                    alt={item.title}
                    className="sg-img-hover"
                  />
                  <button
                    type="button"
                    className="sg-bs-hover-add"
                    onClick={(e) => handleQuickAdd(e, item)}
                  >
                    Add to Cart
                  </button>
                </div>

                <div className="sg-bs-card-body">
                  <h3>{item.title}</h3>
                  <div className="sg-bs-stars">
                    ★★★★★ <span>({item.reviewsCount})</span>
                  </div>
                  <div className="sg-bs-prices">
                    <strong>৳{item.price.toLocaleString()}</strong>
                    {item.oldPrice && (
                      <span>৳{item.oldPrice.toLocaleString()}</span>
                    )}
                  </div>
                  <div className="sg-bs-dots">
                    {item.colors.map((c) => (
                      <span key={c} style={{ backgroundColor: c }}></span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </main>
        </div>
      </div>
    );
  }

  // =========================================================
  // ৩. হোমপেজ "Worth the Hype" সেকশন
  // =========================================================
  return (
    <section className="sg-hype-section" id="worth-the-hype">
      {toastMsg && <div className="sg-hype-toast">✔ {toastMsg}</div>}

      <div className="sg-hype-container">
        <div
          className="sg-hype-feature-banner"
          onClick={openBestSellersPage}
        >
          <img
            src="/assets/woven/banarasi.jpg"
            alt="Best Sellers Collection"
          />
          <div className="sg-hype-banner-overlay"></div>
          <div className="sg-hype-banner-caption">
            <h3>Best Sellers</h3>
            <button type="button" className="sg-hype-shop-now">
              Shop Now
            </button>
          </div>
        </div>

        <div className="sg-hype-right">
          <div className="sg-hype-header">
            <h2>Worth the Hype</h2>
          </div>

          <div className="sg-hype-carousel-wrap">
            <button
              type="button"
              className="sg-hype-arrow sg-arrow-left"
              onClick={handleSlidePrev}
              aria-label="Previous"
            >
              ‹
            </button>

            <div className="sg-hype-cards-row">
              {visibleCards.map((item) => (
                <div
                  key={item.id}
                  className="sg-hype-card"
                  onClick={() => openProductDetails(item)}
                >
                  <div className="sg-hype-card-img">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="sg-img-primary"
                    />
                    <img
                      src={item.hoverImage}
                      alt={item.title}
                      className="sg-img-hover"
                    />
                  </div>

                  <div className="sg-hype-card-info">
                    <h4>{item.title}</h4>
                    <div className="sg-hype-stars">
                      ★★★★★ <span>({item.reviewsCount})</span>
                    </div>
                    <div className="sg-hype-price-box">
                      <span className="sg-hype-now">
                        ৳{item.price.toLocaleString()}
                      </span>
                      {item.oldPrice && (
                        <span className="sg-hype-old">
                          ৳{item.oldPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="sg-hype-dots">
                      {item.colors.map((hex) => (
                        <span key={hex} style={{ backgroundColor: hex }}></span>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="sg-hype-add-btn"
                      onClick={(e) => handleQuickAdd(e, item)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="sg-hype-arrow sg-arrow-right"
              onClick={handleSlideNext}
              aria-label="Next"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}