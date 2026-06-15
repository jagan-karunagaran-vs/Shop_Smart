import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/AdminLogin.css';
import { adminLogin, isAdminLoggedIn } from '../data/adminData.js';

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  // ── If admin already logged in → go straight to dashboard ─
  useEffect(() => {
    if (isAdminLoggedIn()) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  // ── Handle login form submit ──────────────────────────────
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    // Empty field validation
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    // Simulate small delay like a real login request
    setTimeout(() => {
      const result = adminLogin(email.trim(), password.trim());

      if (result.success) {
        // Login success → go to admin dashboard
        navigate('/admin/dashboard');
      } else {
        setError('Invalid admin credentials. Please try again.');
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="admin-login-page">

      {/* ── Left Panel ── */}
      <div className="admin-login-left">

        <div className="admin-login-brand">
          <h1>ShopSmart</h1>
          <span className="admin-tag">Admin Panel</span>
          <p>
            Manage your store products, inventory, and more
            from one central dashboard.
          </p>
        </div>

        <img
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80"
          alt="Admin Dashboard"
          className="admin-login-illustration"
        />

        <div className="admin-login-features">
          <div className="admin-feature-item">
            <span className="icon">📦</span>
            <span>View and manage all products</span>
          </div>
          <div className="admin-feature-item">
            <span className="icon">➕</span>
            <span>Add new products instantly</span>
          </div>
          <div className="admin-feature-item">
            <span className="icon">🗑️</span>
            <span>Delete products with one click</span>
          </div>
          <div className="admin-feature-item">
            <span className="icon">🔒</span>
            <span>Secure admin-only access</span>
          </div>
        </div>

      </div>

      {/* ── Right Panel ── */}
      <div className="admin-login-right">
        <div className="admin-login-form-box">

          <h2>Admin Login</h2>
          <p className="admin-login-subtitle">
            Sign in to access the ShopSmart Admin Panel
          </p>

          {/* ── Credentials hint for demo ── */}
          <div className="admin-credentials-hint">
            <strong>Demo Credentials:</strong><br />
            Email: admin@shopsmart.com<br />
            Password: admin123
          </div>

          {/* ── Error message ── */}
          {error && (
            <div className="admin-error-alert">
              ⚠️ {error}
            </div>
          )}

          {/* ── Login Form ── */}
          <form onSubmit={handleLogin}>

            <div className="mb-3">
              <label className="form-label">Admin Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn-admin-login"
              disabled={loading}
            >
              {loading ? 'Signing in...' : '🔐 Login to Admin Panel'}
            </button>

          </form>

          {/* ── Back to store ── */}
          <div className="admin-back-link">
            <Link to="/">← Back to ShopSmart Store</Link>
          </div>

        </div>
      </div>

    </div>
  );
}

export default AdminLogin;