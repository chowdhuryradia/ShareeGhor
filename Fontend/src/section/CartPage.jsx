import React, { useState, useEffect } from 'react';
import './CartPage.css';

const PAYMENT_OPTIONS = [
  { id: 'bKash', label: 'bKash', className: 'pm-bkash' },
  { id: 'Nagad', label: 'Nagad', className: 'pm-nagad' },
  { id: 'Rocket', label: 'Rocket', className: 'pm-rocket' },
  { id: 'VISA / MasterCard', label: 'VISA / MasterCard', className: 'pm-card' },
  { id: 'Cash On Delivery', label: 'Cash On Delivery', className: 'pm-cod' },
];

export default function CartPage({
  cart = [],
  user,
  onBackHome,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [deliveryZone, setDeliveryZone] = useState('inside');
  const [selectedPayment, setSelectedPayment] = useState('bKash');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  // user প্রপ লোড হলে নাম ও ফোন নম্বর অটো-ফিল করা
  useEffect(() => {
    if (user) {
      if (user.name && !customerName) setCustomerName(user.name);
      if (user.phone && !customerPhone) setCustomerPhone(user.phone);
    }
  }, [user]);

  const subTotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  // ৫,০০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি
  const deliveryCharge =
    subTotal === 0 ? 0 : subTotal >= 5000 ? 0 : deliveryZone === 'inside' ? 80 : 150;
  const grandTotal = subTotal + deliveryCharge;

  const handleShurjoPayCheckout = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setErrorMsg('Please fill in your Full Name, Mobile Number, and Delivery Address.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/payment/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: user?._id || user?.id || user?.email || customerPhone,
          customerName,
          customerPhone,
          customerEmail: user?.email || 'customer@shareeghor.com',
          shippingAddress,
          deliveryZone,
          paymentMethod:
            selectedPayment === 'Cash On Delivery'
              ? 'Cash On Delivery'
              : `ShurjoPay (${selectedPayment})`,
          items: cart.map((item) => ({
            productId: item.productId || item.id || item._id,
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.quantity || 1),
            image: item.image,
          })),
          subTotal,
          deliveryCharge,
          totalAmount: grandTotal,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // কার্ট খালি করা
        if (onClearCart) {
          onClearCart();
        } else {
          cart.forEach((item) => {
            const targetId = item.productId || item.id || item._id;
            if (onRemoveItem && targetId) onRemoveItem(targetId);
          });
        }

        if (data.checkout_url && selectedPayment !== 'Cash On Delivery') {
          window.location.href = data.checkout_url;
          return;
        }

        setOrderSuccess({
          orderId: data.merchantOrderId,
          method: selectedPayment,
          amount: grandTotal,
        });
      } else {
        setErrorMsg(data.message || 'Could not place order. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Server connection error. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="sg-cart-page">
        <div
          style={{
            maxWidth: '520px',
            margin: '60px auto',
            background: '#ffffff',
            borderRadius: '14px',
            padding: '36px 28px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✅</div>
          <h2 style={{ color: '#2b070b', marginBottom: '8px' }}>
            Order Confirmed Successfully!
          </h2>
          <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '16px' }}>
            Order ID: <strong>{orderSuccess.orderId}</strong>
            <br />
            Payment Method: <strong>{orderSuccess.method}</strong>
            <br />
            Total Amount: <strong>Tk. {Number(orderSuccess.amount).toLocaleString()}</strong>
          </p>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '22px' }}>
            You can now view this order in your <strong>My Account</strong> page and the{' '}
            <strong>Admin Panel</strong>.
          </p>
          <button type="button" className="sg-pay-btn" onClick={onBackHome}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sg-cart-page">
      <div className="sg-cart-topbar">
        <button type="button" className="sg-cart-back-btn" onClick={onBackHome}>
          ← Continue Shopping
        </button>
        <span className="sg-cart-crumb">
          HOME / <strong>YOUR SHOPPING BAG & CHECKOUT</strong>
        </span>
      </div>

      <div className="sg-cart-header">
        <h1>Your Shopping Cart</h1>
        <p>{cart.length} Exclusive Saree(s) Selected</p>
      </div>

      {cart.length === 0 ? (
        <div className="sg-cart-empty">
          <h3>Your cart is currently empty</h3>
          <p>Explore our handloom Banarasi, Jamdani, and Bridal drapes.</p>
          <button type="button" className="sg-pay-btn" onClick={onBackHome}>
            Explore Sarees
          </button>
        </div>
      ) : (
        <div className="sg-cart-grid">
          {/* বামপাশে কার্টের শাড়িগুলোর তালিকা */}
          <div className="sg-cart-items-box">
            {cart.map((item, index) => {
              const targetId = item.productId || item.id || item._id;
              return (
                <div key={targetId || index} className="sg-cart-item-row">
                  <img
                    src={item.image}
                    onError={(e) => {
                      e.currentTarget.src = '/assets/images/curtain.jpg';
                    }}
                    alt={item.name}
                  />

                  <div className="sg-cart-item-details">
                    <h4>{item.name}</h4>
                    <span className="sg-item-unit-price">
                      Tk. {Number(item.price).toLocaleString()}
                    </span>

                    <div className="sg-item-controls">
                      <div className="sg-qty-pill">
                        <button
                          type="button"
                          onClick={() => onUpdateQty && onUpdateQty(targetId, 'dec')}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty && onUpdateQty(targetId, 'inc')}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="sg-remove-link"
                        onClick={() => onRemoveItem && onRemoveItem(targetId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="sg-item-subtotal">
                    Tk. {(Number(item.price) * Number(item.quantity)).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ডানপাশে ডেলিভারি ঠিকানা ও ShurjoPay পেমেন্ট ফর্ম */}
          <form className="sg-checkout-summary-box" onSubmit={handleShurjoPayCheckout}>
            <h3>Shipping & ShurjoPay Checkout</h3>

            {errorMsg && <div className="sg-payment-error">{errorMsg}</div>}

            <label>Full Name *</label>
            <input
              type="text"
              placeholder="Enter recipient full name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />

            <label>Mobile Number (For OTP & Delivery) *</label>
            <input
              type="tel"
              placeholder="01XXXXXXXXX"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
            />

            <label>Full Delivery Address *</label>
            <textarea
              rows="2"
              placeholder="House, Road, Area, District..."
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              required
            />

            <label>Delivery Location</label>
            <div className="sg-zone-options">
              <label>
                <input
                  type="radio"
                  checked={deliveryZone === 'inside'}
                  onChange={() => setDeliveryZone('inside')}
                />
                Inside Sylhet / Dhaka (৳80)
              </label>
              <label>
                <input
                  type="radio"
                  checked={deliveryZone === 'outside'}
                  onChange={() => setDeliveryZone('outside')}
                />
                Outside City (৳150)
              </label>
            </div>

            <div className="sg-bill-breakdown">
              <div>
                <span>Subtotal</span>
                <span>Tk. {subTotal.toLocaleString()}</span>
              </div>
              <div>
                <span>Delivery Charge</span>
                <span>
                  {deliveryCharge === 0 ? 'FREE (Order ৳5,000+)' : `Tk. ${deliveryCharge}`}
                </span>
              </div>
              <div className="sg-bill-grand">
                <span>Total Payable</span>
                <span>Tk. {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* ক্লিকেবল পেমেন্ট মেথড বাটনসমূহ */}
            <div className="sg-payment-methods-badge">
              <span>Select Payment Method (Secured by ShurjoPay)</span>
              <div
                className="sg-pm-tags"
                style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}
              >
                {PAYMENT_OPTIONS.map((opt) => {
                  const isSelected = selectedPayment === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedPayment(opt.id)}
                      className={opt.className}
                      style={{
                        cursor: 'pointer',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        border: isSelected ? '2px solid #2b070b' : '2px solid transparent',
                        boxShadow: isSelected ? '0 0 0 2px #facc15' : 'none',
                        opacity: isSelected ? 1 : 0.8,
                        backgroundColor:
                          opt.id === 'Cash On Delivery' ? '#15803d' : undefined,
                        color: opt.id === 'Cash On Delivery' ? '#ffffff' : undefined,
                      }}
                    >
                      {isSelected ? `✔ ${opt.label}` : opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="sg-pay-btn" disabled={loading}>
              {loading
                ? 'Processing Order...'
                : selectedPayment === 'Cash On Delivery'
                ? `Confirm COD Order (Tk. ${grandTotal.toLocaleString()})`
                : `Pay Tk. ${grandTotal.toLocaleString()} via ${selectedPayment}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}