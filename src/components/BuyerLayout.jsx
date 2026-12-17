
import { useEffect, useState, useCallback } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import ApiUrl from '../constants/ApiUrl';

export default function BuyerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [loadingCart, setLoadingCart] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('bmart_current_user') || 'null'
      );
    } catch {
      return null;
    }
  });

  const isBuyer = currentUser?.role === 'buyer';

  // ==========================================
  // FETCH CART COUNT FROM BACKEND
  // ==========================================
  const fetchCartCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('bmart_token');

      const user = JSON.parse(
        localStorage.getItem('bmart_current_user') || 'null'
      );

      if (!token || user?.role !== 'buyer') {
        setCartCount(0);
        return;
      }

      setLoadingCart(true);

      const response = await fetch(ApiUrl.CART_COUNT, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to fetch cart count.'
        );
      }

      setCartCount(Number(data.cartCount || 0));

    } catch (error) {
      console.error('Buyer cart count error:', error);

    } finally {
      setLoadingCart(false);
    }
  }, []);

  // ==========================================
  // REFRESH USER AND CART COUNT
  // ==========================================
  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('bmart_current_user') || 'null'
      );

      setCurrentUser(user);

      if (user?.role === 'buyer') {
        fetchCartCount();
      } else {
        setCartCount(0);
      }

    } catch (error) {
      console.error('Buyer session error:', error);
      setCurrentUser(null);
      setCartCount(0);
    }
  }, [location.pathname, fetchCartCount]);

  // ==========================================
  // LISTEN FOR CART UPDATES
  // ==========================================
  useEffect(() => {
    const handleCartUpdate = () => {
      fetchCartCount();
    };

    window.addEventListener('bmart-cart-updated', handleCartUpdate);

    return () => {
      window.removeEventListener(
        'bmart-cart-updated',
        handleCartUpdate
      );
    };
  }, [fetchCartCount]);

  // ==========================================
  // SEARCH
  // ==========================================
  const search = (e) => {
    e.preventDefault();

    navigate(
      `/shop/results?q=${encodeURIComponent(query)}`
    );
  };

  // ==========================================
  // LOGOUT
  // ==========================================
  const logout = () => {
    localStorage.removeItem('bmart_token');
    localStorage.removeItem('bmart_current_user');

    setCurrentUser(null);
    setCartCount(0);

    navigate('/shop');
  };

  return (
    <div className="buyer-app">

      {/* HEADER */}
      <header className="topbar">

        <div className="brand-nav">

          <button
            type="button"
            className="nav-icon"
            aria-label="Go back"
            onClick={() => navigate(-1)}
          >
            <i className="fa-solid fa-arrow-left"></i>
          </button>

          <Link to="/shop" className="nav-icon">
            <i className="fa-solid fa-house"></i>
          </Link>

          <Link to="/shop" className="logo">
            B MART
          </Link>

        </div>

        {/* SEARCH */}
        <form onSubmit={search} className="search">

          <input
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <button className="btn primary" type="submit">
            <i className="fa-solid fa-magnifying-glass"></i>
            Search
          </button>

        </form>

        {/* NAVIGATION */}
        <nav className="top-links">

          {isBuyer ? (
            <>

              <span className="muted">
                Hi, {currentUser.name}
              </span>

              <NavLink to="/shop/orders">
                <i className="fa-solid fa-receipt"></i>
                My Orders
              </NavLink>

              <NavLink to="/shop/profile">
                <i className="fa-solid fa-user"></i>
                Profile
              </NavLink>

              <NavLink to="/shop/cart">
                <i className="fa-solid fa-cart-shopping"></i>
                Cart (
                {loadingCart ? '...' : cartCount}
                )
              </NavLink>

              <button
                type="button"
                className="btn"
                onClick={logout}
              >
                <i className="fa-solid fa-right-from-bracket"></i>
                Logout
              </button>

            </>
          ) : (
            <>

              <Link to="/login">
                <i className="fa-solid fa-right-to-bracket"></i>
                Login
              </Link>

              <Link to="/signup">
                <i className="fa-solid fa-user-plus"></i>
                Sign up
              </Link>

            </>
          )}

        </nav>

      </header>

      {/* PAGE CONTENT */}
      <main className="buyer-content">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="footer">
        B Mart. Verified vendors, trusted deliveries.
      </footer>

    </div>
  );
}
