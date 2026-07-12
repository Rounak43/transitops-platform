/**
 * components/Navbar/Navbar.jsx
 *
 * Top application bar — sits above the content area.
 * Currently shows the current page title derived from the route.
 *
 * Extend this component to add:
 *   - User avatar / profile menu
 *   - Notifications bell
 *   - Global search bar
 *   - Theme toggle
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import styles from './Navbar.module.css';

/** Derive a human-readable page title from the current pathname */
function getPageTitle(pathname) {
  const segment = pathname.split('/').filter(Boolean)[0] || 'dashboard';
  // Convert kebab-case / camelCase to Title Case
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function Navbar() {
  const location  = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <header className={styles.navbar} role="banner">
      <h2 className={styles.pageTitle}>{pageTitle}</h2>
      {/* Right-side actions — add user menu / notifications here */}
      <div className={styles.actions}>
        {/* Placeholder */}
      </div>
    </header>
  );
}

export default Navbar;
