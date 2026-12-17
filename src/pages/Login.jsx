
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginBg } from '../Data/authImages';
import ApiUrl from '../constants/ApiUrl';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState(location.state?.role || '');
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const closeModal = () => {
    navigate(-1);
  };

  // LOGIN BUYER OR SELLER
  const submit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!role) {
      return setError('Please select Seller or Buyer.');
    }

    setLoading(true);

    try {
      const response = await fetch(ApiUrl.LOGIN_USERS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || 'Invalid email, password or account type.'
        );
        return;
      }

      // Save authentication token
      localStorage.setItem('bmart_token', data.token);
      console.log('LOGIN TOKEN:', data.token);
console.log('SAVED TOKEN:', localStorage.getItem('bmart_token'));

      // Save logged-in user
      const session = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        shopName: data.user.shopName || '',
        category: data.user.category || '',
        state: data.user.state || '',
      };

      localStorage.setItem(
        'bmart_current_user',
        JSON.stringify(session)
      );

      setSuccess('Login successful! Redirecting...');

      // Redirect according to account type
      setTimeout(() => {
        if (data.user.role === 'seller') {
          navigate('/seller', { replace: true });
        } else {
          navigate('/shop', { replace: true });
        }
      }, 1000);

    } catch (error) {
      console.error('Login error:', error);

      setError(
        'Unable to connect to the server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`auth-page ${loginBg ? 'auth-bg' : ''}`}
      style={
        loginBg
          ? { backgroundImage: `url(${loginBg})` }
          : undefined
      }
    >
      <form className="auth-card" onSubmit={submit}>

        <button
          type="button"
          className="auth-close"
          onClick={closeModal}
          aria-label="Close login"
        >
          &times;
        </button>

        <h1 className="logo">B MART</h1>

        <div className="role-toggle">
          <button
            type="button"
            className={role === 'seller' ? 'active' : ''}
            onClick={() => {
              setRole('seller');
              setError('');
              setSuccess('');
            }}
          >
            Seller
          </button>

          <button
            type="button"
            className={role === 'buyer' ? 'active' : ''}
            onClick={() => {
              setRole('buyer');
              setError('');
              setSuccess('');
            }}
          >
            Buyer
          </button>
        </div>

        <label>
          Email

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="error">
            {error}
          </p>
        )}

        {success && (
          <p
            style={{
              color: '#16a34a',
              background: '#dcfce7',
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              fontWeight: '600',
            }}
          >
            ✓ {success}
          </p>
        )}

        <button
          className="btn primary wide"
          type="submit"
          disabled={loading || !!success}
        >
          {loading
            ? 'Logging in...'
            : success
              ? 'Login successful!'
              : 'Login'}
        </button>

        <p className="muted center">
          New here? <Link to="/signup">Sign up</Link>
        </p>

      </form>
    </div>
  );
}
