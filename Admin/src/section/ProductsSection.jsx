import React, { useState } from 'react';

const CATEGORIES = [
  // Main Navigation & Showcase Categories
  { id: 'new-in', label: 'New In' },
  { id: 'party-saree', label: 'Party Saree' },
  { id: 'silk', label: 'Silk' },
  { id: 'georgette', label: 'Georgette' },
  { id: 'bridal', label: 'Bridal Collection' },
  { id: 'best-sellers', label: 'Best Sellers' },
  { id: 'new-drop-2026', label: 'New Drop 2026 (Change Look)' },
  { id: 'shareeghor-archive', label: 'ShareeGhor Archive' },

  // Detailed Saree Types (Category Filter Sidebar)
  { id: 'Banarasi Saree', label: 'Banarasi Saree' },
  { id: 'Kanchipuram Saree', label: 'Kanchipuram Saree' },
  { id: 'Jamdani Saree', label: 'Jamdani Saree' },
  { id: 'Paithani Saree', label: 'Paithani Saree' },
  { id: 'Chanderi Saree', label: 'Chanderi Saree' },
  { id: 'Georgette Saree', label: 'Georgette Saree' },
  { id: 'Tussar Georgette Zari', label: 'Tussar Georgette Zari' },
  { id: 'Pure Dhoopchhaya Paithani', label: 'Pure Dhoopchhaya Paithani' },
  { id: 'Kanchipuram Temple Silk', label: 'Kanchipuram Temple Silk' },
  { id: 'Banarasi Maroon Brocade', label: 'Banarasi Maroon Brocade' },
  { id: 'Dhakai Muslin Jamdani', label: 'Dhakai Muslin Jamdani' },
  { id: 'Patola Double Ikat', label: 'Patola Double Ikat' },
];

export default function ProductsSection({
  apiBase,
  activeTab,
  setActiveTab,
  products,
  onReload,
  notify,
}) {
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'new-in',
    price: '',
    oldPrice: '',
    stock: 15,
    image: '',
    description: '',
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  if (activeTab === 'add-product') {
    return (
      <div className="sg-card-box narrow">
        <h2>Add New Saree to ShareeGhor</h2>
        <form
          className="sg-admin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newProduct.image) {
              alert('Please upload a saree image or enter an image URL.');
              return;
            }
            const res = await fetch(`${apiBase}/products`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newProduct),
            });
            if (res.ok) {
              setNewProduct({
                name: '',
                category: 'new-in',
                price: '',
                oldPrice: '',
                stock: 15,
                image: '',
                description: '',
              });
              onReload();
              setActiveTab('products');
              notify('New Saree published successfully!');
            } else {
              notify('Failed to publish saree. Check image size or server.');
            }
          }}
        >
          <label>Saree Name *</label>
          <input
            type="text"
            placeholder="e.g., Royal Crimson Katan Banarasi"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            required
          />

          <label>Category *</label>
          <select
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <div className="sg-form-row">
            <div>
              <label>Sale Price (৳) *</label>
              <input
                type="number"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label>Original Price (৳)</label>
              <input
                type="number"
                value={newProduct.oldPrice}
                onChange={(e) => setNewProduct({ ...newProduct, oldPrice: e.target.value })}
              />
            </div>
            <div>
              <label>Initial Stock *</label>
              <input
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                required
              />
            </div>
          </div>

          <label>Upload Saree Image (from PC) *</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} />

          <label>Or Image URL / Path</label>
          <input
            type="text"
            placeholder="https://... or /assets/images/..."
            value={newProduct.image}
            onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
          />

          {newProduct.image && (
            <div style={{ margin: '8px 0 14px' }}>
              <img
                src={newProduct.image}
                alt="Preview"
                style={{
                  width: '90px',
                  height: '115px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                }}
              />
            </div>
          )}

          <label>Description</label>
          <textarea
            rows="3"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
          />

          <button type="submit" className="sg-btn-primary">
            Save & Publish Saree
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="sg-page-head">
        <h1>All Sarees ({products.length})</h1>
        <button className="sg-btn-primary" onClick={() => setActiveTab('add-product')}>
          + Add New Saree
        </button>
      </div>

      <div className="sg-card-box">
        <table className="sg-table">
          <thead>
            <tr>
              <th>IMAGE</th>
              <th>SAREE NAME</th>
              <th>CATEGORY</th>
              <th>PRICE</th>
              <th>STOCK</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>
                  <img src={p.image} alt={p.name} className="sg-thumb" />
                </td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>৳{Number(p.price).toLocaleString()}</td>
                <td>
                  <span className={`sg-badge ${p.stock <= 3 ? 'cancelled' : 'paid'}`}>
                    {p.stock} In Stock
                  </span>
                </td>
                <td>
                  <button
                    className="sg-btn-danger sm"
                    onClick={async () => {
                      await fetch(`${apiBase}/products/${p._id}`, { method: 'DELETE' });
                      onReload();
                      notify('Saree deleted');
                    }}
                  >
                    Delete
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