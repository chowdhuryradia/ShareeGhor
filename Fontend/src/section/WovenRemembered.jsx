import React, { useEffect, useRef } from 'react';
import './WovenRemembered.css';

const WOVEN_COLLECTIONS = [
  {
    id: 1,
    title: 'Tussar Georgette Zari',
    subtitle: 'Handloom Heritage',
    category: 'Tussar Georgette Zari',
    image: '/assets/woven/tussar.jpg',
    fallback: '/assets/moods/georgette.jpg',
  },
  {
    id: 2,
    title: 'Pure Dhoopchhaya Paithani',
    subtitle: 'Maharashtrian Craft',
    category: 'Pure Dhoopchhaya Paithani',
    image: '/assets/woven/paithani.jpg',
    fallback: '/assets/moods/paithani.jpg',
  },
  {
    id: 3,
    title: 'Kanchipuram Temple Silk',
    subtitle: 'South Indian Royalty',
    category: 'Kanchipuram Temple Silk',
    image: '/assets/woven/kanchipuram.jpg',
    fallback: '/assets/moods/kanchipuram.jpg',
  },
  {
    id: 4,
    title: 'Banarasi Maroon Brocade',
    subtitle: 'Varanasi Gold Zari',
    category: 'Banarasi Maroon Brocade',
    image: '/assets/woven/banarasi.jpg',
    fallback: '/assets/moods/banarasi.jpg',
  },
  {
    id: 5,
    title: 'Dhakai Muslin Jamdani',
    subtitle: 'Fine Handloom Art',
    category: 'Dhakai Muslin Jamdani',
    image: '/assets/woven/jamdani.jpg',
    fallback: '/assets/moods/jamdani.jpg',
  },
  {
    id: 6,
    title: 'Patola Double Ikat',
    subtitle: 'Royal Heritage Weave',
    category: 'Patola Double Ikat',
    image: '/assets/woven/patola.jpg',
    fallback: '/assets/moods/chanderi.jpg',
  },
];

export default function WovenRemembered({ onSelectCategory }) {
  const stageRef = useRef(null);
  const cardsRef = useRef([]);
  const isPausedRef = useRef(false);

  // অসীম লুপের জন্য ১২টি কার্ড (৬টি x ২)
  const items = [...WOVEN_COLLECTIONS, ...WOVEN_COLLECTIONS];

  useEffect(() => {
    let animationFrameId;
    let offset = 0;
    const cardSpacing = 290; // কার্ডের প্রস্থ + গ্যাপ
    const totalWidth = items.length * cardSpacing;

    const animateArc = () => {
      if (!isPausedRef.current) {
        offset -= 1.35; // ভিডিওর মতো মসৃণ গতিতে বামদিকে স্লাইড হবে
        if (Math.abs(offset) >= totalWidth / 2) {
          offset = 0;
        }
      }

      const stageWidth = stageRef.current ? stageRef.current.offsetWidth : window.innerWidth;
      const centerX = stageWidth / 2;

      cardsRef.current.forEach((card, index) => {
        if (!card) return;

        // প্রতিটি কার্ডের বর্তমান অনুভূমিক অবস্থান (X)
        let x = index * cardSpacing + offset;
        while (x < -cardSpacing * 1.5) x += totalWidth;
        while (x > totalWidth - cardSpacing * 1.5) x -= totalWidth;

        // স্ক্রিনের কেন্দ্র থেকে কার্ডটির দূরত্ব অনুযায়ী বাঁকানো আর্ক (Curved Arc) হিসাব
        const cardCenter = x + 132;
        const distFromCenter = cardCenter - centerX;
        const normalized = distFromCenter / (stageWidth * 0.52);

        const translateY = Math.pow(normalized, 2) * 58; // দুই পাশের কার্ড নিচে বাঁকা হয়ে নামবে
        const rotateZ = normalized * 11.5; // ভিডিওর মতো হালকা কোণাকুণি হেলে থাকবে
        const scale = Math.max(0.88, 1 - Math.abs(normalized) * 0.08);

        card.style.transform = `translate3d(${x}px, ${translateY}px, 0) rotate(${rotateZ}deg) scale(${scale})`;
      });

      animationFrameId = requestAnimationFrame(animateArc);
    };

    animationFrameId = requestAnimationFrame(animateArc);
    return () => cancelAnimationFrame(animationFrameId);
  }, [items.length]);

  return (
    <section className="sg-woven-section">
      <div className="sg-woven-top">
        <div className="sg-woven-heading-box">
          <span className="sg-woven-kicker">THE CRAFT &amp; HERITAGE</span>
          <h2 className="sg-woven-title">
            Woven to Be <span>Remembered</span>
          </h2>
          <p className="sg-woven-desc">
            Every weave tells a story of patience, mastery and timeless artistry passed down through generations.
          </p>
        </div>

        <button
          type="button"
          className="sg-woven-explore-btn"
          onClick={() => onSelectCategory('Tussar Georgette Zari')}
        >
          Explore the Collection <span>→</span>
        </button>
      </div>

      <div
        className="sg-woven-arc-stage"
        ref={stageRef}
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
        }}
      >
        {items.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            ref={(el) => {
              cardsRef.current[idx] = el;
            }}
            className="sg-woven-arc-card"
            onClick={() => onSelectCategory(item.category)}
          >
            <img
              src={item.image}
              alt={item.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = item.fallback;
              }}
            />
            <div className="sg-woven-card-gradient"></div>
            <div className="sg-woven-card-content">
              <h3>{item.title}</h3>
              <p>{item.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}