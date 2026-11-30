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
];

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
  const [maxPrice, setMaxPrice] = useState(25000);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = selectedCategory
        ? `http://localhost:5000/api/products?category=${encodeURIComponent(selectedCategory)}`
        : 'http://localhost:5000/api/products';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardAdd = async (product) => {
    const success = await onAddToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
    });

    if (success) {
      setToastMessage('Added to cart successfully');
      setTimeout(() => setToastMessage(''), 2500);
    }
  };

  const filteredProducts = products.filter((p) => p.price <= maxPrice);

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
              max="30000"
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
              {filteredProducts.map((item) => (
                <div key={item._id} className="sg-shop-card">
                  <div className="sg-shop-img-box">
                    <img src={item.image} alt={item.name} />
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
                      <span className="sg-now-price">৳{item.price.toLocaleString()}</span>
                      {item.originalPrice && (
                        <span className="sg-old-price">৳{item.originalPrice.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}