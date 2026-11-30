import React from 'react';
import './AccountPage.css';

export default function AccountPage({
  user,
  cartCount = 0,
  onBackHome,
  onOpenCart,
  onLogout,
}) {
  const displayName = user?.name || user?.email?.split('@')[0] || 'Member';
  const initialLetter = displayName.trim().charAt(0).toUpperCase();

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
    </div>
  );
}