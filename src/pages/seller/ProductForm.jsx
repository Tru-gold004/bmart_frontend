
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES } from '../../Data/sampleData';

const empty = {
  name: '',
  category: CATEGORIES[0],
  description: '',
  price: '',
  stock: '',
  available: true,
  image: null,
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = Boolean(id);

  const [form, setForm] = useState(empty);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const change = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setError('');
    setSuccess('');
  };

  const selectImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    if (previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setForm((f) => ({
      ...f,
      image: file,
    }));

    setError('');
    setSuccess('');
  };

  const clearImage = () => {
    if (previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(null);
    setPreviewUrl(null);

    setForm((f) => ({
      ...f,
      image: null,
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const numPrice = Number(form.price);
    const numStock = Number(form.stock);

    if (!form.name.trim() || form.price === '' || form.stock === '') {
      return setError('Name, price and stock are required.');
    }

    if (
      Number.isNaN(numPrice) ||
      numPrice < 0 ||
      Number.isNaN(numStock) ||
      numStock < 0 ||
      !Number.isInteger(numStock)
    ) {
      return setError(
        'Price must be 0 or higher, and stock must be a whole number.'
      );
    }

    setError('');
    setSaving(true);

    // Frontend-only preparation.
    // API integration will be added later.
    const productData = {
      ...form,
      name: form.name.trim(),
      price: numPrice,
      stock: numStock,
      available: Boolean(form.available),
      imageFile,
    };

    console.log('Product form data:', productData);

    setSuccess(
      'Form validated successfully. API integration is pending.'
    );

    setSaving(false);
  };

  return (
    <section>
      <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>

      <form className="form" onSubmit={submit}>
        <label>
          Name
          <input
            name="name"
            value={form.name}
            onChange={change}
            required
          />
        </label>

        <label>
          Category
          <select
            name="category"
            value={form.category}
            onChange={change}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows="3"
            value={form.description}
            onChange={change}
          />
        </label>

        <label>
          Price (₦)
          <input
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={change}
            required
          />
        </label>

        <label>
          Stock
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={change}
            required
          />
        </label>

        <label>
          Product photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={selectImage}
          />
        </label>

        {previewUrl && (
          <div className="row left">
            <img
              className="product-img upload-preview"
              src={previewUrl}
              alt="Product photo preview"
            />

            <button
              type="button"
              className="btn danger"
              onClick={clearImage}
            >
              Remove photo
            </button>
          </div>
        )}

        <p className="muted small">
          Upload JPG, PNG, WEBP, or GIF images (max 5 MB).
        </p>

        <label className="check">
          <input
            name="available"
            type="checkbox"
            checked={form.available}
            onChange={change}
          />
          Available for sale
        </label>

        {error && <p className="error">{error}</p>}

        {success && <p className="success">{success}</p>}

        <div className="row left">
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/seller/products')}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn primary"
            disabled={saving}
          >
            {saving ? 'Processing...' : 'Save Product'}
          </button>
        </div>
      </form>
    </section>
  );
}
