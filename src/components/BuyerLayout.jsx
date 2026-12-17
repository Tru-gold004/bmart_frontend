
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../Context/useStore';

export default function BuyerLayout() {
  const { cartCount } = useStore();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bmart_current_user') || 'null');
    } catch {
      return null;
    }
  });

  const isBuyer = currentUser?.role === 'buyer';

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop/results?q=${encodeURIComponent(query)}`);
  };

  const logout = () => {
    localStorage.removeItem('bmart_current_user');
    setCurrentUser(null);
    navigate('/shop');
  };

  return (
    <div className="buyer-app">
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
                Cart ({cartCount})
              </NavLink>

              <button className="btn" onClick={logout}>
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

      <main className="buyer-content">
        <Outlet />
      </main>

      <footer className="footer">
        B Mart. Verified vendors, trusted deliveries.
      </footer>
    </div>
  );
}
