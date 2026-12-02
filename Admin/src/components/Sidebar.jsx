import React from 'react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  orderCount,
  userCount,
  messageCount,
  onLogout,
}) {
  const menuItems = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'orders', label: `🛍 Orders (${orderCount})` },
    { id: 'users', label: `👥 Users (${userCount || 0})` },
    { id: 'products', label: '👗 Sarees / Products' },
    { id: 'add-product', label: '➕ Add New Saree' },
    { id: 'stock', label: '📦 Stock Management' },
    { id: 'pos', label: '🧾 POS (Add Sale)' },
    { id: 'blog', label: '✍ Blog Posts' },
    { id: 'expenses', label: '💸 Expenses & Profit' },
    { id: 'coupons', label: '🎟 Coupons' },
    { id: 'messages', label: `✉ Messages (${messageCount})` },
    { id: 'blocking', label: '🚫 Blocking (Phone/IP)' },
  ];

  return (
    <aside className="sg-admin-sidebar">
      <div className="sg-sidebar-brand">
        <span>ShareeGhor</span>
        <small>Admin Panel</small>
      </div>

      <nav className="sg-sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={activeTab === item.id ? 'active' : ''}
            onClick={() => setActiveTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button className="sg-logout-btn" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}