/**
 * pages/Login/LoginPage.jsx
 *
 * Premium enterprise login page for TransitOps.
 * Split-screen: Left (form) | Right (visual showcase)
 * Theme: White + Orange (#FF8A00) + Soft Gray
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import authApi from '../../services/authApi.js';
import styles from './LoginPage.module.css';

// ── Inline SVG icons ──────────────────────────────────────────────────────────
const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const TruckSVG = () => (
  <svg viewBox="0 0 480 240" className={styles.truckSvg} xmlns="http://www.w3.org/2000/svg">
    {/* Road */}
    <rect x="0" y="190" width="480" height="50" fill="#e8ecf0" rx="4"/>
    <rect x="0" y="208" width="480" height="4" fill="#cbd5e1" rx="2"/>
    {/* Road dashes */}
    <rect x="40" y="211" width="60" height="4" fill="#FF8A00" rx="2" opacity="0.6"/>
    <rect x="160" y="211" width="60" height="4" fill="#FF8A00" rx="2" opacity="0.6"/>
    <rect x="280" y="211" width="60" height="4" fill="#FF8A00" rx="2" opacity="0.6"/>
    <rect x="380" y="211" width="60" height="4" fill="#FF8A00" rx="2" opacity="0.6"/>

    {/* Truck body (trailer) */}
    <rect x="30" y="100" width="280" height="90" fill="#1e293b" rx="8"/>
    <rect x="32" y="102" width="276" height="86" fill="#334155" rx="6"/>
    {/* Trailer stripe */}
    <rect x="30" y="140" width="280" height="4" fill="#FF8A00"/>
    {/* TransitOps logo on trailer */}
    <text x="170" y="132" fontFamily="Inter,sans-serif" fontSize="14" fontWeight="700" fill="#FF8A00" textAnchor="middle">TransitOps</text>
    <text x="170" y="152" fontFamily="Inter,sans-serif" fontSize="9" fill="#94a3b8" textAnchor="middle">FLEET LOGISTICS</text>

    {/* Truck cab */}
    <rect x="300" y="115" width="120" height="75" fill="#1e293b" rx="8"/>
    <rect x="302" y="117" width="116" height="71" fill="#0f172a" rx="6"/>
    {/* Cab window */}
    <rect x="315" y="122" width="85" height="40" fill="#0ea5e9" rx="5" opacity="0.7"/>
    <rect x="315" y="122" width="85" height="40" fill="url(#windowGrad)" rx="5"/>
    {/* Cab door line */}
    <line x1="380" y1="122" x2="380" y2="162" stroke="#334155" strokeWidth="2"/>
    {/* Cab front panel */}
    <rect x="400" y="130" width="20" height="30" fill="#1e293b" rx="3"/>
    {/* Headlights */}
    <rect x="408" y="134" width="10" height="8" fill="#fbbf24" rx="2"/>
    <rect x="408" y="148" width="10" height="6" fill="#FF8A00" rx="1"/>
    {/* Exhaust pipe */}
    <rect x="390" y="100" width="8" height="20" fill="#475569" rx="3"/>
    <ellipse cx="394" cy="99" rx="6" ry="3" fill="#64748b"/>
    {/* Exhaust smoke */}
    <circle cx="394" cy="88" r="6" fill="#94a3b8" opacity="0.4"/>
    <circle cx="398" cy="76" r="5" fill="#94a3b8" opacity="0.25"/>
    <circle cx="392" cy="65" r="4" fill="#94a3b8" opacity="0.15"/>

    {/* Wheels */}
    <circle cx="90" cy="192" r="22" fill="#1e293b"/>
    <circle cx="90" cy="192" r="14" fill="#334155"/>
    <circle cx="90" cy="192" r="6" fill="#FF8A00"/>
    <circle cx="190" cy="192" r="22" fill="#1e293b"/>
    <circle cx="190" cy="192" r="14" fill="#334155"/>
    <circle cx="190" cy="192" r="6" fill="#FF8A00"/>
    <circle cx="330" cy="192" r="22" fill="#1e293b"/>
    <circle cx="330" cy="192" r="14" fill="#334155"/>
    <circle cx="330" cy="192" r="6" fill="#FF8A00"/>
    <circle cx="400" cy="192" r="22" fill="#1e293b"/>
    <circle cx="400" cy="192" r="14" fill="#334155"/>
    <circle cx="400" cy="192" r="6" fill="#FF8A00"/>

    {/* Trailer hitch */}
    <rect x="290" y="175" width="20" height="8" fill="#475569" rx="3"/>

    {/* Gradient defs */}
    <defs>
      <linearGradient id="windowGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3"/>
        <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.8"/>
      </linearGradient>
    </defs>
  </svg>
);

// ── Stat Card Component ────────────────────────────────────────────────────────
function StatCard({ label, value, color, icon, delay }) {
  return (
    <div className={styles.statCard} style={{ animationDelay: delay }}>
      <div className={styles.statIcon} style={{ color }}>{icon}</div>
      <div className={styles.statValue} style={{ color }}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

// ── Main Login Component ───────────────────────────────────────────────────────
function LoginPage() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.login(email.trim(), password);
      login(res.token, res.user);

      // Redirect based on role
      const role = res.user?.role;
      if (role === 'Driver') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* ── Left Panel: Login Form ── */}
      <div className={styles.leftPanel}>
        <div className={styles.formContainer}>
          {/* Logo */}
          <div className={styles.logoArea}>
            <div className={styles.logoIcon}>
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="#FF8A00"/>
                <path d="M4 20h16v4H4zM4 10h14v6H4z" fill="white" opacity="0.9"/>
                <circle cx="8" cy="24" r="2.5" fill="white"/>
                <circle cx="17" cy="24" r="2.5" fill="white"/>
                <path d="M18 13h6l4 4v5h-10V13z" fill="white" opacity="0.85"/>
                <circle cx="22" cy="24" r="2.5" fill="white"/>
              </svg>
            </div>
            <div className={styles.logoText}>
              <span className={styles.logoName}>TransitOps</span>
              <span className={styles.logoTag}>Fleet Management</span>
            </div>
          </div>

          <div className={styles.welcomeBlock}>
            <h1 className={styles.welcomeTitle}>Welcome Back</h1>
            <p className={styles.welcomeSub}>Sign in to your fleet dashboard</p>
          </div>

          {/* Error alert */}
          {error && (
            <div className={styles.errorAlert} role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            {/* Email */}
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="login-email">Email Address</label>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  id="login-email"
                  type="email"
                  className={styles.input}
                  placeholder="you@transitops.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="login-password">Password</label>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                </span>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className={styles.input}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className={styles.rememberRow}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  id="remember-me"
                  className={styles.checkbox}
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className={styles.checkmark}></span>
                Remember me
              </label>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className={styles.loginBtn}
              disabled={isLoading}
            >
              {isLoading ? (
                <span className={styles.spinner}></span>
              ) : (
                <>
                  Sign In
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className={styles.versionTag}>TransitOps v1.0 &nbsp;•&nbsp; Smart Transport Operations</p>
        </div>
      </div>

      {/* ── Right Panel: Visual Showcase ── */}
      <div className={styles.rightPanel}>
        <div className={styles.rightContent}>
          {/* Headline */}
          <div className={styles.rightHeadline}>
            <h2 className={styles.rightTitle}>Smart Fleet Operations</h2>
            <p className={styles.rightSub}>Real-time visibility across your entire transport network</p>
          </div>

          {/* Truck Illustration */}
          <div className={styles.truckContainer}>
            <TruckSVG />
            <div className={styles.truckGlow}></div>
          </div>

          {/* Stats Grid */}
          <div className={styles.statsGrid}>
            <StatCard label="Active Vehicles" value="24" color="#FF8A00" delay="0s" icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" rx="2"/>
                <path d="M16 8h4l3 3v5h-7V8z"/>
                <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            }/>
            <StatCard label="Trips Today" value="38" color="#22c55e" delay="0.1s" icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            }/>
            <StatCard label="Fleet Score" value="94%" color="#0ea5e9" delay="0.2s" icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            }/>
            <StatCard label="Revenue" value="₹4.2L" color="#a855f7" delay="0.3s" icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
              </svg>
            }/>
          </div>

          {/* Floating chart preview */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <span className={styles.chartTitle}>Monthly Fleet Performance</span>
              <span className={styles.chartBadge}>Live</span>
            </div>
            <div className={styles.chartBars}>
              {[65, 78, 55, 89, 72, 95, 68, 84, 90, 76, 88, 92].map((h, i) => (
                <div key={i} className={styles.chartBarWrap}>
                  <div
                    className={styles.chartBar}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 0.06}s`,
                      background: i === 11 ? '#FF8A00' : undefined
                    }}
                  />
                </div>
              ))}
            </div>
            <div className={styles.chartLabels}>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => (
                <span key={m} className={styles.chartLabel}>{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
