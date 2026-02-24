/**
 * LoginForm.jsx — RelayPoint split-screen login
 *
 * Left panel: hero illustration + brand stats + testimonial
 * Right panel: sign-in form + demo bypass button
 */
import React, { useState } from 'react';
import useAuth from '../hooks/useAuth';

const DEMO_TOKEN = 'demo-token-relaypoint-preview';

const STATS = [
  { value: '94%', label: 'Task completion rate' },
  { value: '3.2×', label: 'Faster cross-dept. relay' },
  { value: '40+', label: 'Properties worldwide' },
];

const TESTIMONIAL = {
  quote: 'RelayPoint cut our morning briefing from 45 minutes to under 10. The AI forecasting alone saves us two FTEs per shift.',
  author: 'Sarah Chen',
  role: 'Director of Operations, Meridian Hotels',
  initials: 'SC',
};

// ─── Hero Panel (left) ───────────────────────────────────────────────────────
function HeroPanel() {
  return (
    <div className="login-hero" aria-hidden="true">
      {/* Animated background gradient */}
      <div className="login-hero__bg" />

      {/* Logo */}
      <div className="login-hero__logo">
        <div className="login-hero__logo-mark">RP</div>
        <div className="login-hero__logo-text">
          <span className="login-hero__brand">RelayPoint</span>
          <span className="login-hero__tagline">Ops Management</span>
        </div>
      </div>

      {/* Headline */}
      <div className="login-hero__content">
        <h1 className="login-hero__headline">
          Hospitality ops,<br />
          <span className="text-gradient">intelligently automated.</span>
        </h1>
        <p className="login-hero__sub">
          Real-time task routing, AI-powered staff forecasting, and instant
          cross-department coordination — purpose-built for modern hotels.
        </p>
      </div>

      {/* Stats */}
      <div className="login-hero__stats">
        {STATS.map(s => (
          <div key={s.label} className="stat-chip">
            <span className="stat-chip__value">{s.value}</span>
            <span className="stat-chip__label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Testimonial */}
      <div className="login-hero__testimonial testimonial-card">
        <p className="testimonial-card__quote">"{TESTIMONIAL.quote}"</p>
        <div className="testimonial-card__author">
          <div className="testimonial-card__avatar">{TESTIMONIAL.initials}</div>
          <div>
            <div className="testimonial-card__name">{TESTIMONIAL.author}</div>
            <div className="testimonial-card__role">{TESTIMONIAL.role}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Auth Panel (right) ──────────────────────────────────────────────────────
function AuthPanel() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDemo = () => {
    login(DEMO_TOKEN);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      // Real auth — POST /api/auth/login
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? 'Invalid credentials');
      }
      const { access_token } = await res.json();
      login(access_token);
    } catch (err) {
      setError(err.message ?? 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-panel">
      <div className="login-panel__inner">
        <div className="login-panel__header">
          <h2 className="login-panel__title">Welcome back</h2>
          <p className="login-panel__sub">Sign in to your RelayPoint workspace</p>
        </div>

        {/* Demo bypass */}
        <button
          type="button"
          className="btn btn--demo btn--full"
          onClick={handleDemo}
          aria-label="Continue with demo account"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          Continue with Demo
        </button>

        <div className="login-divider">
          <span>or sign in with credentials</span>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Work email
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="you@hotel.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <a href="#forgot" className="form-link">
                Forgot password?
              </a>
            </div>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className={`btn btn--primary btn--full${loading ? ' btn--loading' : ''}`}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="login-panel__footer">
          New to RelayPoint?{' '}
          <a href="#contact" className="form-link">
            Request access
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Root ────────────────────────────────────────────────────────────────────
export default function LoginForm() {
  return (
    <div className="login-root">
      <HeroPanel />
      <AuthPanel />
    </div>
  );
}
