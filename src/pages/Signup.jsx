
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, STATES } from '../Data/sampleData';
import { signupSide } from '../Data/authImages';
import ApiUrl from '../constants/ApiUrl';

export default function Signup() {
  const navigate = useNavigate();

  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    shopName: '',
    category: CATEGORIES[0],
    state: STATES[0],
  });

  const change = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  // REGISTER BUYER OR SELLER
  const submit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!role) {
      return setError('Please choose Seller or Buyer.');
    }

    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    if (role === 'seller' && !form.shopName.trim()) {
      return setError('Shop name is required.');
    }

    setLoading(true);

    try {
      const email = form.email.trim().toLowerCase();

      const response = await fetch(ApiUrl.REGISTER_USERS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email,
          password: form.password,
          role,
          shopName: role === 'seller' ? form.shopName.trim() : null,
          category: role === 'seller' ? form.category : null,
          state: role === 'seller' ? form.state : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed.');
        return;
      }

      setSuccess(
        'Registration successful! Your account has been created.'
      );

      // Redirect to login after showing success message
      setTimeout(() => {
        navigate('/login', {
          state: {
            role,
            email,
          },
        });
      }, 2000);

    } catch (error) {
      console.error('Registration error:', error);

      setError(
        'Unable to connect to the server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="split-page">

      <div
        className="split-image"
        style={
          signupSide
            ? { backgroundImage: `url(${signupSide})` }
            : undefined
        }
      >
        <div className="split-caption">
          <h2>Join B Mart</h2>

          <p>
            Sell to buyers across Nigeria, or shop from verified vendors
            you can trust.
          </p>
        </div>
      </div>

      <div className="split-form">
        <form className="auth-card" onSubmit={submit}>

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
              I am a Seller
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
              I am a Buyer
            </button>
          </div>

          <label>
            Full name

            <input
              name="name"
              value={form.name}
              onChange={change}
              required
            />
          </label>

          <label>
            Email

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
            />
          </label>

          <label>
            Password

            <input
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              minLength={6}
              required
            />
          </label>

          {role === 'seller' && (
            <>
              <label>
                Shop name

                <input
                  name="shopName"
                  value={form.shopName}
                  onChange={change}
                  required
                />
              </label>

              <label>
                Main category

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
                State

                <select
                  name="state"
                  value={form.state}
                  onChange={change}
                >
                  {STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <p className="muted small">
                New shops are reviewed and verified before the Verified badge appears.
              </p>
            </>
          )}

          {error && (
            <p className="error">
              {error}
            </p>
          )}

          {success && (
            <p
              className="success"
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
              ? 'Creating account...'
              : success
                ? 'Account created!'
                : 'Create account'}
          </button>

          <p className="muted center">
            Already registered? <Link to="/login">Login</Link>
          </p>

        </form>
      </div>

    </div>
  );
}
