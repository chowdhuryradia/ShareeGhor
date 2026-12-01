import React, { useState, useEffect } from 'react';
import './CategoryPage.css';

const ALL_CATEGORIES = [
  'Banarasi Saree',
  'Kanchipuram Saree',
  'Jamdani Saree',
  'Paithani Saree',
  'Chanderi Saree',
  'Georgette Saree',
  'Tussar Georgette Zari',
  'Pure Dhoopchhaya Paithani',
  'Kanchipuram Temple Silk',
  'Banarasi Maroon Brocade',
  'Dhakai Muslin Jamdani',
  'Patola Double Ikat',
  'Bridal Collection',
  'Best Sellers',
  'New Drop 2026',
  'ShareeGhor Archive',
];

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

const resolveImageUrl = (img) => {
  if (!img) return '/assets/images/curtain.jpg';
  if (img.startsWith('http') || img.startsWith('/assets') || img.startsWith('data:')) {
    return img;
  }
  return `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img}`;
};

export default function CategoryPage({
  selectedCategory,
  onSelectCategory,
  onBackHome,
  onAddToCart,
  onOpenCart,
  cartCount,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(35000);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchProducts();
    window.addEventListener('focus', fetchProducts);
    window.addEventListener('shareeghor-category-updated', fetchProducts);
    return () => {
      window.removeEventListener('focus', fetchProducts);
      window.removeEventListener('shareeghor-category-updated', fetchProducts);
    };
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    let dbItems = [];
    try {
      const res = await fetch('http://localhost:5000/api/products');
      if (res.ok) {
        const data = await res.json();
        dbItems = Array.isArray(data) ? data : data.products || [];
      }
    } catch (err) {
      console.error(err);
    }

    const dbNames = new Set(
      dbItems.map((item) => (item.name || '').trim().toLowerCase())
    );
    const uniqueStatic = STATIC_SITE_SAREES.filter(
      (s) => !dbNames.has(s.name.trim().toLowerCase())
    );
    const combinedAll = [...dbItems, ...uniqueStatic];

    if (selectedCategory && selectedCategory.startsWith('Search: ')) {
      const q = selectedCategory.replace('Search: ', '').trim().toLowerCase();
      const searched = combinedAll.filter((p) => {
        const inStock = p.stock === undefined || Number(p.stock) > 0;
        const matchesNameOrCat =
          (p.name || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q);
        return inStock && matchesNameOrCat;
      });
      setProducts(searched);
    } else if (selectedCategory) {
      const target = selectedCategory.toLowerCase().trim();
      const matched = combinedAll.filter((p) => {
        const cat = (p.category || '').toLowerCase().trim();
        if (target === 'dhakai muslin jamdani') {
          return cat === 'dhakai muslin jamdani' || cat === 'jamdani';
        }
        if (target === 'bridal collection' || target === 'bridal') {
          return cat === 'bridal collection' || cat === 'bridal' || cat.includes('bridal');
        }
        if (target === 'best sellers') {
          return cat === 'best sellers' || cat === 'best-sellers';
        }
        if (target === 'new drop 2026') {
          return cat === 'new drop 2026' || cat === 'new-drop-2026';
        }
        if (target === 'shareeghor archive') {
          return cat === 'shareeghor archive' || cat === 'shareeghor-archive';
        }
        return cat === target;
      });
      setProducts(matched);
    } else {
      setProducts(combinedAll);
    }

    setLoading(false);
  };

  const handleCardAdd = async (product) => {
    const prodId = product._id || product.id;
    const itemPayload = {
      id: prodId,
      productId: prodId,
      name: product.name,
      price: Number(product.price),
      image: resolveImageUrl(product.image),
    };

    window.dispatchEvent(
      new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
    );

    if (onAddToCart) {
      await onAddToCart(itemPayload);
    }

    setToastMessage('Added to cart successfully');
    setTimeout(() => setToastMessage(''), 2500);
  };

  const filteredProducts = products.filter((p) => Number(p.price) <= maxPrice);

  return (
    <div className="sg-cat-page">
      <div className="sg-cat-topbar">
        <div className="sg-breadcrumb">
          <button type="button" onClick={onBackHome}>Home</button>
          <span>/</span>
          <strong>{selectedCategory}</strong>
        </div>

        <div className="sg-cat-top-actions">
          <button type="button" className="sg-top-cart-pill" onClick={onOpenCart}>
            🛒 Cart ({cartCount})
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="sg-cart-toast">
          <span>✔</span> {toastMessage}
        </div>
      )}

      <div className="sg-cat-layout">
        <aside className="sg-filter-sidebar">
          <div className="sg-filter-group">
            <h4>Category</h4>
            {ALL_CATEGORIES.map((cat) => (
              <label key={cat} className="sg-filter-check">
                <input
                  type="checkbox"
                  checked={selectedCategory === cat}
                  onChange={() => onSelectCategory(cat)}
                />
                <span>{cat}</span>
              </label>
            ))}
          </div>

          <div className="sg-filter-group">
            <h4>Max Price: ৳{maxPrice.toLocaleString()}</h4>
            <input
              type="range"
              min="1500"
              max="35000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="sg-price-slider"
            />
          </div>
        </aside>

        <main className="sg-cat-main">
          <div className="sg-cat-heading">
            <h2>{selectedCategory}</h2>
            <span>{filteredProducts.length} Sarees Found</span>
          </div>

          {loading ? (
            <p className="sg-loading-text">Loading collection...</p>
          ) : filteredProducts.length === 0 ? (
            <div className="sg-no-products">
              <p>No sarees available in <strong>{selectedCategory}</strong> right now.</p>
            </div>
          ) : (
            <div className="sg-shop-grid">
              {filteredProducts.map((item) => {
                const oldP = item.oldPrice || item.originalPrice;
                return (
                  <div key={item._id || item.id} className="sg-shop-card">
                    <div className="sg-shop-img-box">
                      <img src={resolveImageUrl(item.image)} alt={item.name} />
                      <button
                        type="button"
                        className="sg-hover-cart-btn"
                        onClick={() => handleCardAdd(item)}
                      >
                        Add to Cart
                      </button>
                    </div>

                    <div className="sg-shop-info">
                      <h3>{item.name}</h3>
                      <div className="sg-shop-stars">★★★★★ <span>(12)</span></div>
                      <div className="sg-shop-prices">
                        <span className="sg-now-price">৳{Number(item.price).toLocaleString()}</span>
                        {oldP && (
                          <span className="sg-old-price">৳{Number(oldP).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}