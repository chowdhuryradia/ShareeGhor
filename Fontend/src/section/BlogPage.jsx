import React, { useState } from 'react';
import './ExtraPages.css';

const BLOG_POSTS = [
  {
    id: 'b-1',
    date: 'NOVEMBER 28, 2026',
    category: 'HERITAGE WEAVES',
    title: 'The Timeless Art of Dhakai Muslin Jamdani',
    excerpt:
      'Discover how master weavers in Sonargaon spend months crafting intricate geometric and floral motifs on gossamer-fine handloom threads.',
    content:
      'Dhakai Jamdani is recognized by UNESCO as an Intangible Cultural Heritage of Humanity. Each motif is woven directly onto the loom by hand using supplementary weft techniques—requiring extraordinary patience, rhythm, and generational skill passed down through artisan families.',
    image: '/assets/woven/jamdani.jpg',
    fallback: '/assets/images/ivory.jpg',
  },
  {
    id: 'b-2',
    date: 'NOVEMBER 19, 2026',
    category: 'BRIDAL COUTURE',
    title: 'Choosing the Perfect Katan Banarasi for Your Wedding',
    excerpt:
      'From deep bridal crimson to antique gold zari work—a complete styling and fabric guide for modern South Asian brides.',
    content:
      'A pure Katan Banarasi saree carries unmatched regal weight and natural silk luster. When selecting your bridal drape, look for pure mulberry silk warp, hand-twisted zari borders, and balanced pallu motifs that photograph effortlessly under warm wedding lights.',
    image: '/assets/images/Bridal-Lehengas.jpg',
    fallback: '/assets/images/curtain.jpg',
  },
  {
    id: 'b-3',
    date: 'NOVEMBER 10, 2026',
    category: 'SAREE CARE',
    title: 'How to Preserve Heirloom Silk & Zari Sarees for Decades',
    excerpt:
      'Simple folding, muslin wrapping, and airing rituals that keep pure silk lustrous and prevent zari tarnishing.',
    content:
      'Always wrap pure silk and Banarasi sarees individually in breathable unbleached cotton or muslin cloth rather than plastic covers. Refold them every three months along different creases and air them in indirect shade twice a year.',
    image: '/assets/images/pink.jpg',
    fallback: '/assets/images/Royel.jpeg',
  },
];

export default function BlogPage({ onBackHome }) {
  const [selectedPost, setSelectedPost] = useState(null);

  if (selectedPost) {
    return (
      <div className="sg-extra-page">
        <div className="sg-extra-topbar">
          <button
            type="button"
            className="sg-extra-back"
            onClick={() => setSelectedPost(null)}
          >
            ← Back to All Articles
          </button>
          <span className="sg-extra-crumb">
            HOME / BLOG / <strong>{selectedPost.category}</strong>
          </span>
        </div>

        <article className="sg-blog-article">
          <span className="sg-extra-kicker">
            {selectedPost.category} • {selectedPost.date}
          </span>
          <h1>{selectedPost.title}</h1>
          <div className="sg-blog-hero-img">
            <img
              src={selectedPost.image}
              onError={(e) => {
                e.currentTarget.src = selectedPost.fallback;
              }}
              alt={selectedPost.title}
            />
          </div>
          <p className="sg-blog-lead">{selectedPost.excerpt}</p>
          <p className="sg-blog-body">{selectedPost.content}</p>
        </article>
      </div>
    );
  }

  return (
    <div className="sg-extra-page">
      <div className="sg-extra-topbar">
        <button type="button" className="sg-extra-back" onClick={onBackHome}>
          ← Back to Home
        </button>
        <span className="sg-extra-crumb">
          HOME / <strong>JOURNAL & BLOG</strong>
        </span>
      </div>

      <div className="sg-extra-hero">
        <span className="sg-extra-kicker">SHAREEGHOR CHRONICLES</span>
        <h1>Stories Behind The Loom</h1>
        <p>
          Explore handloom heritage, bridal styling notes, and timeless saree
          preservation guides.
        </p>
      </div>

      <div className="sg-blog-grid">
        {BLOG_POSTS.map((post) => (
          <div
            key={post.id}
            className="sg-blog-card"
            onClick={() => setSelectedPost(post)}
          >
            <div className="sg-blog-card-img">
              <img
                src={post.image}
                onError={(e) => {
                  e.currentTarget.src = post.fallback;
                }}
                alt={post.title}
              />
            </div>
            <div className="sg-blog-card-body">
              <span className="sg-blog-meta">
                {post.category} • {post.date}
              </span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <span className="sg-blog-readmore">Read Full Story →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}