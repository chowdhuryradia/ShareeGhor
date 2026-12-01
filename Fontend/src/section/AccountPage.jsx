import React, { useState, useEffect } from 'react';
import './AccountPage.css';

export default function AccountPage({
  user,
  cartCount = 0,
  onBackHome,
  onOpenCart,
  onLogout,
}) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const displayName = user?.name || user?.email?.split('@')[0] || 'Member';
  const initialLetter = displayName.trim().charAt(0).toUpperCase();

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const userId = user?._id || user?.id || user?.email || '';
        const phone = user?.phone || '';
        const params = new URLSearchParams();
        if (userId) params.append('userId', userId);
        if (phone) params.append('phone', phone);

        const res = await fetch(
          `http://localhost:5000/api/payment/my-orders?${params.toString()}`
        );
        if (res.ok) {
          const data = await res.json();
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch {
        setOrders([]);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchMyOrders();
  }, [user]);

  return (
    <div className="sg-account-page">
      <div className="sg-account-topbar">
        <button type="button" onClick={onBackHome} className="sg-account-back-btn">
          ← Back to Home
        </button>
      </div>

      <div className="sg-account-card">
        <div className="sg-account-avatar">{initialLetter}</div>

        <span className="sg-account-badge">VERIFIED MEMBER</span>
        <h2 className="sg-account-name">{displayName}</h2>

        <div className="sg-account-details-box">
          <div className="sg-account-row">
            <span className="sg-account-label">Email:</span>
            <span className="sg-account-value">{user?.email || 'Not provided'}</span>
          </div>

          <div className="sg-account-row">
            <span className="sg-account-label">Phone:</span>
            <span className="sg-account-value">{user?.phone || 'Not provided'}</span>
          </div>

          <div className="sg-account-row">
            <span className="sg-account-label">Items in Cart:</span>
            <span className="sg-account-value">{cartCount} Saree(s)</span>
          </div>

          <div className="sg-account-row">
            <span className="sg-account-label">Total Orders:</span>
            <span className="sg-account-value">{orders.length} Order(s)</span>
          </div>
        </div>

        <button
          type="button"
          className="sg-account-cart-btn"
          onClick={onOpenCart}
        >
          VIEW MY CART ({cartCount})
        </button>

        <button
          type="button"
          className="sg-account-logout-btn"
          onClick={onLogout}
        >
          LOGOUT
        </button>
      </div>

      <div className="sg-account-orders-card">
        <h3 className="sg-account-orders-title">
          My Order History ({orders.length})
        </h3>

        {loadingOrders ? (
          <p className="sg-account-orders-empty">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <p className="sg-account-orders-empty">
            You haven&apos;t placed any orders yet.
          </p>
        ) : (
          <div className="sg-account-orders-list">
            {orders.map((order) => (
              <div key={order._id} className="sg-account-order-item">
                <div>
                  <strong className="sg-account-order-id">
                    Order #{order.merchantOrderId}
                  </strong>
                  <span className="sg-account-order-products">
                    {order.items?.map((i) => `${i.name} (x${i.quantity || 1})`).join(', ') ||
                      'ShareeGhor Order'}
                  </span>
                  <span className="sg-account-order-meta">
                    Payment: {order.paymentMethod} •{' '}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="sg-account-order-right">
                  <strong className="sg-account-order-total">
                    ৳{Number(order.totalAmount).toLocaleString()}
                  </strong>
                  <span
                    className={`sg-account-order-status ${
                      order.paymentStatus === 'Paid' ? 'paid' : 'pending'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}