import React, { useState, useEffect } from 'react';
import './SareeCurtain.css';

export default function SareeCurtain() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);

  useEffect(() => {
    const openTimer = setTimeout(() => {
      setIsOpen(true);
    }, 1200);

    const removeTimer = setTimeout(() => {
      setIsRemoved(true);
    }, 2600);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (isRemoved) return null;

  return (
    <div className={`saree-curtain ${isOpen ? 'slide-out' : ''}`}>
      <div className="saree-fabric">
        <img 
          src="/assets/backgrounds/saree.jpg" 
          alt="Saree Texture" 
          className="saree-bg-img" 
        />
        <div className="saree-overlay"></div>

        <div className="curtain-brand">
          <div className="logo-badge">
            {/* logo */}
            <img 
              src="/assets/images/logo.png" 
              alt="ShareeGhor Logo" 
              className="curtain-logo"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <h1>ShareeGhor</h1>
            <p>A Touch of Pure Heritage</p>
          </div>
        </div>
      </div>
    </div>
  );
}