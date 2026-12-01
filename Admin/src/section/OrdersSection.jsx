import React, { useState } from 'react';

export default function OrdersSection({ apiBase, orders, onReload, notify }) {
  const [orderFilter, setOrderFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders =
    orderFilter === 'All'
      ? orders
      : orders.filter((o) => o.paymentStatus.toLowerCase() === orderFilter.toLowerCase());

  if (selectedOrder) {
    return (
      <div>
        <div className="sg-page-head">
          <button className="sg-btn-outline" onClick={() => setSelectedOrder(null)}>
            ← Back to Orders
          </button>
          <h2>Order {selectedOrder.merchantOrderId}</h2>
        </div>

        <div className="sg-two-col">
          <div className="sg-card-box">
            <h3>Customer & Delivery Information</h3>
            <p><strong>Name:</strong> {selectedOrder.customerName}</p>
            <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
            <p><strong>Address:</strong> {selectedOrder.shippingAddress}</p>
            <p><strong>Transaction ID:</strong> {selectedOrder.bankTrxId || 'N/A'}</p>

            <div className="sg-action-row">
              <select
                value={selectedOrder.paymentStatus}
                onChange={async (e) => {
                  const status = e.target.value;
                  await fetch(`${apiBase}/orders/${selectedOrder._id}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status }),
                  });
                  setSelectedOrder({ ...selectedOrder, paymentStatus: status });
                  onReload();
                  notify(`Order marked as ${status}`);
                }}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid / Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <button
                className="sg-btn-blue"
                onClick={() =>
                  notify(`Parcel queued for Steadfast Courier (${selectedOrder.customerPhone})`)
                }
              >
                🚚 Send to Courier (Steadfast)
              </button>
            </div>
          </div>

          <div className="sg-card-box">
            <h3>Order Summary</h3>
            {selectedOrder.items?.map((item, i) => (
              <div key={i} className="sg-summary-line">
                <span>{item.name} × {item.quantity}</span>
                <strong>৳{(item.price * item.quantity).toLocaleString()}</strong>
              </div>
            ))}
            <hr />
            <div className="sg-summary-line">
              <span>Delivery Charge</span>
              <span>৳{selectedOrder.deliveryCharge}</span>
            </div>
            <div className="sg-summary-line total">
              <span>Grand Total</span>
              <strong>৳{Number(selectedOrder.totalAmount).toLocaleString()}</strong>
            </div>
            <button className="sg-btn-outline full" onClick={() => window.print()}>
              🖨 Print Invoice
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="sg-page-head">
        <h1>Orders Management</h1>
        <div className="sg-filter-pills">
          {['All', 'Pending', 'Paid', 'Cancelled'].map((st) => (
            <button
              key={st}
              className={orderFilter === st ? 'active' : ''}
              onClick={() => setOrderFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="sg-card-box">
        <table className="sg-table">
          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>PHONE</th>
              <th>PAYMENT</th>
              <th>AMOUNT</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((ord) => (
              <tr key={ord._id}>
                <td>{ord.merchantOrderId}</td>
                <td>{ord.customerName}</td>
                <td>{ord.customerPhone}</td>
                <td>{ord.paymentMethod}</td>
                <td>৳{Number(ord.totalAmount).toLocaleString()}</td>
                <td>
                  <span className={`sg-badge ${ord.paymentStatus.toLowerCase()}`}>
                    {ord.paymentStatus}
                  </span>
                </td>
                <td>
                  <button
                    className="sg-btn-primary sm"
                    onClick={() => setSelectedOrder(ord)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}