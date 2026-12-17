
import { useState } from 'react';
import { Link } from 'react-router-dom';

const naira = (n) => `₦${Number(n || 0).toLocaleString()}`;

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  // TOGGLE PRODUCT AVAILABILITY
  const toggleAvailability = (id) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id
          ? { ...product, available: !product.available }
          : product
      )
    );
  };

  // DELETE PRODUCT
  const handleDelete = (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;

    setProducts((current) =>
      current.filter((p) => p.id !== product.id)
    );

    setError('');
  };

  return (
    <section>
      <div className="row">
        <h2>Products</h2>

        <Link
          className="btn primary"
          to="/seller/products/new"
        >
          <i className="fa-solid fa-plus"></i> Add Product
        </Link>
      </div>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>{naira(p.price)}</td>
              <td>{p.stock}</td>

              <td>
                <button
                  className={`tag ${
                    p.available ? 'completed' : 'new'
                  } clickable`}
                  onClick={() => toggleAvailability(p.id)}
                  title="Click to toggle availability"
                >
                  {p.available ? 'Available' : 'Unavailable'}
                </button>
              </td>

              <td className="actions">
                <Link
                  className="btn"
                  to={`/seller/products/${p.id}/edit`}
                >
                  Edit
                </Link>

                <button
                  className="btn danger"
                  onClick={() => handleDelete(p)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td colSpan="6" className="muted">
                No products yet. Add your first one.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
