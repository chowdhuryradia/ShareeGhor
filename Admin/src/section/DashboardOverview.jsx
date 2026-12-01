import React from 'react';

export default function DashboardOverview({ dashboard, onRefresh, onNavigate }) {
  return (
    <div>
      <div className="sg-page-head">
        <h1>Admin Dashboard</h1>
        <button className="sg-btn-outline" onClick={onRefresh}>
          ↻ Refresh Data
        </button>
      </div>

      <div className="sg-kpi-grid">
        <div className="sg-kpi-card">
          <span>Total Orders</span>
          <strong>{dashboard.stats.totalOrders}</strong>
        </div>
        <div className="sg-kpi-card">
          <span>Pending Process</span>
          <strong className="warn">{dashboard.stats.pendingOrders}</strong>
        </div>
        <div className="sg-kpi-card">
          <span>Cancelled / Returns</span>
          <strong className="danger">{dashboard.stats.returnedOrders}</strong>
        </div>
        <div className="sg-kpi-card">
          <span>Total Sales (Paid)</span>
          <strong className="success">
            ৳{Number(dashboard.stats.totalSales).toLocaleString()}
          </strong>
        </div>
        <div className="sg-kpi-card">
          <span>Total Expense</span>
          <strong>৳{Number(dashboard.stats.totalExpense).toLocaleString()}</strong>
        </div>
        <div className="sg-kpi-card">
          <span>Low Stock Sarees</span>
          <strong className="warn">{dashboard.stats.lowStockCount}</strong>
        </div>
      </div>

      <div className="sg-card-box">
        <div className="sg-card-head">
          <h3>Recent Orders (ShurjoPay & POS)</h3>
          <button className="sg-link-btn" onClick={() => onNavigate('orders')}>
            View All →
          </button>
        </div>
        <table className="sg-table">
          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>METHOD</th>
              <th>STATUS</th>
              <th>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.recentOrders.map((ord) => (
              <tr key={ord._id}>
                <td>{ord.merchantOrderId}</td>
                <td>{ord.customerName}</td>
                <td>{ord.paymentMethod}</td>
                <td>
                  <span className={`sg-badge ${ord.paymentStatus.toLowerCase()}`}>
                    {ord.paymentStatus}
                  </span>
                </td>
                <td>
                  <strong>৳{Number(ord.totalAmount).toLocaleString()}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}