import React, { useState } from 'react';

export default function StockPosSection({ apiBase, activeTab, products, onReload, notify }) {
  const [stockForm, setStockForm] = useState({ productId: '', addQty: 10, unitCost: 3500 });
  const [posCart, setPosCart] = useState([]);
  const [posCustomer, setPosCustomer] = useState({ name: '', phone: '' });

  if (activeTab === 'stock') {
    return (
      <div className="sg-two-col">
        <div className="sg-card-box">
          <h3>Current Stock Overview</h3>
          <table className="sg-table">
            <thead>
              <tr>
                <th>SAREE</th>
                <th>CATEGORY</th>
                <th>STOCK</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td><strong>{p.stock} pcs</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sg-card-box">
          <h3>+ Add Stock & Record Expense</h3>
          <form
            className="sg-admin-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!stockForm.productId) return;
              await fetch(`${apiBase}/stock/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(stockForm),
              });
              onReload();
              notify('Stock updated & expense recorded!');
            }}
          >
            <label>Select Saree</label>
            <select
              value={stockForm.productId}
              onChange={(e) => setStockForm({ ...stockForm, productId: e.target.value })}
              required
            >
              <option value="">-- Choose a Saree --</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} (Current: {p.stock})
                </option>
              ))}
            </select>

            <label>Quantity to Add</label>
            <input
              type="number"
              value={stockForm.addQty}
              onChange={(e) => setStockForm({ ...stockForm, addQty: e.target.value })}
              required
            />

            <label>Cost Price per Unit (৳)</label>
            <input
              type="number"
              value={stockForm.unitCost}
              onChange={(e) => setStockForm({ ...stockForm, unitCost: e.target.value })}
              required
            />

            <p className="sg-cost-preview">
              Total Purchase Cost:{' '}
              <strong>
                ৳{(Number(stockForm.addQty) * Number(stockForm.unitCost)).toLocaleString()}
              </strong>
            </p>

            <button type="submit" className="sg-btn-primary">
              ✔ Add Stock & Record Expense
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="sg-two-col">
      <div className="sg-card-box">
        <h3>Select Sarees for Showroom Sale</h3>
        <div className="sg-pos-grid">
          {products.map((p) => (
            <div
              key={p._id}
              className="sg-pos-item"
              onClick={() => {
                const exists = posCart.find((i) => i.productId === p._id);
                if (exists) {
                  setPosCart(
                    posCart.map((i) =>
                      i.productId === p._id ? { ...i, quantity: i.quantity + 1 } : i
                    )
                  );
                } else {
                  setPosCart([
                    ...posCart,
                    { productId: p._id, name: p.name, price: p.price, quantity: 1 },
                  ]);
                }
              }}
            >
              <img src={p.image} alt={p.name} />
              <strong>{p.name}</strong>
              <span>৳{Number(p.price).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sg-card-box">
        <h3>New POS Sale</h3>
        <div className="sg-admin-form">
          <input
            type="text"
            placeholder="Customer Name (Optional)"
            value={posCustomer.name}
            onChange={(e) => setPosCustomer({ ...posCustomer, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Customer Phone (Optional)"
            value={posCustomer.phone}
            onChange={(e) => setPosCustomer({ ...posCustomer, phone: e.target.value })}
          />
        </div>

        {posCart.map((item) => (
          <div key={item.productId} className="sg-summary-line">
            <span>{item.name} × {item.quantity}</span>
            <strong>৳{(item.price * item.quantity).toLocaleString()}</strong>
          </div>
        ))}

        <div className="sg-summary-line total">
          <span>Total</span>
          <strong>
            ৳{posCart.reduce((s, i) => s + i.price * i.quantity, 0).toLocaleString()}
          </strong>
        </div>

        <button
          className="sg-btn-primary full"
          disabled={posCart.length === 0}
          onClick={async () => {
            const totalAmount = posCart.reduce((s, i) => s + i.price * i.quantity, 0);
            await fetch(`${apiBase}/pos-sale`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerName: posCustomer.name,
                customerPhone: posCustomer.phone,
                items: posCart,
                totalAmount,
              }),
            });
            setPosCart([]);
            setPosCustomer({ name: '', phone: '' });
            onReload();
            notify('POS Sale completed!');
          }}
        >
          ✔ Complete Sale
        </button>
      </div>
    </div>
  );
} 