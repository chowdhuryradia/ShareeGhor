import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Navbar';
import SixMoods from './SixMoods';
import WovenRemembered from './WovenRemembered';
import WorthTheHype from './WorthTheHype';
import CategoryPage from './CategoryPage';
import Auth from './Auth';
import AccountPage from './AccountPage';
import CartPage from './CartPage';
import BlogPage from './BlogPage';
import ContactPage from './ContactPage';
import AboutPage from './AboutPage';
import './Home.css';

export default function Home() {
  const [activePage, setActivePage] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('Banarasi Saree');
  const [redirectMessage, setRedirectMessage] = useState('');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  useEffect(() => {
    window.history.replaceState({ page: 'home', category: 'Banarasi Saree' }, '', '/');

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

  // ShurjoPay থেকে পেমেন্ট শেষে রিডাইরেক্ট হয়ে ফিরে এলে ভেরিফাই করা
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isVerify = params.get('sp_verify');
    const isCancel = params.get('sp_cancel');
    const spOrderId = params.get('order_id');

    if (isVerify === 'true' && spOrderId) {
      fetch('http://localhost:5000/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ order_id: spOrderId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setPaymentReceipt({
              status: 'success',
              orderId: data.order?.merchantOrderId || spOrderId,
              trxId: data.order?.bankTrxId || 'SP-VERIFIED',
              method: data.order?.paymentMethod || 'ShurjoPay',
              amount: data.order?.totalAmount,
            });
            setCart([]);
          } else {
            setPaymentReceipt({
              status: 'failed',
              message: data.message || 'Payment could not be verified.',
            });
          }
          window.history.replaceState({ page: 'home' }, '', '/');
        })
        .catch(() => {
          window.history.replaceState({ page: 'home' }, '', '/');
        });
    } else if (isCancel === 'true') {
      setPaymentReceipt({
        status: 'failed',
        message: 'Payment was cancelled.',
      });
      window.history.replaceState({ page: 'home' }, '', '/');
    }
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
    window.history.pushState({ page: 'home', category: selectedCategory }, '', '/');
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
    const savedUser = localStorage.getItem('shareeghor_user');
    if (!user && !savedUser) {
      goToPage('auth', selectedCategory, 'Please sign in first to add sarees to your cart.');
      return false;
    }

    const prodId = String(product.id || product._id || product.productId);

    // তাৎক্ষণিক UI আপডেট (Optimistic Update)
    setCart((prev) => {
      const exists = prev.find((item) => String(item.productId || item._id) === prodId);
      if (exists) {
        return prev.map((item) =>
          String(item.productId || item._id) === prodId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: prodId,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          quantity: 1,
        },
      ];
    });

    try {
      const res = await fetch('http://localhost:5000/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          productId: prodId,
          name: product.name,
          price: product.price,
          image: product.image,
        }),
      });
      if (res.ok) {
        const updatedCart = await res.json();
        setCart(updatedCart);
        return true;
      } else if (res.status === 401) {
        goToPage('auth', selectedCategory, 'Please sign in first to add sarees to your cart.');
        return false;
      }
    } catch (err) {
      console.error(err);
    }
    return true;
  };

  // ওয়েবসাইটের যেকোনো সেকশন থেকে আসা ADD TO CART বা Contact রিকোয়েস্টে লগইন চেক
  const latestAddToCartRef = useRef(handleAddToCart);
  latestAddToCartRef.current = handleAddToCart;

  useEffect(() => {
    const onExternalAdd = (e) => {
      if (!e.detail) return;
      const savedUser = localStorage.getItem('shareeghor_user');
      if (!savedUser) {
        goToPage(
          'auth',
          selectedCategory,
          e.detail.redirectMessage || 'Please sign in first to add sarees to your cart.'
        );
        return;
      }
      latestAddToCartRef.current(e.detail);
    };
    window.addEventListener('shareeghor-add-to-cart', onExternalAdd);
    return () => window.removeEventListener('shareeghor-add-to-cart', onExternalAdd);
  }, [selectedCategory]);

  // Footer থেকে 'Dhakai Muslin Jamdani' ক্লিক করলে CategoryPage ওপেন করা
  useEffect(() => {
    const onOpenCategoryPage = (e) => {
      if (e.detail) {
        goToPage('category', e.detail);
      }
    };
    window.addEventListener('shareeghor-open-category-page', onOpenCategoryPage);
    return () =>
      window.removeEventListener('shareeghor-open-category-page', onOpenCategoryPage);
  }, []);

  // Navbar সার্চ ইভেন্ট লিসেনার
  useEffect(() => {
    const onSearchSarees = (e) => {
      if (e.detail) {
        goToPage('category', `Search: ${e.detail}`);
      }
    };
    window.addEventListener('shareeghor-search-sarees', onSearchSarees);
    return () =>
      window.removeEventListener('shareeghor-search-sarees', onSearchSarees);
  }, []);

  const handleUpdateQty = async (productId, action) => {
    const targetId = String(productId);

    // ক্লিক করার সাথে সাথে ০ সেকেন্ডে সংখ্যা বাড়বে/কমবে
    setCart((prev) =>
      prev
        .map((item) => {
          if (String(item.productId || item._id) !== targetId) return item;
          const nextQty = action === 'inc' ? item.quantity + 1 : item.quantity - 1;
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        })
        .filter(Boolean)
    );

    try {
      const res = await fetch('http://localhost:5000/api/cart/quantity', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId: targetId, action }),
      });
      if (res.ok) {
        setCart(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    const targetId = String(productId);

    // ক্লিক করার সাথে সাথে ০ সেকেন্ডে রিমুভ হবে
    setCart((prev) =>
      prev.filter((item) => String(item.productId || item._id) !== targetId)
    );

    try {
      const res = await fetch(`http://localhost:5000/api/cart/remove/${targetId}`, {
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
    setActivePage('home');
    window.history.replaceState({ page: 'home', category: selectedCategory }, '', '/');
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
        user={user}
        onBackHome={goHome}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={() => setCart([])}
      />
    );
  }

  if (activePage === 'blog') {
    return <BlogPage onBackHome={goHome} />;
  }

  if (activePage === 'contact') {
    return <ContactPage onBackHome={goHome} />;
  }

  if (activePage === 'about') {
    return <AboutPage onBackHome={goHome} />;
  }

  return (
    <>
      {paymentReceipt && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 5, 8, 0.72)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#fffaf3',
              color: '#241215',
              padding: '32px',
              borderRadius: '14px',
              maxWidth: '420px',
              width: '100%',
              textAlign: 'center',
              border: '2px solid #d4af37',
            }}
          >
            {paymentReceipt.status === 'success' ? (
              <>
                <div style={{ fontSize: '2.5rem', color: '#1fa855' }}>✔</div>
                <h2 style={{ fontFamily: 'Georgia, serif', margin: '8px 0' }}>
                  Payment Successful!
                </h2>
                <p style={{ fontSize: '0.9rem', color: '#5c4749' }}>
                  Thank you for shopping with ShareeGhor. Your order has been confirmed.
                </p>
                <div
                  style={{
                    background: '#f5ede3',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    textAlign: 'left',
                    margin: '14px 0',
                  }}
                >
                  <div>
                    <strong>Order ID:</strong> {paymentReceipt.orderId}
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {paymentReceipt.method}
                  </div>
                  <div>
                    <strong>Transaction ID:</strong> {paymentReceipt.trxId}
                  </div>
                  {paymentReceipt.amount && (
                    <div>
                      <strong>Paid Amount:</strong> Tk.{' '}
                      {Number(paymentReceipt.amount).toLocaleString()}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '2.5rem', color: '#b91c1c' }}>✕</div>
                <h2 style={{ fontFamily: 'Georgia, serif', margin: '8px 0' }}>
                  Payment Incomplete
                </h2>
                <p style={{ fontSize: '0.9rem', color: '#5c4749' }}>
                  {paymentReceipt.message}
                </p>
              </>
            )}

            <button
              type="button"
              onClick={() => setPaymentReceipt(null)}
              style={{
                background: '#4e0c18',
                color: '#fff7eb',
                border: 'none',
                padding: '10px 24px',
                borderRadius: '999px',
                fontWeight: 600,
                cursor: 'pointer',
                marginTop: '8px',
              }}
            >
              Continue to ShareeGhor
            </button>
          </div>
        </div>
      )}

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
          onSearch={(query) => goToPage('category', `Search: ${query}`)}
        />

        <div className="home-center-content">
          <span className="gold-badge-tag">EXQUISITE HERITAGE COLLECTION</span>
          <h1>Step Into The Elegance</h1>
          <p>Discover handloom Banarasi, pure silk, and royal bridal weaves tailored for your timeless grace.</p>
        </div>
      </div>

      <div id="six-moods-section">
        <SixMoods onSelectCategory={handleSelectCategory} />
      </div>
      <WovenRemembered onSelectCategory={handleSelectCategory} />
      <WorthTheHype onAddToCart={handleAddToCart} />
    </>
  );
}