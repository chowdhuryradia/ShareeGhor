import React from 'react';
import './ExtraPages.css';

export default function AboutPage({ onBackHome }) {
  return (
    <div className="sg-extra-page">
      <div className="sg-extra-topbar">
        <button type="button" className="sg-extra-back" onClick={onBackHome}>
          ← Back to Home
        </button>
        <span className="sg-extra-crumb">
          HOME / <strong>ABOUT US</strong>
        </span>
      </div>

      <div className="sg-extra-hero">
        <span className="sg-extra-kicker">OUR HERITAGE & STORY</span>
        <h1>About ShareeGhor</h1>
        <p>
          Preserving centuries-old Bengali and South Asian handloom artistry
          with quiet luxury and modern grace.
        </p>
      </div>

      <div className="sg-about-split">
        <div className="sg-about-image">
          <img
            src="/assets/images/curtain.jpg"
            onError={(e) => {
              e.currentTarget.src = '/assets/images/Bridal-Lehengas.jpg';
            }}
            alt="ShareeGhor Craftsmanship"
          />
        </div>

        <div className="sg-about-story">
          <h2>Woven With Soul, Crafted For Generations</h2>
          <p>
            Founded with a deep reverence for indigenous weaving clusters,
            <strong> ShareeGhor</strong> brings authentic Dhakai Muslin
            Jamdani, pure Katan Banarasi, Kanchipuram temple silks, and heirloom
            bridal drapes directly from master artisans to discerning wardrobes.
          </p>
          <p>
            Every saree in our archive is individually inspected for thread
            purity, hand-twisted zari authenticity, and fluid drape—ensuring
            that every piece you wear becomes a cherished family heirloom.
          </p>

          <div className="sg-about-stats">
            <div>
              <strong>100%</strong>
              <span>Authentic Handloom</span>
            </div>
            <div>
              <strong>150+</strong>
              <span>Master Weavers</span>
            </div>
            <div>
              <strong>10,000+</strong>
              <span>Happy Brides & Patrons</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}