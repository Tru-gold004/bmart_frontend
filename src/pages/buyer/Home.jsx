
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../assets/css/home.css';
import ApiUrl from '../../constants/ApiUrl';

export default function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cartCount, setCartCount] = useState(0);
  const [notification, setNotification] = useState('');
  const [addingProductId, setAddingProductId] = useState(null);

  // ==========================================
  // FETCH PRODUCTS FROM DATABASE
  // ==========================================
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(ApiUrl.MARKETPLACE_PRODUCTS);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to load marketplace products.'
          );
        }

        setProducts(data.products || []);

      } catch (err) {
        console.error('Marketplace error:', err);

        setError(
          err.message || 'Something went wrong while loading products.'
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ==========================================
  // FETCH BUYER CART COUNT
  // ==========================================
  useEffect(() => {
    const fetchCartCount = async () => {
      try {
        const token = localStorage.getItem('bmart_token');

        const user = JSON.parse(
          localStorage.getItem('bmart_current_user') || 'null'
        );

        if (!token || user?.role !== 'buyer') {
          setCartCount(0);
          return;
        }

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
        console.error('Cart count error:', error);
      }
    };

    fetchCartCount();
  }, []);

  // ==========================================
  // AVAILABLE PRODUCTS
  // ==========================================
  const availableProducts = useMemo(() => {
    return products.filter((product) => {
      const isAvailable =
        product.available === true ||
        product.available === 1 ||
        product.available === '1';

      return isAvailable && Number(product.stock) > 0;
    });
  }, [products]);

  // ==========================================
  // DYNAMIC CATEGORIES
  // ==========================================
  const categories = useMemo(() => {
    return [
      ...new Set(
        availableProducts
          .map((product) => product.category?.trim())
          .filter(Boolean)
      ),
    ];
  }, [availableProducts]);

  // ==========================================
  // DYNAMIC MARKETPLACE STATISTICS
  // ==========================================
  const sellerCount = new Set(
    availableProducts
      .map((product) => product.seller_id)
      .filter(Boolean)
  ).size;

  // ==========================================
  // RECENT PRODUCTS
  // ==========================================
  const recentProducts = useMemo(() => {
    return [...availableProducts].sort(
      (a, b) =>
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
    );
  }, [availableProducts]);

  // ==========================================
  // GROUP PRODUCTS BY CATEGORY
  // ==========================================
  const getCategoryProducts = (category) => {
    return availableProducts.filter(
      (product) => product.category?.trim() === category
    );
  };

  // ==========================================
  // FORMAT PRICE
  // ==========================================
  const formatPrice = (price) => {
    return `₦${Number(price || 0).toLocaleString('en-NG')}`;
  };

  // ==========================================
  // ADD PRODUCT TO BACKEND CART
  // ==========================================
  const handleAddToCart = async (product) => {
    const token = localStorage.getItem('bmart_token');

    const user = JSON.parse(
      localStorage.getItem('bmart_current_user') || 'null'
    );

    // CHECK LOGIN
    if (!token || !user) {
      setNotification('Please log in as a buyer to add products to your cart.');

      navigate('/login', {
        state: {
          role: 'buyer',
        },
      });

      return;
    }

    // CHECK BUYER ROLE
    if (user.role !== 'buyer') {
      setNotification('Only buyers can add products to the cart.');
      return;
    }

    // CHECK STOCK
    if (Number(product.stock) < 1) {
      setNotification('This product is currently out of stock.');
      return;
    }

    try {
      setAddingProductId(product.id);
      setNotification('');

      const response = await fetch(ApiUrl.ADD_TO_CART, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          product_id: product.id,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to add product to cart.'
        );
      }

      // UPDATE CART COUNT FROM BACKEND RESPONSE
      setCartCount(Number(data.cartCount || 0));

      setNotification(
        data.message || `${product.name} added to your cart.`
      );

    } catch (error) {
      console.error('Add to cart error:', error);

      setNotification(
        error.message || 'Something went wrong. Please try again.'
      );

    } finally {
      setAddingProductId(null);
    }
  };

  // ==========================================
  // CLEAR NOTIFICATION
  // ==========================================
  useEffect(() => {
    if (!notification) return;

    const timeout = setTimeout(() => {
      setNotification('');
    }, 4000);

    return () => clearTimeout(timeout);
  }, [notification]);

  // ==========================================
  // PRODUCT CARD
  // ==========================================
  const renderProduct = (product) => (
    <article className="bm-home-product-card" key={product.id}>
      <Link
        to={`/shop/product/${product.id}`}
        className="bm-home-product-image"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />

        <span className="bm-home-product-tag">
          {product.category}
        </span>
      </Link>

      <div className="bm-home-product-info">
        <Link
          to={`/shop/product/${product.id}`}
          className="bm-home-product-name"
        >
          {product.name}
        </Link>

        <p className="bm-home-product-description">
          {product.description ||
            'Explore this product from a B-Mart seller.'}
        </p>

        <div className="bm-home-product-bottom">
          <div>
            <strong className="bm-home-product-price">
              {formatPrice(product.price)}
            </strong>

            <span className="bm-home-product-stock">
              {product.stock} in stock
            </span>
          </div>

          <button
            type="button"
            className="bm-home-add-button"
            onClick={() => handleAddToCart(product)}
            disabled={addingProductId === product.id}
            aria-label={`Add ${product.name} to cart`}
          >
            {addingProductId === product.id ? (
              <i className="fa-solid fa-spinner fa-spin"></i>
            ) : (
              <i className="fa-solid fa-plus"></i>
            )}
          </button>
        </div>

        <button
          type="button"
          className="bm-home-add-full"
          onClick={() => handleAddToCart(product)}
          disabled={addingProductId === product.id}
        >
          {addingProductId === product.id ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i>
              Adding...
            </>
          ) : (
            <>
              <i className="fa-solid fa-cart-shopping"></i>
              Add to Cart
            </>
          )}
        </button>
      </div>
    </article>
  );

  // ==========================================
  // PAGE
  // ==========================================
  return (
    <main className="bm-home">

      {/* NOTIFICATION */}
      {notification && (
        <div className="bm-home-notification">
          <i className="fa-solid fa-circle-check"></i>

          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification('')}
            aria-label="Close notification"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      )}

      {/* HERO */}
      <section className="bm-home-hero">
        <div className="bm-home-hero-content">
          <span className="bm-home-eyebrow">
            <i className="fa-solid fa-store"></i>
            YOUR ONLINE MARKETPLACE
          </span>

          <h1>
            Discover more.
            <span> Shop better.</span>
            <br />
            All in one place.
          </h1>

          <p>
            Explore products from different sellers, discover new
            collections and find the items you need on B-Mart.
          </p>

          <div className="bm-home-hero-actions">
            <a
              href="#bm-featured"
              className="bm-home-primary-button"
            >
              Explore Products
              <i className="fa-solid fa-arrow-right"></i>
            </a>

            <a
              href="#bm-categories"
              className="bm-home-secondary-button"
            >
              Browse Categories
            </a>
          </div>

          <div className="bm-home-hero-note">
            <i className="fa-solid fa-circle-check"></i>
            Discover products from the B-Mart marketplace
          </div>
        </div>

        <div className="bm-home-hero-visual">
          <div className="bm-home-hero-decoration bm-home-decoration-one"></div>
          <div className="bm-home-hero-decoration bm-home-decoration-two"></div>

          <div className="bm-home-hero-card">
            <div className="bm-home-hero-card-top">
              <span>MARKETPLACE OVERVIEW</span>
              <i className="fa-solid fa-bag-shopping"></i>
            </div>

            <div className="bm-home-hero-card-icon">
              <i className="fa-solid fa-store"></i>
            </div>

            <h3>Everything you need to discover.</h3>

            <p>
              Explore available products and collections from our sellers.
            </p>

            <div className="bm-home-hero-card-bottom">
              <div>
                <strong>
                  {loading ? '...' : availableProducts.length}
                </strong>
                <span>Products</span>
              </div>

              <div>
                <strong>
                  {loading ? '...' : categories.length}
                </strong>
                <span>Categories</span>
              </div>
            </div>
          </div>

          <div className="bm-home-floating-icon bm-home-floating-one">
            <i className="fa-solid fa-cart-shopping"></i>
          </div>

          <div className="bm-home-floating-icon bm-home-floating-two">
            <i className="fa-solid fa-box-open"></i>
          </div>
        </div>
      </section>

      {/* MARKETPLACE STATISTICS */}
      <section className="bm-home-stats">
        <div className="bm-home-stat">
          <div className="bm-home-stat-icon">
            <i className="fa-solid fa-box"></i>
          </div>

          <div>
            <strong>
              {loading ? '...' : availableProducts.length}
            </strong>
            <span>Available Products</span>
          </div>
        </div>

        <div className="bm-home-stat">
          <div className="bm-home-stat-icon">
            <i className="fa-solid fa-layer-group"></i>
          </div>

          <div>
            <strong>
              {loading ? '...' : categories.length}
            </strong>
            <span>Product Categories</span>
          </div>
        </div>

        <div className="bm-home-stat">
          <div className="bm-home-stat-icon">
            <i className="fa-solid fa-store"></i>
          </div>

          <div>
            <strong>
              {loading ? '...' : sellerCount}
            </strong>
            <span>Active Sellers</span>
          </div>
        </div>

        <div className="bm-home-stat">
          <div className="bm-home-stat-icon">
            <i className="fa-solid fa-cart-shopping"></i>
          </div>

          <div>
            <strong>{cartCount}</strong>
            <span>Items in Your Cart</span>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bm-home-section" id="bm-featured">
        <div className="bm-home-section-heading">
          <div>
            <span className="bm-home-section-label">
              THE MARKETPLACE
            </span>

            <h2>Explore Products</h2>

            <p>
              Discover all products currently available from our sellers.
            </p>
          </div>

          <span className="bm-home-count">
            {loading
              ? 'Loading...'
              : `${availableProducts.length} Products`}
          </span>
        </div>

        {loading ? (
          <div className="bm-home-state">
            <i className="fa-solid fa-spinner fa-spin"></i>
            <h3>Loading marketplace</h3>
            <p>We're getting the available products for you.</p>
          </div>
        ) : error ? (
          <div className="bm-home-state bm-home-error">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <h3>Unable to load products</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bm-home-primary-button"
            >
              Try Again
            </button>
          </div>
        ) : availableProducts.length === 0 ? (
          <div className="bm-home-state">
            <i className="fa-solid fa-box-open"></i>
            <h3>No products available yet</h3>
            <p>
              Available products from sellers will appear here.
            </p>
          </div>
        ) : (
          <div className="bm-home-product-grid">
            {availableProducts.map(renderProduct)}
          </div>
        )}
      </section>

      {/* CATEGORY DISCOVERY */}
      <section
        className="bm-home-category-section"
        id="bm-categories"
      >
        <div className="bm-home-section-heading">
          <div>
            <span className="bm-home-section-label">
              FIND WHAT YOU NEED
            </span>

            <h2>Browse by Category</h2>

            <p>
              Explore different collections and find products that
              match what you're looking for.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bm-home-state">
            <i className="fa-solid fa-spinner fa-spin"></i>
            <p>Loading categories...</p>
          </div>
        ) : error ? (
          <div className="bm-home-state">
            <p>{error}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="bm-home-state">
            <i className="fa-solid fa-layer-group"></i>
            <h3>Categories will appear here</h3>
            <p>
              Once sellers upload available products, their
              categories will be displayed.
            </p>
          </div>
        ) : (
          <div className="bm-home-category-grid">
            {categories.map((category, index) => {
              const categoryProducts =
                getCategoryProducts(category);

              const categoryImage = categoryProducts.find(
                (product) => product.image
              )?.image;

              return (
                <a
                  href={`#bm-category-${index}`}
                  className="bm-home-category-card"
                  key={category}
                >
                  <div className="bm-home-category-image">
                    {categoryImage ? (
                      <img
                        src={categoryImage}
                        alt={category}
                        loading="lazy"
                      />
                    ) : (
                      <div className="bm-home-category-placeholder">
                        <i className="fa-solid fa-layer-group"></i>
                      </div>
                    )}

                    <span className="bm-home-category-arrow">
                      <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    </span>
                  </div>

                  <div className="bm-home-category-info">
                    <h3>{category}</h3>

                    <span>
                      {categoryProducts.length} Products
                      <i className="fa-solid fa-arrow-right"></i>
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* RECENTLY ADDED */}
      {!loading && !error && recentProducts.length > 0 && (
        <section className="bm-home-section bm-home-recent-section">
          <div className="bm-home-section-heading">
            <div>
              <span className="bm-home-section-label">
                FRESH DISCOVERIES
              </span>

              <h2>Recently Added</h2>

              <p>
                Take a look at products most recently added to the marketplace.
              </p>
            </div>
          </div>

          <div className="bm-home-product-grid">
            {recentProducts.slice(0, 4).map(renderProduct)}
          </div>
        </section>
      )}

      {/* CATEGORY PRODUCT COLLECTIONS */}
      {!loading &&
        !error &&
        categories.map((category, index) => {
          const categoryProducts =
            getCategoryProducts(category);

          return (
            <section
              className="bm-home-section bm-home-collection"
              id={`bm-category-${index}`}
              key={category}
            >
              <div className="bm-home-section-heading">
                <div>
                  <span className="bm-home-section-label">
                    EXPLORE COLLECTION
                  </span>

                  <h2>{category}</h2>

                  <p>
                    Discover available products in this collection.
                  </p>
                </div>

                <span className="bm-home-count">
                  {categoryProducts.length} Products
                </span>
              </div>

              <div className="bm-home-product-grid">
                {categoryProducts.map(renderProduct)}
              </div>

              <a
                href="#bm-categories"
                className="bm-home-back-link"
              >
                <i className="fa-solid fa-arrow-up"></i>
                Back to Categories
              </a>
            </section>
          );
        })}

      {/* HOW TO SHOP */}
      <section className="bm-home-guide">
        <div className="bm-home-guide-heading">
          <span className="bm-home-section-label">
            SIMPLE SHOPPING
          </span>

          <h2>How to shop on B-Mart</h2>

          <p>
            Discover products, choose what you like and build your shopping cart.
          </p>
        </div>

        <div className="bm-home-guide-grid">
          <div className="bm-home-guide-card">
            <span className="bm-home-guide-number">01</span>

            <div className="bm-home-guide-icon">
              <i className="fa-solid fa-magnifying-glass"></i>
            </div>

            <h3>Discover Products</h3>

            <p>
              Browse the marketplace and explore products across different categories.
            </p>
          </div>

          <div className="bm-home-guide-card">
            <span className="bm-home-guide-number">02</span>

            <div className="bm-home-guide-icon">
              <i className="fa-solid fa-bag-shopping"></i>
            </div>

            <h3>Choose Your Items</h3>

            <p>
              View product details and select the items you want to purchase.
            </p>
          </div>

          <div className="bm-home-guide-card">
            <span className="bm-home-guide-number">03</span>

            <div className="bm-home-guide-icon">
              <i className="fa-solid fa-cart-shopping"></i>
            </div>

            <h3>Add to Cart</h3>

            <p>
              Add products to your cart as you explore the marketplace.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bm-home-final-cta">
        <div className="bm-home-final-icon">
          <i className="fa-solid fa-store"></i>
        </div>

        <div>
          <span>YOUR MARKETPLACE EXPERIENCE</span>

          <h2>Ready to discover something new?</h2>

          <p>
            Explore available products and browse collections from B-Mart sellers.
          </p>
        </div>

        <a
          href="#bm-featured"
          className="bm-home-cta-button"
        >
          Start Exploring
          <i className="fa-solid fa-arrow-right"></i>
        </a>
      </section>

    </main>
  );
}
