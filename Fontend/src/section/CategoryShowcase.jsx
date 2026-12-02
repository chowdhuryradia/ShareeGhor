import React, { useState, useEffect } from 'react';
import './CategoryShowcase.css';

const CATEGORIES = [
  {
    id: 'new-in',
    title: 'NEW IN',
    subtitle: 'Fresh styles have arrived! Shop the latest trends and elevate your wardrobe today.',
    cardImage: '/assets/images/cat-new-in.jpg',
    bannerImage: '/assets/images/banner-new-in.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
  {
    id: 'party-saree',
    title: 'Party Saree',
    subtitle: 'Shop the latest Party Sarees online at the best price. Explore our stunning collection & get fast delivery.',
    cardImage: '/assets/images/cat-party-saree.jpg',
    bannerImage: '/assets/images/banner-party-saree.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
  {
    id: 'silk',
    title: 'Silk',
    subtitle: 'Pure luxury handwoven Silk sarees crafted with rich traditional artistry and timeless grace.',
    cardImage: '/assets/images/cat-silk.jpg',
    bannerImage: '/assets/images/silk.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
  {
    id: 'georgette',
    title: 'Georgette',
    subtitle: 'Lightweight, flowy, and effortlessly elegant Georgette sarees for every special occasion.',
    cardImage: '/assets/images/cat-georgette.jpg',
    bannerImage: '/assets/images/georgette.jpg',
    fallbackImage: '/assets/images/curtain.jpg',
  },
];

const ONLINE_GATEWAY_OPTIONS = [
  { id: 'bKash', label: 'bKash', bg: '#e2136e' },
  { id: 'Nagad', label: 'Nagad', bg: '#f6921e' },
  { id: 'Rocket', label: 'Rocket', bg: '#8c3494' },
  { id: 'VISA / MasterCard', label: 'VISA / MasterCard', bg: '#1a365d' },
];

const INITIAL_PREVIEW_PRODUCTS = [];

export default function CategoryShowcase({ onAddToCart }) {
  const [allProducts, setAllProducts] = useState(INITIAL_PREVIEW_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [sortBy, setSortBy] = useState('featured');
  const [toastMsg, setToastMsg] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [orderForm, setOrderForm] = useState({
    name: '',
    phone: '',
    address: '',
    deliveryZone: 'inside',
    paymentMethod: 'cod',
    onlineGateway: 'bKash',
  });

  useEffect(() => {
    const loadCategoryProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (res.ok) {
          const data = await res.json();
          const dbItems = Array.isArray(data) ? data : data.products || [];
          setAllProducts(dbItems);
          return;
        }
      } catch {
        // ব্যাকএন্ড বন্ধ থাকলে খালি দেখাবে
      }
      setAllProducts([]);
    };

    loadCategoryProducts();
    window.addEventListener('storage', loadCategoryProducts);
    window.addEventListener('shareeghor-category-updated', loadCategoryProducts);
    window.addEventListener('focus', loadCategoryProducts);

    return () => {
      window.removeEventListener('storage', loadCategoryProducts);
      window.removeEventListener('shareeghor-category-updated', loadCategoryProducts);
      window.removeEventListener('focus', loadCategoryProducts);
    };
  }, []);

  // Footer থেকে 'Silk' / 'New In' / 'Party Saree' ক্লিক করলে ওপেন করা
  useEffect(() => {
    const handleOpenShowcaseCat = (e) => {
      const catId = e.detail;
      const found = CATEGORIES.find((c) => c.id === catId);
      if (found) {
        window.history.pushState({ page: 'home', showcaseCat: found.id }, '');
        setActiveCategory(found);
        setSelectedProduct(null);
        setCheckoutItem(null);
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('shareeghor-open-showcase-cat', handleOpenShowcaseCat);
    return () =>
      window.removeEventListener('shareeghor-open-showcase-cat', handleOpenShowcaseCat);
  }, []);

  // ব্রাউজারের Back বাটন চাপলে নিউ ট্যাবে না গিয়ে হোমপেজে ফিরিয়ে আনা
  useEffect(() => {
    const handlePopState = () => {
      if (checkoutItem) {
        setCheckoutItem(null);
      } else if (selectedProduct) {
        setSelectedProduct(null);
      } else if (activeCategory) {
        setActiveCategory(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeCategory, selectedProduct, checkoutItem]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  const openCategory = (cat) => {
    window.history.pushState({ page: 'home', showcaseCat: cat.id }, '');
    setActiveCategory(cat);
    setSelectedProduct(null);
    setCheckoutItem(null);
    window.scrollTo(0, 0);
  };

  const handleBackToHome = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCheckoutItem(null);
    setSelectedProduct(null);
    setActiveCategory(null);
    window.history.replaceState({ page: 'home' }, '');
  };

  const openProductDetail = (product) => {
    window.history.pushState({ page: 'home', showcaseProduct: product._id || product.id }, '');
    setSelectedProduct(product);
    setQty(1);
    window.scrollTo(0, 0);
  };

  const redirectToLogin = (itemPayload) => {
    setCheckoutItem(null);
    setSelectedProduct(null);
    setActiveCategory(null);
    window.dispatchEvent(
      new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
    );
    if (onAddToCart) {
      onAddToCart(itemPayload);
    }
    window.scrollTo(0, 0);
  };

  const handleAdd = async (product, quantity = 1) => {
    const prodId = product._id || product.id;
    const itemPayload = {
      id: prodId,
      productId: prodId,
      name: product.name,
      price: Number(product.price),
      image: product.image,
    };

    const savedUser = localStorage.getItem('shareeghor_user');
    if (!savedUser) {
      redirectToLogin(itemPayload);
      return;
    }

    for (let i = 0; i < quantity; i++) {
      window.dispatchEvent(
        new CustomEvent('shareeghor-add-to-cart', { detail: itemPayload })
      );
      if (onAddToCart) {
        await onAddToCart(itemPayload);
      }
    }

    showToast(`Added "${product.name}" (x${quantity}) to cart`);
  };

  const handleBuyNow = (product, quantity = 1) => {
    const savedUser = JSON.parse(localStorage.getItem('shareeghor_user') || 'null');
    if (!savedUser) {
      const prodId = product._id || product.id;
      redirectToLogin({
        id: prodId,
        productId: prodId,
        name: product.name,
        price: Number(product.price),
        image: product.image,
      });
      return;
    }

    setOrderForm((prev) => ({
      ...prev,
      name: savedUser?.name || prev.name,
      phone: savedUser?.phone || prev.phone,
    }));
    window.history.pushState({ page: 'home', showcaseCheckout: true }, '');
    setCheckoutItem({ ...product, quantity });
    window.scrollTo(0, 0);
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    const savedUser = JSON.parse(localStorage.getItem('shareeghor_user') || 'null');
    if (!savedUser) {
      redirectToLogin({
        id: checkoutItem._id || checkoutItem.id,
        productId: checkoutItem._id || checkoutItem.id,
        name: checkoutItem.name,
        price: Number(checkoutItem.price),
        image: checkoutItem.image,
      });
      return;
    }

    if (!orderForm.name || !orderForm.phone || !orderForm.address) {
      showToast('Please fill in Name, Phone Number, and Address.');
      return;
    }

    const subTotal = Number(checkoutItem.price) * checkoutItem.quantity;
    const deliveryCharge =
      subTotal >= 5000 ? 0 : orderForm.deliveryZone === 'inside' ? 80 : 150;
    const grandTotal = subTotal + deliveryCharge;

    const finalPaymentLabel =
      orderForm.paymentMethod === 'cod'
        ? 'Cash On Delivery'
        : `ShurjoPay (${orderForm.onlineGateway})`;

    setSubmittingOrder(true);
    try {
      const res = await fetch('http://localhost:5000/api/payment/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: savedUser?._id || savedUser?.id || savedUser?.email || orderForm.phone,
          customerName: orderForm.name,
          customerPhone: orderForm.phone,
          customerEmail: savedUser?.email || 'customer@shareeghor.com',
          shippingAddress: orderForm.address,
          deliveryZone: orderForm.deliveryZone,
          paymentMethod: finalPaymentLabel,
          items: [
            {
              productId: checkoutItem._id || checkoutItem.id,
              name: checkoutItem.name,
              price: Number(checkoutItem.price),
              quantity: Number(checkoutItem.quantity || 1),
              image: checkoutItem.image,
            },
          ],
          subTotal,
          deliveryCharge,
          totalAmount: grandTotal,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.checkout_url && orderForm.paymentMethod === 'online') {
          window.location.href = data.checkout_url;
          return;
        }
        showToast(`Order #${data.merchantOrderId} confirmed via ${finalPaymentLabel}!`);
        window.dispatchEvent(new Event('shareeghor-category-updated'));
        handleBackToHome();
      } else {
        showToast(data.message || 'Failed to place order.');
      }
    } catch {
      showToast('Server error. Make sure backend is running.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const filteredProducts = activeCategory
    ? allProducts
        .filter((p) => p.category === activeCategory.id)
        .sort((a, b) => {
          if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
          if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
          return 0;
        })
    : [];

  // =========================================================================
  // Checkout ভিউ
  // =========================================================================
  if (checkoutItem) {
    const subTotal = Number(checkoutItem.price) * checkoutItem.quantity;
    const deliveryCharge =
      subTotal >= 5000 ? 0 : orderForm.deliveryZone === 'inside' ? 80 : 150;
    const grandTotal = subTotal + deliveryCharge;

    return (
      <div className="sg-cat-overlay-page">
        {toastMsg && <div className="sg-cat-toast">✔ {toastMsg}</div>}

        <div className="sg-cat-topbar">
          <button
            type="button"
            className="sg-cat-back-btn"
            onClick={() => setCheckoutItem(null)}
          >
            ← Back to Product
          </button>
          <span className="sg-cat-crumb">
            Home / {activeCategory?.title} / <strong>Checkout</strong>
          </span>
        </div>

        <form className="sg-checkout-layout" onSubmit={handleConfirmOrder}>
          <div className="sg-checkout-billing">
            <h3>Billing Address</h3>

            <label>Name</label>
            <input
              type="text"
              placeholder="Type Your Name"
              value={orderForm.name}
              onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Type Your Number"
              value={orderForm.phone}
              onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
              required
            />

            <label>Address</label>
            <input
              type="text"
              placeholder="Type Your Delivery Address"
              value={orderForm.address}
              onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
              required
            />

            <label>Delivery Charge</label>
            <div className="sg-radio-group">
              <label>
                <input
                  type="radio"
                  checked={orderForm.deliveryZone === 'inside'}
                  onChange={() => setOrderForm({ ...orderForm, deliveryZone: 'inside' })}
                />
                Inside Dhaka / Sylhet (80)
              </label>
              <label>
                <input
                  type="radio"
                  checked={orderForm.deliveryZone === 'outside'}
                  onChange={() => setOrderForm({ ...orderForm, deliveryZone: 'outside' })}
                />
                Outside Dhaka (150)
              </label>
              <span className="sg-free-note">
                Free Delivery (For items over 5,000 Taka) (0)
              </span>
            </div>

            <label>Payment Method</label>
            <div className="sg-radio-group">
              <label>
                <input
                  type="radio"
                  checked={orderForm.paymentMethod === 'cod'}
                  onChange={() => setOrderForm({ ...orderForm, paymentMethod: 'cod' })}
                />
                Cash On Delivery
              </label>
              <label>
                <input
                  type="radio"
                  checked={orderForm.paymentMethod === 'online'}
                  onChange={() => setOrderForm({ ...orderForm, paymentMethod: 'online' })}
                />
                ShurjoPay (Online Payment — bKash / Nagad / Rocket / Card)
              </label>
            </div>

            {/* Online Payment সিলেক্ট করলে কার্টের মতো bKash, Nagad, Rocket, Card বাটন দেখাবে */}
            {orderForm.paymentMethod === 'online' && (
              <div
                style={{
                  background: '#fdfaf6',
                  border: '1px solid #e7dccb',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  marginBottom: '16px',
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    color: '#52525b',
                    marginBottom: '8px',
                    fontWeight: 600,
                  }}
                >
                  Select Gateway (Secured by ShurjoPay OTP)
                </span>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {ONLINE_GATEWAY_OPTIONS.map((gw) => {
                    const isSelected = orderForm.onlineGateway === gw.id;
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() =>
                          setOrderForm({ ...orderForm, onlineGateway: gw.id })
                        }
                        style={{
                          backgroundColor: gw.bg,
                          color: '#ffffff',
                          border: isSelected ? '2px solid #18181b' : '2px solid transparent',
                          boxShadow: isSelected ? '0 0 0 2px #facc15' : 'none',
                          borderRadius: '6px',
                          padding: '6px 12px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          opacity: isSelected ? 1 : 0.82,
                        }}
                      >
                        {isSelected ? `✔ ${gw.label}` : gw.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="sg-confirm-order-btn"
              disabled={submittingOrder}
              style={{
                backgroundColor:
                  orderForm.paymentMethod === 'online' ? '#3a0a10' : '#0284c7',
              }}
            >
              {submittingOrder
                ? 'Processing Order...'
                : orderForm.paymentMethod === 'online'
                ? `Pay Tk. ${grandTotal.toLocaleString()} via ${orderForm.onlineGateway}`
                : 'Confirm Order'}
            </button>
          </div>

          <div className="sg-checkout-cart">
            <h3>Cart - {checkoutItem.quantity} Item(s)</h3>
            <div className="sg-cart-summary-row">
              <img
                src={checkoutItem.image}
                onError={(e) => {
                  e.currentTarget.src = '/assets/images/curtain.jpg';
                }}
                alt={checkoutItem.name}
              />
              <div className="sg-cart-item-meta">
                <strong>{checkoutItem.name}</strong>
                <span>Color: {checkoutItem.color || 'Standard'}</span>
                <span>Qty: {checkoutItem.quantity}</span>
              </div>
              <div className="sg-cart-item-price">
                Tk. {Number(checkoutItem.price).toLocaleString()}
              </div>
            </div>

            <div className="sg-cart-totals">
              <div>
                <span>Sub Total</span>
                <span>{subTotal.toLocaleString()} TK</span>
              </div>
              <div>
                <span>Delivery Charge</span>
                <span>{deliveryCharge} TK</span>
              </div>
              <div className="sg-grand-total">
                <span>Grand Total</span>
                <span>{grandTotal.toLocaleString()} TK</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // Product Detail ভিউ
  // =========================================================================
  if (selectedProduct) {
    return (
      <div className="sg-cat-overlay-page">
        {toastMsg && <div className="sg-cat-toast">✔ {toastMsg}</div>}

        <div className="sg-cat-topbar">
          <button
            type="button"
            className="sg-cat-back-btn"
            onClick={() => setSelectedProduct(null)}
          >
            ← Back to {activeCategory?.title}
          </button>
          <span className="sg-cat-crumb">
            Home / {activeCategory?.title} / <strong>{selectedProduct.name}</strong>
          </span>
        </div>

        <div className="sg-product-detail-wrap">
          <div className="sg-pd-gallery">
            <img
              src={selectedProduct.image}
              onError={(e) => {
                e.currentTarget.src = '/assets/images/curtain.jpg';
              }}
              alt={selectedProduct.name}
            />
          </div>

          <div className="sg-pd-info">
            <h1>{selectedProduct.name}</h1>
            <div className="sg-pd-price">
              TK. {Number(selectedProduct.price).toLocaleString()}
              {selectedProduct.oldPrice && (
                <span className="sg-pd-old">
                  TK. {Number(selectedProduct.oldPrice).toLocaleString()}
                </span>
              )}
            </div>

            <p className="sg-pd-desc">
              {selectedProduct.description ||
                `Buy this stunning ${selectedProduct.name} online at ShareeGhor. Crafted with rich traditional weave and smooth, elegant drape—perfect for weddings, festive events, and special occasions.`}
            </p>

            {selectedProduct.color && (
              <div className="sg-pd-color">
                <strong>Colour:</strong> <span>{selectedProduct.color}</span>
              </div>
            )}

            <div className="sg-pd-actions">
              <div className="sg-qty-box">
                <button
                  type="button"
                  onClick={() => setQty((prev) => (prev > 1 ? prev - 1 : 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((prev) => prev + 1)}>
                  +
                </button>
              </div>

              <button
                type="button"
                className="sg-pd-add-btn"
                onClick={() => handleAdd(selectedProduct, qty)}
              >
                ADD TO CART
              </button>
            </div>

            <button
              type="button"
              className="sg-pd-buy-btn"
              onClick={() => handleBuyNow(selectedProduct, qty)}
            >
              BUY IT NOW
            </button>

            <div className="sg-pd-meta">
              <p>
                <strong>SKU:</strong> {selectedProduct.sku || 'SG-PRD-101'}
              </p>
              <p>
                <strong>Category:</strong> {activeCategory?.title}
              </p>
              <p>
                <strong>Status:</strong>{' '}
                {selectedProduct.stock !== undefined && Number(selectedProduct.stock) <= 0
                  ? 'Out of Stock'
                  : 'In Stock'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // নির্দিষ্ট ক্যাটাগরিতে ক্লিক করলে আলাদা পেজ (NEW IN / Party Saree / Silk / Georgette)
  // =========================================================================
  if (activeCategory) {
    return (
      <div className="sg-cat-overlay-page">
        {toastMsg && <div className="sg-cat-toast">✔ {toastMsg}</div>}

        <div className="sg-cat-topbar">
          <button
            type="button"
            className="sg-cat-back-btn"
            onClick={handleBackToHome}
          >
            ← Back to Home
          </button>
          <span className="sg-cat-crumb">
            HOME / <strong>{activeCategory.title.toUpperCase()}</strong>
          </span>
        </div>

        <div className="sg-cat-page-banner">
          <img
            src={activeCategory.bannerImage}
            onError={(e) => {
              e.currentTarget.src = activeCategory.fallbackImage;
            }}
            alt={activeCategory.title}
          />
          <div className="sg-cat-banner-overlay">
            <h2>{activeCategory.title.toUpperCase()}</h2>
          </div>
        </div>

        <div className="sg-cat-page-heading">
          <h1>{activeCategory.title.toUpperCase()}</h1>
          <p>{activeCategory.subtitle}</p>
        </div>

        <div className="sg-cat-toolbar">
          <span>Showing {filteredProducts.length} products</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="featured">Filter By: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="sg-cat-product-grid">
          {filteredProducts.map((item, idx) => {
            const discount =
              item.oldPrice && Number(item.oldPrice) > Number(item.price)
                ? Math.round(
                    ((Number(item.oldPrice) - Number(item.price)) /
                      Number(item.oldPrice)) *
                      100
                  )
                : null;

            return (
              <div
                key={item._id || item.id || idx}
                className="sg-cat-product-card"
                onClick={() => openProductDetail(item)}
              >
                <div className="sg-cat-prod-img">
                  {discount && (
                    <span className="sg-cat-badge">-{discount}%</span>
                  )}
                  <img
                    src={item.image}
                    onError={(e) => {
                      e.currentTarget.src = '/assets/images/curtain.jpg';
                    }}
                    alt={item.name}
                  />
                </div>
                <div className="sg-cat-prod-info">
                  <h4>{item.name}</h4>
                  <div className="sg-cat-prod-price">
                    <span>Tk. {Number(item.price).toLocaleString()}</span>
                    {item.oldPrice && (
                      <del>Tk. {Number(item.oldPrice).toLocaleString()}</del>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // হোমপেজ ৪-কলাম সেকশন: NEW IN | Party Saree | Silk | Georgette
  // =========================================================================
  return (
    <section className="sg-four-cat-section" id="shop-categories">
      <div className="sg-four-cat-grid">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.id}
            className="sg-four-cat-card"
            onClick={() => openCategory(cat)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && openCategory(cat)}
          >
            <img
              src={cat.cardImage}
              onError={(e) => {
                e.currentTarget.src = cat.fallbackImage;
              }}
              alt={cat.title}
            />
            <div className="sg-four-cat-gradient">
              <h3>{cat.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}