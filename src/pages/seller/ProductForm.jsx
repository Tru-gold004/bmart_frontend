
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES } from '../../Data/sampleData';
import ApiUrl from '../../constants/ApiUrl';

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
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // FETCH PRODUCT FOR EDITING
  useEffect(() => {
    if (!isEdit) return;

    const fetchProduct = async () => {
      const token = localStorage.getItem('bmart_token');

      if (!token) {
        setError('Please login before editing a product.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${ApiUrl.PRODUCTS}/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch product.');
        }

        const product = data.product;

        setForm({
          name: product.name || '',
          category: product.category || CATEGORIES[0],
          description: product.description || '',
          price: product.price ?? '',
          stock: product.stock ?? '',
          available: Boolean(product.available),
          image: product.image || null,
        });

        setPreviewUrl(product.image || null);
      } catch (err) {
        console.error('Fetch product error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEdit]);

  // CLEAN UP IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // HANDLE FORM INPUTS
  const change = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((f) => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setError('');
    setSuccess('');
  };

  // SELECT PRODUCT IMAGE
  const selectImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Choose a JPG, PNG, WEBP or GIF image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveExistingImage(false);

    setForm((f) => ({
      ...f,
      image: file,
    }));

    setError('');
    setSuccess('');
  };

  // REMOVE SELECTED OR EXISTING IMAGE
  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveExistingImage(true);

    setForm((f) => ({
      ...f,
      image: null,
    }));

    const fileInput = document.getElementById('product-image');

    if (fileInput) {
      fileInput.value = '';
    }

    setError('');
    setSuccess('');
  };

  // SUBMIT PRODUCT
  const submit = async (e) => {
    e.preventDefault();

    const numPrice = Number(form.price);
    const numStock = Number(form.stock);

    if (
      !form.name.trim() ||
      form.price === '' ||
      form.stock === ''
    ) {
      return setError('Name, price and stock are required.');
    }

    if (
      !Number.isFinite(numPrice) ||
      numPrice < 0 ||
      !Number.isInteger(numStock) ||
      numStock < 0
    ) {
      return setError(
        'Price must be 0 or higher, and stock must be a whole number.'
      );
    }

    const token = localStorage.getItem('bmart_token');

    if (!token) {
      return setError('Please login before uploading a product.');
    }

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const productData = new FormData();

      productData.append('name', form.name.trim());
      productData.append('category', form.category);
      productData.append('description', form.description);
      productData.append('price', String(numPrice));
      productData.append('stock', String(numStock));
      productData.append('available', String(form.available));
      productData.append('removeImage', String(removeExistingImage));

      if (imageFile) {
        productData.append('image', imageFile);
      }

      const response = await fetch(
        isEdit
          ? `${ApiUrl.PRODUCTS}/${id}`
          : ApiUrl.PRODUCTS,
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: productData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to save product.'
        );
      }

      setSuccess(
        isEdit
          ? 'Product updated successfully!'
          : 'Product uploaded successfully!'
      );

      console.log('Saved product:', data.product || data);

      setTimeout(() => {
        navigate('/seller/products');
      }, 1200);

    } catch (err) {
      console.error('Product save error:', err);

      setError(
        err.message || 'Unable to connect to the server.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section>
        <h2>Loading product...</h2>
      </section>
    );
  }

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
            id="product-image"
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
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn primary"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : isEdit
                ? 'Update Product'
                : 'Save Product'}
          </button>
        </div>
      </form>
    </section>
  );
}
