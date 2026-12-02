import React, { useState, useEffect } from 'react';
import AdminLogin from './components/AdminLogin';
import Sidebar from './components/Sidebar';
import DashboardOverview from './section/DashboardOverview';
import OrdersSection from './section/OrdersSection';
import ProductsSection from './section/ProductsSection';
import StockPosSection from './section/StockPosSection';
import MarketingOpsSection from './section/MarketingOpsSection';
import './AdminPanel.css';

const API = 'http://localhost:5000/api/admin';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('sg_admin_token') || '');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState('');

  const [dashboard, setDashboard] = useState({
    stats: {
      totalOrders: 0,
      pendingOrders: 0,
      returnedOrders: 0,
      totalSales: 0,
      totalExpense: 0,
      netProfit: 0,
      lowStockCount: 0,
    },
    recentOrders: [],
    topProducts: [],
  });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [messages, setMessages] = useState([]);
  const [blocks, setBlocks] = useState([]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAllData = async () => {
    try {
      const [dRes, pRes, oRes, uRes, bRes, eRes, cRes, mRes, blRes] = await Promise.all([
        fetch(`${API}/dashboard`),
        fetch(`${API}/products`),
        fetch(`${API}/orders`),
        fetch(`${API}/users`),
        fetch(`${API}/blogs`),
        fetch(`${API}/expenses`),
        fetch(`${API}/coupons`),
        fetch(`${API}/messages`),
        fetch(`${API}/blocks`),
      ]);
      if (dRes.ok) setDashboard(await dRes.json());
      if (pRes.ok) setProducts(await pRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (uRes.ok) setUsers(await uRes.json());
      if (bRes.ok) setBlogs(await bRes.json());
      if (eRes.ok) setExpenses(await eRes.json());
      if (cRes.ok) setCoupons(await cRes.json());
      if (mRes.ok) setMessages(await mRes.json());
      if (blRes.ok) setBlocks(await blRes.json());
    } catch (err) {
      console.error('Admin fetch error:', err);
    }
  };

  useEffect(() => {
    if (token) loadAllData();
  }, [token]);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Remove user "${name}"?`)) return;
    try {
      const res = await fetch(`${API}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('User removed successfully');
        loadAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sg_admin_token');
    setToken('');
  };

  if (!token) {
    return <AdminLogin apiBase={API} onLoginSuccess={(newToken) => setToken(newToken)} />;
  }

  return (
    <div className="sg-admin-shell">
      {toast && <div className="sg-admin-toast">✔ {toast}</div>}

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        orderCount={orders.length}
        userCount={users.length}
        messageCount={messages.length}
        onLogout={handleLogout}
      />

      <main className="sg-admin-main">
        {activeTab === 'dashboard' && (
          <DashboardOverview
            dashboard={dashboard}
            onRefresh={loadAllData}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersSection
            apiBase={API}
            orders={orders}
            onReload={loadAllData}
            notify={notify}
          />
        )}

        {activeTab === 'users' && (
          <div>
            <div className="sg-page-head">
              <h1>Registered Users ({users.length})</h1>
              <button className="sg-btn-outline" onClick={loadAllData}>
                ↻ Refresh Users
              </button>
            </div>

            <div className="sg-card-box">
              <div className="sg-card-head">
                <h3>Customer Account List</h3>
              </div>
              <table className="sg-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>NAME</th>
                    <th>EMAIL</th>
                    <th>CART ITEMS</th>
                    <th>JOINED DATE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                        No registered users found yet.
                      </td>
                    </tr>
                  ) : (
                    users.map((u, idx) => (
                      <tr key={u._id}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{u.name}</strong>
                        </td>
                        <td>{u.email}</td>
                        <td>{Array.isArray(u.cart) ? u.cart.length : 0} item(s)</td>
                        <td>
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="sg-btn-outline"
                            onClick={() => handleDeleteUser(u._id, u.name)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {(activeTab === 'products' || activeTab === 'add-product') && (
          <ProductsSection
            apiBase={API}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            products={products}
            onReload={loadAllData}
            notify={notify}
          />
        )}

        {(activeTab === 'stock' || activeTab === 'pos') && (
          <StockPosSection
            apiBase={API}
            activeTab={activeTab}
            products={products}
            onReload={loadAllData}
            notify={notify}
          />
        )}

        {['blog', 'expenses', 'coupons', 'messages', 'blocking'].includes(activeTab) && (
          <MarketingOpsSection
            apiBase={API}
            activeTab={activeTab}
            dashboard={dashboard}
            blogs={blogs}
            expenses={expenses}
            coupons={coupons}
            messages={messages}
            blocks={blocks}
            onReload={loadAllData}
            notify={notify}
          />
        )}
      </main>
    </div>
  );
}