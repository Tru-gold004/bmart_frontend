
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApiUrl from '../../constants/ApiUrl';

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'card', label: 'Card' },
  { value: 'ussd', label: 'USSD' },
];

const naira = (amount) =>
  `₦${Number(amount || 0).toLocaleString('en-NG')}`;

export default function Cart() {
  const [cartDetails, setCartDetails] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    PAYMENT_METHODS[0].value
  );

  const [loading, setLoading] = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [clearing, setClearing] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: '',
  });

  // GET BUYER TOKEN
  const getToken = () => {
    return localStorage.getItem('bmart_token');
  };

  // API HEADERS
  const getHeaders = () => {
    const token = getToken();

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // HANDLE API RESPONSE
  const handleResponse = async (response) => {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Something went wrong. Please try again.'
      );
    }

    return data;
  };

  // FETCH CART FROM BACKEND
  const fetchCart = async (showLoading = true) => {
    try {
      const token = getToken();

      if (!token) {
        setCartDetails([]);
        setCartTotal(0);
        setCartCount(0);

        setMessage({
          type: 'error',
          text: 'Please log in to view your cart.',
        });

        return;
      }

      if (showLoading) {
        setLoading(true);
      }

      const response = await fetch(ApiUrl.CART, {
        method: 'GET',
        headers: getHeaders(),
      });

      const data = await handleResponse(response);

      const items = Array.isArray(data.cart) ? data.cart : [];

      setCartDetails(items);
      setCartTotal(Number(data.subtotal || 0));
      setCartCount(Number(data.cartCount || 0));

      setMessage({
        type: '',
        text: '',
      });

    } catch (error) {
      console.error('Fetch cart error:', error);

      setMessage({
        type: 'error',
        text: error.message || 'Unable to load your cart.',
      });

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // UPDATE QUANTITY
  const handleQtyChange = async (item, rawValue) => {
    const quantity = Math.floor(Number(rawValue));
    const itemId = item.cart_item_id;

    if (
      !rawValue ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return;
    }

    if (quantity > Number(item.stock)) {
      setMessage({
        type: 'error',
        text: `Only ${item.stock} units of ${item.name} are available.`,
      });
      return;
    }

    try {
      setUpdatingItem(itemId);
      setMessage({ type: '', text: '' });

      const response = await fetch(
        `${ApiUrl.UPDATE_CART_ITEM}/${itemId}`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ quantity }),
        }
      );

      const data = await handleResponse(response);

      setMessage({
        type: 'success',
        text: data.message || 'Cart quantity updated.',
      });

      await fetchCart(false);

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message,
      });

    } finally {
      setUpdatingItem(null);
    }
  };

  // REMOVE ITEM
  const removeFromCart = async (itemId) => {
    try {
      setRemovingItem(itemId);
      setMessage({ type: '', text: '' });

      const response = await fetch(
        `${ApiUrl.REMOVE_CART_ITEM}/${itemId}`,
        {
          method: 'DELETE',
          headers: getHeaders(),
        }
      );

      const data = await handleResponse(response);

      setMessage({
        type: 'success',
        text: data.message || 'Product removed from cart.',
      });

      await fetchCart(false);

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message,
      });

    } finally {
      setRemovingItem(null);
    }
  };

  // CLEAR CART
  const clearCart = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to remove all products from your cart?'
    );

    if (!confirmed) return;

    try {
      setClearing(true);
      setMessage({ type: '', text: '' });

      const response = await fetch(ApiUrl.CLEAR_CART, {
        method: 'DELETE',
        headers: getHeaders(),
      });

      const data = await handleResponse(response);

      setCartDetails([]);
      setCartTotal(0);
      setCartCount(0);

      setMessage({
        type: 'success',
        text: data.message || 'Your cart has been cleared.',
      });

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message,
      });

    } finally {
      setClearing(false);
    }
  };

  // CHECKOUT
  const checkout = (e) => {
    e.preventDefault();

    if (!address.trim()) {
      setMessage({
        type: 'error',
        text: 'Please enter your delivery address.',
      });
      return;
    }

    setMessage({
      type: 'error',
      text: 'Order creation is not connected yet. Your cart has not been submitted.',
    });
  };

  // LOADING
  if (loading) {
    return (
      <div className="cart-page">
        <h2>Your Cart</h2>
        <p>Loading your shopping cart...</p>
      </div>
    );
  }

  // EMPTY CART
  if (cartDetails.length === 0) {
    return (
      <div className="cart-page">
        <h2>Your Cart</h2>

        {message.text && (
          <p className={message.type}>
            {message.text}
          </p>
        )}

        <p className="muted">
          Your shopping cart is currently empty.
        </p>

        <Link to="/shop" className="btn primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">

      <div className="cart-heading">
        <div>
          <h2>Your Cart</h2>
          <p>{cartCount} item(s) in your shopping cart</p>
        </div>

        <Link to="/shop">
          Continue Shopping
        </Link>
      </div>

      {message.text && (
        <p className={message.type}>
          {message.text}
        </p>
      )}

      <div className="cart-actions">
        <button
          type="button"
          className="btn danger"
          onClick={clearCart}
          disabled={clearing}
        >
          {clearing ? 'Clearing...' : 'Clear Cart'}
        </button>
      </div>

      <div className="cart-table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {cartDetails.map((item) => (
              <tr key={item.cart_item_id}>
                <td>
                  <div className="cart-product">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        width="60"
                        height="60"
                      />
                    )}

                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.category}</small>
                    </div>
                  </div>
                </td>

                <td>{naira(item.price)}</td>

                <td>
                  <input
                    type="number"
                    min="1"
                    max={item.stock}
                    defaultValue={item.quantity}
                    className="qty"
                    disabled={updatingItem === item.cart_item_id}
                    onBlur={(e) => {
                      if (
                        Number(e.target.value) !== Number(item.quantity)
                      ) {
                        handleQtyChange(item, e.target.value);
                      }
                    }}
                  />

                  {updatingItem === item.cart_item_id && (
                    <small>Updating...</small>
                  )}
                </td>

                <td>
                  {naira(item.item_total)}
                </td>

                <td>
                  <button
                    type="button"
                    className="btn danger"
                    onClick={() =>
                      removeFromCart(item.cart_item_id)
                    }
                    disabled={
                      removingItem === item.cart_item_id
                    }
                  >
                    {removingItem === item.cart_item_id
                      ? 'Removing...'
                      : 'Remove'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        className="form checkout"
        onSubmit={checkout}
      >
        <h3>Checkout</h3>

        <label>
          Delivery address

          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your delivery address"
            required
          />
        </label>

        <fieldset className="payment-options">
          <legend>Payment method</legend>

          {PAYMENT_METHODS.map((method) => (
            <label key={method.value}>
              <input
                type="radio"
                name="paymentMethod"
                value={method.value}
                checked={paymentMethod === method.value}
                onChange={(e) =>
                  setPaymentMethod(e.target.value)
                }
              />

              {method.label}
            </label>
          ))}
        </fieldset>

        <p className="muted small">
          Payment processing and order creation are not connected yet.
        </p>

        <p className="price big">
          Total: {naira(cartTotal)}
        </p>

        <button
          type="submit"
          className="btn primary"
        >
          Continue to Checkout
        </button>
      </form>

    </div>
  );
}
