
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../Data/sampleData';
import { categoryImages } from '../../Data/products';
import ProductCard from '../../components/ProductCard';
import "../../assets/css/home.css"

const ICONS = {
  'Tailoring and Fashion Supplies': 'fa-scissors',
  'Home Decor': 'fa-couch',
  'Light Clinical Equipment': 'fa-stethoscope',
  Cosmetics: 'fa-spa',
};

const sampleProducts = [];

export default function Home() {
  const [products] = useState(sampleProducts);

  // GET CATEGORIES THAT HAVE PRODUCTS
  const categories = [
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  // ALL AVAILABLE PRODUCTS
  const featured = products.filter(
    (product) => product.available && Number(product.stock) > 0
  );

  return (
    <div className="buyer-home">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            WELCOME TO B-MART
          </span>

          <h2>
            Discover quality products from sellers across Nigeria.
          </h2>

          <p>
            Explore fashion supplies, home decor, clinical equipment
            and cosmetics. Find what you need and shop conveniently.
          </p>

          <Link
            className="btn primary hero-cta"
            to="/shop/results"
          >
            Explore Products
            <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>
      </section>

      {/* SHOPPING BENEFITS */}
      <section className="shopping-benefits">
        <div className="benefit-item">
          <div className="benefit-icon">
            <i className="fa-solid fa-bag-shopping"></i>
          </div>
          <div>
            <strong>Easy Shopping</strong>
            <span>Discover products easily</span>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <i className="fa-solid fa-cart-shopping"></i>
          </div>
          <div>
            <strong>Easy Add to Cart</strong>
            <span>Keep your favourite items together</span>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">
            <i className="fa-solid fa-truck-fast"></i>
          </div>
          <div>
            <strong>Convenient Delivery</strong>
            <span>Shop from different locations</span>
          </div>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="home-section">
        <div className="home-section-heading">
          <div>
            <span className="section-label">EXPLORE</span>
            <h3>Shop by Category</h3>
            <p>Browse products based on what you're looking for.</p>
          </div>

          <Link to="/shop/results" className="section-link">
            View all <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category}
              className="category-tile"
              to={`/shop/results?category=${encodeURIComponent(category)}`}
            >
              <img
                src={
                  categoryImages[category] ||
                  'https://placehold.co/400x300?text=Category'
                }
                alt={category}
              />

              <div className="category-overlay">
                <span className="category-name">
                  <i className={`fa-solid ${ICONS[category] || 'fa-box'}`}></i>
                  {category}
                </span>

                <i className="fa-solid fa-arrow-right category-arrow"></i>
              </div>
            </Link>
          ))}

          {categories.length === 0 && (
            <div className="home-empty">
              <i className="fa-solid fa-layer-group"></i>
              <p>Categories will appear here when products are added.</p>
            </div>
          )}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="home-section">
        <div className="home-section-heading">
          <div>
            <span className="section-label">OUR COLLECTION</span>
            <h3>Featured Products</h3>
            <p>Explore products available in the B-Mart marketplace.</p>
          </div>

          <Link to="/shop/results" className="section-link">
            View all <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>

        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}

          {featured.length === 0 && (
            <div className="home-empty">
              <i className="fa-solid fa-box-open"></i>
              <h3>No products available yet</h3>
              <p>Products uploaded by sellers will appear here.</p>
            </div>
          )}
        </div>
      </section>

      {/* SHOPPING CALL TO ACTION */}
      <section className="home-bottom-banner">
        <div>
          <span>YOUR MARKETPLACE</span>
          <h3>Find what you need, all in one place.</h3>
          <p>Explore different categories and discover products.</p>
        </div>

        <Link to="/shop/results" className="btn primary">
          Start Shopping
          <i className="fa-solid fa-arrow-right"></i>
        </Link>
      </section>

    </div>
  );
}
