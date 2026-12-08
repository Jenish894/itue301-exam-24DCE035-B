import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (demoEmail, demoPassword) => {
    setMode('login');
    setError('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      login(data.customer, data.token);
      navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-layout">
        <div className="hero-panel">
          <div>
            <span className="hero-pill">Regional Express Network</span>
            <h1 className="hero-title">Fast, Transparent Courier Booking &amp; Tracking</h1>
            <p style={{ color: '#d1fae5', margin: 0, fontSize: '0.98rem' }}>
              Book shipments from verified operational hubs, see instant transparent fares,
              and monitor real-time status milestones from pickup to doorstep delivery.
            </p>

            <ul className="hero-features">
              <li>Instant live fare calculation: ₹50 base + ₹20/kg (1.5× Express)</li>
              <li>Real-time parcel milestones &amp; one-click booking cancellation</li>
              <li>Dedicated delivery agent portal for hub &amp; dispatch updates</li>
            </ul>
          </div>

          <div style={{ marginTop: '1.5rem', fontSize: '0.82rem', color: '#99f6e4' }}>
            SwiftParcel Platform · Powered by React, Express, MongoDB &amp; Node-Cache
          </div>
        </div>

        <div className="card">
          <h2 className="page-title" style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Customer Account'}
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
            {mode === 'login'
              ? 'Sign in to access your shipments and booking tools'
              : 'Register to start shipping with SwiftParcel'}
          </p>

          <div className="tab-toggle">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    id="name"
                    className="form-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    className="form-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                className="form-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="form-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          <div className="demo-box">
            <div className="stat-label" style={{ fontSize: '0.72rem' }}>
              Quick Demo Credentials
            </div>
            <div className="demo-actions">
              <button
                type="button"
                className="chip-btn"
                onClick={() => fillDemo('customer@swiftparcel.in', 'Customer@123')}
              >
                Fill Customer Demo
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => fillDemo('agent@swiftparcel.in', 'Agent@123')}
              >
                Fill Agent Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
