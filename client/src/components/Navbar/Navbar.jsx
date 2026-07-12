/**
 * components/Navbar/Navbar.jsx
 *
 * Top application bar — shows page title + logged-in user info.
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './Navbar.module.css';

const PAGE_TITLES = {
  '/dashboard':   'Dashboard',
  '/vehicles':    'Vehicles',
  '/drivers':     'Drivers',
  '/trips':       'Trips',
  '/maintenance': 'Maintenance',
  '/fuel':        'Fuel & Expenses',
  '/analytics':   'Analytics',
  '/settings':    'Settings',
  '/users':       'User Management',
};

function getPageTitle(pathname) {
  return PAGE_TITLES[pathname] || pathname.split('/').filter(Boolean)[0]?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Dashboard';
}

function Navbar() {
  const location  = useLocation();
  const { user, role } = useAuth();
  const pageTitle = getPageTitle(location.pathname);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <header className={styles.navbar} role="banner">
      <div className={styles.left}>
        <h2 className={styles.pageTitle}>{pageTitle}</h2>
        <span className={styles.dateStr}>{dateStr}</span>
      </div>

      <div className={styles.actions}>
        {/* Notification bell placeholder */}
        <button className={styles.iconBtn} aria-label="Notifications" title="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 01-3.46 0"/>
          </svg>
          <span className={styles.notifDot}></span>
        </button>

        {/* User chip */}
        <div className={styles.userChip}>
          <div className={styles.chipAvatar}>
            {user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U'}
          </div>
          <div className={styles.chipInfo}>
            <span className={styles.chipName}>{user?.name || 'User'}</span>
            <span className={styles.chipRole}>{role || ''}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
