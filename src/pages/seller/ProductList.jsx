
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import ApiUrl from '../../constants/ApiUrl';

const naira = (n) => `₦${Number(n || 0).toLocaleString()}`;

const isAvailable = (value) =>
  value === true || value === 1 || value === '1';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const token = localStorage.getItem('bmart_token');

  // FETCH SELLER PRODUCTS
  const fetchProducts = async () => {
    if (!token) {
      setError('Please login to view your products.');
      setLoading(false);
      return;
    }

    try {
      setError('');

      const response = await fetch(ApiUrl.PRODUCTS, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch products.');
      }

      setProducts(data.products || []);
    } catch (err) {
      console.error('Fetch products error:', err);
      setError(err.message || 'Unable to fetch products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // TOGGLE PRODUCT AVAILABILITY
  const toggleAvailability = async (product) => {
    setError('');
    setActionLoading(product.id);

    try {
      const response = await fetch(
        `${ApiUrl.PRODUCTS}/${product.id}/availability`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update product availability.'
        );
      }

      setProducts((current) =>
        current.map((p) =>
          p.id === product.id
            ? { ...p, available: data.available }
            : p
        )
      );

      setSelectedProduct((current) =>
        current?.id === product.id
          ? { ...current, available: data.available }
          : current
      );
    } catch (err) {
      console.error('Availability error:', err);
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // DELETE PRODUCT
  const handleDelete = async (product) => {
    if (!window.confirm(`Are you sure you want to delete ${product.name}?`)) {
      return;
    }

    setError('');
    setActionLoading(product.id);

    try {
      const response = await fetch(
        `${ApiUrl.PRODUCTS}/${product.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete product.');
      }

      setProducts((current) =>
        current.filter((p) => p.id !== product.id)
      );

      if (selectedProduct?.id === product.id) {
        setSelectedProduct(null);
      }
    } catch (err) {
      console.error('Delete product error:', err);
      setError(err.message || 'Unable to delete product.');
    } finally {
      setActionLoading(null);
    }
  };

  // CLOSE VIEW MODAL
  const closeModal = () => {
    setSelectedProduct(null);
  };

  return (
    <section className="product-list-page">

      {/* PAGE HEADER */}
      <div className="row">
        <div>
          <h2>Products</h2>
          <p className="muted">
            Manage your products, prices, stock and availability.
          </p>
        </div>

        <Link
          className="btn primary"
          to="/seller/products/new"
        >
          <i className="fa-solid fa-plus"></i> Add Product
        </Link>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <p className="error product-list-error">
          {error}
        </p>
      )}

      {/* PRODUCT TABLE */}
      {loading ? (
        <div className="product-list-loading">
          <i className="fa-solid fa-spinner fa-spin"></i>
          <p>Loading your products...</p>
        </div>
      ) : (
        <div className="product-table-container">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => {
                const available = isAvailable(product.available);
                const busy = actionLoading === product.id;

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-table-name">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                          />
                        ) : (
                          <div className="product-table-placeholder">
                            <i className="fa-solid fa-image"></i>
                          </div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td className="price">
                      {naira(product.price)}
                    </td>

                    <td>{product.stock}</td>

                    <td>
                      <button
                        type="button"
                        className={`tag ${
                          available ? 'completed' : 'new'
                        } clickable`}
                        onClick={() => toggleAvailability(product)}
                        disabled={busy}
                        title="Click to change availability"
                      >
                        {busy
                          ? 'Updating...'
                          : available
                            ? 'Available'
                            : 'Unavailable'}
                      </button>
                    </td>

                    <td className="actions">
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setSelectedProduct(product)}
                      >
                        View
                      </button>

                      <Link
                        className="btn"
                        to={`/seller/products/${product.id}/edit`}
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        className="btn danger"
                        onClick={() => handleDelete(product)}
                        disabled={busy}
                      >
                        {busy ? 'Please wait...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}

              {products.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="product-empty-state">
                      <i className="fa-solid fa-box-open"></i>
                      <h3>No products yet</h3>
                      <p>
                        You haven't uploaded any products.
                        Start by adding your first product.
                      </p>

                      <Link
                        className="btn primary"
                        to="/seller/products/new"
                      >
                        <i className="fa-solid fa-plus"></i>
                        Add Your First Product
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* PRODUCT VIEW MODAL */}
      {selectedProduct && createPortal(
        <div
          className="product-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="product-modal-header">
              <div>
                <span>PRODUCT INFORMATION</span>
                <h2 id="product-modal-title">Product Details</h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="product-modal-close"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="product-modal-content">

              {/* PRODUCT IMAGE */}
              <div className="product-modal-photo">
                {selectedProduct.image ? (
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                  />
                ) : (
                  <div className="product-empty-photo">
                    <i className="fa-solid fa-image"></i>
                    <p>No product image</p>
                  </div>
                )}
              </div>

              {/* PRODUCT INFORMATION */}
              <div className="product-modal-details">
                <span className="product-modal-category">
                  {selectedProduct.category}
                </span>

                <div className="product-modal-name-row">
                  <h3>{selectedProduct.name}</h3>

                  <span
                    className={`product-modal-status ${
                      isAvailable(selectedProduct.available)
                        ? 'available'
                        : 'unavailable'
                    }`}
                  >
                    {isAvailable(selectedProduct.available)
                      ? 'Available'
                      : 'Unavailable'}
                  </span>
                </div>

                <h2 className="product-modal-price">
                  {naira(selectedProduct.price)}
                </h2>

                <div className="product-modal-description">
                  <h4>Description</h4>

                  <p>
                    {selectedProduct.description ||
                      'No description provided.'}
                  </p>
                </div>

                <div className="product-modal-stock">
                  <div>
                    <span>Stock Quantity</span>
                    <strong>{selectedProduct.stock}</strong>
                  </div>

                  <div>
                    <span>Product ID</span>
                    <strong>#{selectedProduct.id}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="product-modal-footer">
              <button
                type="button"
                className="btn"
                onClick={closeModal}
              >
                Close
              </button>

              <Link
                className="btn primary"
                to={`/seller/products/${selectedProduct.id}/edit`}
              >
                <i className="fa-solid fa-pen"></i>
                Edit Product
              </Link>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
