import React from 'react';
import './CartPage.css';

export default function CartPage({ cart, onBackHome, onUpdateQty, onRemoveItem }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="sg-order-cart-page">
      <div className="sg-order-topbar">
        <button type="button" onClick={onBackHome}>← Continue Shopping</button>
      </div>

      <div className="sg-order-layout">
        {/* বামপাশের কার্ট আইটেম লিস্ট */}
        <div className="sg-order-items">
          <h2>Shopping Cart ({totalItems})</h2>

          {cart.length === 0 ? (
            <div className="sg-empty-box">
              <p>Your shopping cart is empty.</p>
              <button type="button" className="sg-checkout-black-btn" onClick={onBackHome}>
                Explore Sarees
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="sg-order-row">
                <img
                  src={item.image || '/assets/backgrounds/shop.jpg'}
                  alt={item.name}
                  className="sg-order-thumb"
                />
                <div className="sg-order-meta">
                  <h4>{item.name}</h4>
                  <p className="sg-order-unit-price">৳{item.price.toLocaleString()}</p>
                </div>

                <div className="sg-qty-box">
                  <button type="button" onClick={() => onUpdateQty(item.productId, 'dec')}>-</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => onUpdateQty(item.productId, 'inc')}>+</button>
                </div>

                <button
                  type="button"
                  className="sg-trash-btn"
                  onClick={() => onRemoveItem(item.productId)}
                  title="Remove"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

        {/* ডানপাশের Order Summary কার্ড (দ্বিতীয় ভিডিওর মতো) */}
        <div className="sg-order-summary-card">
          <h3>Order Summary</h3>
          <div className="sg-summary-line">
            <span>Total:</span>
            <strong>৳{subtotal.toLocaleString()}</strong>
          </div>

          <button
            type="button"
            className="sg-checkout-black-btn"
            disabled={cart.length === 0}
            onClick={() => alert('Order placed successfully!')}
          >
            Secure Checkout ({totalItems})
          </button>
        </div>
      </div>
    </div>
  );
}