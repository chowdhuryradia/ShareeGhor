import React, { useState } from 'react';
import './Auth.css';

const CATEGORIES = [
  'Banarasi Saree',
  'Kanchipuram Saree',
  'Jamdani Saree',
  'Paithani Saree',
  'Chanderi Saree',
  'Georgette Saree',
];

export default function UploadSareePage({ onBack, onUploadSuccess }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setError('Please select a saree photo from your computer');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('category', category);
    formData.append('price', price);
    if (originalPrice) formData.append('originalPrice', originalPrice);
    formData.append('image', imageFile);

    try {
      const res = await fetch('http://localhost:5000/api/products/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      onUploadSuccess(category);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sg-full-page">
      <div className="sg-page-topbar">
        <button type="button" className="sg-back-btn" onClick={onBack}>
          ← Back
        </button>
      </div>

      <div className="sg-auth-container">
        <div className="sg-auth-card">
          <div className="sg-auth-header">
            <span className="sg-auth-subtitle">ADMIN STUDIO</span>
            <h2>Upload New Saree</h2>
          </div>

          {error && <div className="sg-auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="sg-auth-form">
            <div className="sg-input-group">
              <label>Saree Name *</label>
              <input
                type="text"
                placeholder="e.g. Royal Crimson Katan Banarasi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="sg-input-group">
              <label>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  padding: '12px',
                  background: '#0a0203',
                  color: '#fff',
                  border: '1px solid rgba(247, 208, 112, 0.3)',
                  borderRadius: '6px',
                }}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="sg-input-group">
              <label>Selling Price (৳) *</label>
              <input
                type="number"
                placeholder="8500"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="sg-input-group">
              <label>Old Price (Optional)</label>
              <input
                type="number"
                placeholder="10000"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
            </div>

            <div className="sg-input-group">
              <label>Saree Photo *</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                required
              />
            </div>

            <button type="submit" className="sg-auth-submit" disabled={loading}>
              {loading ? 'UPLOADING...' : 'PUBLISH SAREE'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}