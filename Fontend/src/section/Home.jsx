import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import SixMoods from './SixMoods';
import WovenRemembered from './WovenRemembered';
import WorthTheHype from './WorthTheHype';
import CategoryPage from './CategoryPage';
import Auth from './Auth';
import AccountPage from './AccountPage';
import CartPage from './CartPage';
import './Home.css';

export default function Home() {
  const [activePage, setActivePage] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('Banarasi Saree');
  const [redirectMessage, setRedirectMessage] = useState('');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    // প্রথমবার লোড হলে ব্রাউজার হিস্ট্রিতে হোম পেজ সেট করা
    window.history.replaceState({ page: 'home', category: 'Banarasi Saree' }, '');

    // ব্রাউজারের বা ফোনের Back বাটন চাপলে আগের পেজে ফেরত যাওয়া
    const handlePopState = (event) => {
      if (event.state && event.state.page) {
        setActivePage(event.state.page);
        if (event.state.category) {
          setSelectedCategory(event.state.category);
        }
      } else {
        setActivePage('home');
      }
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePopState);

    const savedUser = localStorage.getItem('shareeghor_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      fetchCart();
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const goToPage = (page, category = selectedCategory, message = '') => {
    setRedirectMessage(message);
    setSelectedCategory(category);
    setActivePage(page);
    window.history.pushState({ page, category }, '');
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    setActivePage('home');
    window.history.pushState({ page: 'home', category: selectedCategory }, '');
  };

  const fetchCart = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/cart', {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleNavigate = (page, message = '') => {
    goToPage(page, selectedCategory, message);
  };

  const handleSelectCategory = (categoryName) => {
    goToPage('category', categoryName);
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      goToPage('auth', selectedCategory, 'Please sign in first to add sarees to your cart.');
      return false;
    }

    try {
      const res = await fetch('http://localhost:5000/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
        }),
      });
      if (res.ok) {
        const updatedCart = await res.json();
        setCart(updatedCart);
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  const handleUpdateQty = async (productId, action) => {
    try {
      const res = await fetch('http://localhost:5000/api/cart/quantity', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId, action }),
      });
      if (res.ok) {
        setCart(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/cart/remove/${productId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setCart(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem('shareeghor_user');
    setUser(null);
    setCart([]);
    goHome();
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (activePage === 'category') {
    return (
      <CategoryPage
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => goToPage('category', cat)}
        onBackHome={goHome}
        onAddToCart={handleAddToCart}
        onOpenCart={() => {
          if (user) goToPage('cart');
          else goToPage('auth', selectedCategory, 'Please sign in to view your cart.');
        }}
        cartCount={totalCartItems}
      />
    );
  }

  if (activePage === 'auth') {
    return (
      <Auth
        redirectMessage={redirectMessage}
        onBackHome={goHome}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          fetchCart();
          goToPage('account');
        }}
      />
    );
  }

  if (activePage === 'account' && user) {
    return (
      <AccountPage
        user={user}
        cartCount={totalCartItems}
        onBackHome={goHome}
        onOpenCart={() => goToPage('cart')}
        onLogout={handleLogout}
      />
    );
  }

  if (activePage === 'cart' && user) {
    return (
      <CartPage
        cart={cart}
        onBackHome={goHome}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
      />
    );
  }

  return (
    <>
      <div className="home-hero-container" id="home">
        <img
          src="/assets/backgrounds/shop.jpg"
          alt="ShareeGhor Interior"
          className="home-bg-image"
        />
        <div className="home-bg-overlay"></div>

        <Navbar
          user={user}
          cartCount={totalCartItems}
          onNavigate={handleNavigate}
        />

        <div className="home-center-content">
          <span className="gold-badge-tag">EXQUISITE HERITAGE COLLECTION</span>
          <h1>Step Into The Elegance</h1>
          <p>Discover handloom Banarasi, pure silk, and royal bridal weaves tailored for your timeless grace.</p>
        </div>
      </div>

      <SixMoods onSelectCategory={handleSelectCategory} />
      <WovenRemembered onSelectCategory={handleSelectCategory} />
      <WorthTheHype onAddToCart={handleAddToCart} />
    </>
  );
}
   