import React, { useState } from 'react';

export default function MarketingOpsSection({
  apiBase,
  activeTab,
  dashboard,
  blogs,
  expenses,
  coupons,
  messages,
  blocks,
  onReload,
  notify,
}) {
  const [newBlog, setNewBlog] = useState({
    title: '',
    category: 'HERITAGE WEAVES',
    excerpt: '',
    content: '',
    image: '/assets/images/ivory.jpg',
  });
  const [newExpense, setNewExpense] = useState({ category: 'Operational', purpose: '', amount: '' });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'Percentage',
    value: 10,
    expiryDate: '2026-12-31',
  });
  const [newBlock, setNewBlock] = useState({ type: 'phone', value: '', reason: '' });

  if (activeTab === 'blog') {
    return (
      <div className="sg-two-col">
        <div className="sg-card-box">
          <h3>Published Blog Posts ({blogs.length})</h3>
          {blogs.map((b) => (
            <div key={b._id} className="sg-list-row">
              <div>
                <strong>{b.title}</strong>
                <small style={{ display: 'block', color: '#64748b' }}>{b.category}</small>
              </div>
              <button
                className="sg-btn-danger sm"
                onClick={async () => {
                  await fetch(`${apiBase}/blogs/${b._id}`, { method: 'DELETE' });
                  onReload();
                  notify('Blog deleted');
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="sg-card-box">
          <h3>Publish New Article</h3>
          <form
            className="sg-admin-form"
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch(`${apiBase}/blogs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBlog),
              });
              setNewBlog({
                title: '',
                category: 'HERITAGE WEAVES',
                excerpt: '',
                content: '',
                image: '/assets/images/ivory.jpg',
              });
              onReload();
              notify('Blog published!');
            }}
          >
            <label>Article Title</label>
            <input
              type="text"
              value={newBlog.title}
              onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
              required
            />
            <label>Short Summary</label>
            <input
              type="text"
              value={newBlog.excerpt}
              onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
              required
            />
            <label>Full Story</label>
            <textarea
              rows="4"
              value={newBlog.content}
              onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
              required
            />
            <button type="submit" className="sg-btn-primary">Publish Post</button>
          </form>
        </div>
      </div>
    );
  }

  if (activeTab === 'expenses') {
    return (
      <div>
        <div className="sg-kpi-grid">
          <div className="sg-kpi-card">
            <span>Total Revenue (Sales)</span>
            <strong className="success">
              + ৳{Number(dashboard.stats.totalSales).toLocaleString()}
            </strong>
          </div>
          <div className="sg-kpi-card">
            <span>Total Expenses</span>
            <strong className="danger">
              - ৳{Number(dashboard.stats.totalExpense).toLocaleString()}
            </strong>
          </div>
          <div className="sg-kpi-card">
            <span>Net Profit / Loss</span>
            <strong>৳{Number(dashboard.stats.netProfit).toLocaleString()}</strong>
          </div>
        </div>

        <div className="sg-two-col">
          <div className="sg-card-box">
            <h3>Expense Ledger</h3>
            {expenses.map((ex) => (
              <div key={ex._id} className="sg-list-row">
                <span>{ex.purpose}</span>
                <strong>-৳{Number(ex.amount).toLocaleString()}</strong>
              </div>
            ))}
          </div>

          <div className="sg-card-box">
            <h3>+ Add New Expense</h3>
            <form
              className="sg-admin-form"
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch(`${apiBase}/expenses`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(newExpense),
                });
                setNewExpense({ category: 'Operational', purpose: '', amount: '' });
                onReload();
                notify('Expense recorded');
              }}
            >
              <label>Purpose / Description</label>
              <input
                type="text"
                placeholder="e.g., Showroom Rent / Packaging"
                value={newExpense.purpose}
                onChange={(e) => setNewExpense({ ...newExpense, purpose: e.target.value })}
                required
              />
              <label>Amount (৳)</label>
              <input
                type="number"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                required
              />
              <button type="submit" className="sg-btn-primary">Save Expense</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'coupons') {
    return (
      <div className="sg-two-col">
        <div className="sg-card-box">
          <h3>Active Coupons</h3>
          {coupons.map((cp) => (
            <div key={cp._id} className="sg-list-row">
              <div><strong>{cp.code}</strong> ({cp.type}: {cp.value})</div>
              <button
                className="sg-btn-danger sm"
                onClick={async () => {
                  await fetch(`${apiBase}/coupons/${cp._id}`, { method: 'DELETE' });
                  onReload();
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="sg-card-box">
          <h3>+ Create Promo Coupon</h3>
          <form
            className="sg-admin-form"
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch(`${apiBase}/coupons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newCoupon),
              });
              setNewCoupon({ code: '', type: 'Percentage', value: 10, expiryDate: '2026-12-31' });
              onReload();
              notify('Coupon created!');
            }}
          >
            <label>Coupon Code</label>
            <input
              type="text"
              placeholder="e.g., BRIDAL15"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              required
            />
            <label>Discount Value (% or ৳)</label>
            <input
              type="number"
              value={newCoupon.value}
              onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
              required
            />
            <button type="submit" className="sg-btn-primary">Add Coupon</button>
          </form>
        </div>
      </div>
    );
  }

  if (activeTab === 'messages') {
    return (
      <div className="sg-card-box">
        <h3>Customer Contact Inbox</h3>
        <table className="sg-table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>PHONE</th>
              <th>MESSAGE</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.phone}</td>
                <td>{m.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="sg-two-col">
      <div className="sg-card-box">
        <h3>Block Fraud Phone / IP</h3>
        <form
          className="sg-admin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            await fetch(`${apiBase}/blocks`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newBlock),
            });
            setNewBlock({ type: 'phone', value: '', reason: '' });
            onReload();
            notify('Blocked successfully');
          }}
        >
          <label>Block Type</label>
          <select
            value={newBlock.type}
            onChange={(e) => setNewBlock({ ...newBlock, type: e.target.value })}
          >
            <option value="phone">Phone Number</option>
            <option value="ip">IP Address</option>
          </select>
          <label>Phone or IP Value</label>
          <input
            type="text"
            placeholder="e.g., 017XXXXXXXX"
            value={newBlock.value}
            onChange={(e) => setNewBlock({ ...newBlock, value: e.target.value })}
            required
          />
          <label>Reason</label>
          <input
            type="text"
            placeholder="Fake order / Spam"
            value={newBlock.reason}
            onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })}
          />
          <button type="submit" className="sg-btn-danger">🚫 Block Now</button>
        </form>
      </div>

      <div className="sg-card-box">
        <h3>Currently Blocked List</h3>
        {blocks.map((bl) => (
          <div key={bl._id} className="sg-list-row">
            <span><strong>[{bl.type.toUpperCase()}]</strong> {bl.value} — {bl.reason}</span>
            <button
              className="sg-btn-outline sm"
              onClick={async () => {
                await fetch(`${apiBase}/blocks/${bl._id}`, { method: 'DELETE' });
                onReload();
              }}
            >
              Unblock
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}