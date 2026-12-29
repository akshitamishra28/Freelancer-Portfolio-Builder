import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { LogoMark, IconEye, IconEyeOff, IconArrowRight, IconCheck } from '../components/Icons';

function LoginPage({ onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Sign In — Freelancer Portfolio Builder';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: trimmedEmail, password })
      });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <Link to="/" className="brand auth-brand">
            <LogoMark size={32} />
            <span className="brand-text">FolioCraft</span>
          </Link>

          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to manage your portfolio, projects, and skills.
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="input-with-icon">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <IconArrowRight />}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account yet? <Link to="/signup">Create one for free</Link>
          </p>

          <div className="auth-back-link">
            <Link to="/">← Back to public portfolio</Link>
          </div>
        </div>
      </div>

      <aside className="auth-showcase-panel">
        <div className="auth-showcase-content">
          <span className="auth-showcase-label">Freelancer Portfolio Builder</span>
          <h2>Showcase your best work in minutes.</h2>
          <p>
            One clean workspace to update your profile, highlight technical skills, and publish projects directly to your live portfolio.
          </p>
          <ul className="auth-feature-list">
            <li>
              <span className="auth-check"><IconCheck /></span>
              <span>Secure JWT authentication & hashed passwords</span>
            </li>
            <li>
              <span className="auth-check"><IconCheck /></span>
              <span>Full CRUD control for projects & skills</span>
            </li>
            <li>
              <span className="auth-check"><IconCheck /></span>
              <span>Dynamic public portfolio backed by MongoDB</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

export default LoginPage;
