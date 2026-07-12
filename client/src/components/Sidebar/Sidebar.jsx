/**
 * components/Sidebar/Sidebar.jsx
 *
 * Role-based navigation sidebar.
 * Shows different nav items depending on the logged-in user's role.
 */

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './Sidebar.module.css';

// ── Icon helpers ──────────────────────────────────────────────────────────────
const Icon = ({ path, viewBox = '0 0 24 24' }) => (
  <svg width="18" height="18" viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {path}
  </svg>
);

// ── Nav item definitions per role ─────────────────────────────────────────────
const NAV_CONFIG = {
  'Fleet Manager': [
    { label: 'Dashboard',     to: '/dashboard',   icon: <Icon path={<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>} /> },
    { label: 'Vehicles',      to: '/vehicles',    icon: <Icon path={<><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>} /> },
    { label: 'Drivers',       to: '/drivers',     icon: <Icon path={<><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>} /> },
    { label: 'Trips',         to: '/trips',       icon: <Icon path={<><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></>} /> },
    { label: 'Maintenance',   to: '/maintenance', icon: <Icon path={<><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></>} /> },
    { label: 'Fuel & Expenses', to: '/fuel',      icon: <Icon path={<><path d="M3 22V8l9-6 9 6v14"/><path d="M10 22V12h4v10"/></>} /> },
    { label: 'Analytics',     to: '/analytics',   icon: <Icon path={<><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>} /> },
    { label: 'Settings',      to: '/settings',    icon: <Icon path={<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></>} /> },
    { label: 'Users',         to: '/users',       icon: <Icon path={<><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>} />, highlight: true },
  ],
  'Driver': [
    { label: 'Dashboard',     to: '/dashboard',   icon: <Icon path={<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>} /> },
    { label: 'My Trips',      to: '/trips',       icon: <Icon path={<><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></>} /> },
  ],
  'Safety Officer': [
    { label: 'Dashboard',     to: '/dashboard',   icon: <Icon path={<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>} /> },
    { label: 'Drivers',       to: '/drivers',     icon: <Icon path={<><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>} /> },
    { label: 'Vehicles',      to: '/vehicles',    icon: <Icon path={<><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>} /> },
    { label: 'Trips',         to: '/trips',       icon: <Icon path={<><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></>} /> },
  ],
  'Financial Analyst': [
    { label: 'Dashboard',     to: '/dashboard',   icon: <Icon path={<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>} /> },
    { label: 'Fuel & Expenses', to: '/fuel',      icon: <Icon path={<><path d="M3 22V8l9-6 9 6v14"/><path d="M10 22V12h4v10"/></>} /> },
    { label: 'Analytics',     to: '/analytics',   icon: <Icon path={<><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>} /> },
    { label: 'Vehicles',      to: '/vehicles',    icon: <Icon path={<><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>} /> },
    { label: 'Trips',         to: '/trips',       icon: <Icon path={<><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></>} /> },
  ],
};

// Role badge colors
const ROLE_COLORS = {
  'Fleet Manager':    { bg: 'rgba(255,138,0,0.15)', color: '#FF8A00' },
  'Driver':           { bg: 'rgba(34,197,94,0.15)',  color: '#22c55e' },
  'Safety Officer':   { bg: 'rgba(14,165,233,0.15)', color: '#0ea5e9' },
  'Financial Analyst':{ bg: 'rgba(168,85,247,0.15)', color: '#a855f7' },
};

function Sidebar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = NAV_CONFIG[role] || NAV_CONFIG['Driver'];
  const roleStyle = ROLE_COLORS[role] || { bg: 'rgba(255,255,255,0.08)', color: '#94a3b8' };

  const handleLogout = async () => {
    setLoggingOut(true);
    setTimeout(() => {
      logout();
      navigate('/login', { replace: true });
    }, 300);
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <aside className={styles.sidebar} aria-label="Main navigation">
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.brandIcon}>
          <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
            <path d="M4 20h16v4H4zM4 10h14v6H4z" fill="white" opacity="0.9"/>
            <circle cx="8" cy="24" r="2.5" fill="white"/>
            <circle cx="17" cy="24" r="2.5" fill="white"/>
            <path d="M18 13h6l4 4v5h-10V13z" fill="white" opacity="0.85"/>
            <circle cx="22" cy="24" r="2.5" fill="white"/>
          </svg>
        </div>
        <span className={styles.brandName}>TransitOps</span>
      </div>

      {/* User profile */}
      <div className={styles.userBlock}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.userInfo}>
          <span className={styles.userName}>{user?.name || 'User'}</span>
          <span className={styles.roleBadge} style={{ background: roleStyle.bg, color: roleStyle.color }}>
            {role || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className={styles.nav} aria-label="Application navigation">
        <ul className={styles.navList}>
          {navItems.map(({ label, to, icon, highlight }) => (
            <li key={to} className={styles.navItem}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  [
                    styles.navLink,
                    isActive ? styles.navLinkActive : '',
                    highlight ? styles.navLinkHighlight : '',
                  ].join(' ')
                }
              >
                <span className={styles.navIcon}>{icon}</span>
                <span className={styles.navLabel}>{label}</span>
                {highlight && <span className={styles.highlightDot}></span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Spacer */}
      <div className={styles.spacer} />

      {/* Logout */}
      <div className={styles.footer}>
        <button
          id="sidebar-logout-btn"
          className={`${styles.logoutBtn} ${loggingOut ? styles.logoutBtnActive : ''}`}
          onClick={handleLogout}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
