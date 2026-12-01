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
      const [dRes, pRes, oRes, bRes, eRes, cRes, mRes, blRes] = await Promise.all([
        fetch(`${API}/dashboard`),
        fetch(`${API}/products`),
        fetch(`${API}/orders`),
        fetch(`${API}/blogs`),
        fetch(`${API}/expenses`),
        fetch(`${API}/coupons`),
        fetch(`${API}/messages`),
        fetch(`${API}/blocks`),
      ]);
      if (dRes.ok) setDashboard(await dRes.json());
      if (pRes.ok) setProducts(await pRes.json());
      if (oRes.ok) setOrders(await oRes.json());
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