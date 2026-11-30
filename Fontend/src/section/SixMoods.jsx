import React from 'react';
import './SixMoods.css';

const MOODS_DATA = [
  {
    title: 'Banarasi Saree',
    subtitle: 'Royal Silk Weaves',
    image: '/assets/mood/banarasi.jpg', // আপনার ফাইলের এক্সটেনশন .jpeg / .png / .webp হলে এখানে তা বদলে দিন
  },
  {
    title: 'Kanchipuram Saree',
    subtitle: 'Temple Gold Borders',
    image: '/assets/mood/kanchipuram.jpg',
  },
  {
    title: 'Jamdani Saree',
    subtitle: 'Dhakai Handloom Art',
    image: '/assets/mood/jamdani.jpg',
  },
  {
    title: 'Paithani Saree',
    subtitle: 'Peacock Motif Heritage',
    image: '/assets/mood/paithani.jpg',
  },
  {
    title: 'Chanderi Saree',
    subtitle: 'Sheer Gossamer Glow',
    image: '/assets/mood/chanderi.jpg',
  },
  {
    title: 'Georgette Saree',
    subtitle: 'Fluid Festive Drapes',
    image: '/assets/mood/georgette.jpg',
  },
];

export default function SixMoods({ onSelectCategory }) {
  return (
    <section className="sg-moods-section">
      <div className="sg-moods-header">
        <span className="sg-moods-kicker">CURATED HERITAGE</span>
        <h2 className="sg-moods-title">SIX MOODS.</h2>
        <p className="sg-moods-sub">Select a weave to explore our exclusive collection</p>
      </div>

      <div className="sg-moods-grid">
        {MOODS_DATA.map((mood) => (
          <div
            key={mood.title}
            className="sg-mood-card"
            onClick={() => onSelectCategory(mood.title)}
          >
            <div className="sg-mood-arch">
              <img src={mood.image} alt={mood.title} />
              <div className="sg-mood-overlay"></div>
              <div className="sg-mood-label">
                <h3>{mood.title}</h3>
                <span>{mood.subtitle}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}