/**
 * components/Sidebar/Sidebar.jsx
 *
 * Fixed left navigation sidebar.
 * Navigation items map 1-to-1 to the application's route structure.
 * Active link is highlighted automatically via NavLink's `isActive` prop.
 *
 * To add a new route:
 *   1. Add an entry to the NAV_ITEMS array below.
 *   2. Register the route in routes/AppRoutes.jsx.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './Sidebar.module.css';

/** Navigation item definitions — edit here to add / reorder links */
const NAV_ITEMS = [
  { label: 'Dashboard',      to: '/dashboard'   },
  { label: 'Vehicles',       to: '/vehicles'    },
  { label: 'Drivers',        to: '/drivers'     },
  { label: 'Trips',          to: '/trips'       },
  { label: 'Maintenance',    to: '/maintenance' },
  { label: 'Fuel Expenses',  to: '/fuel'        },
  { label: 'Analytics',      to: '/analytics'   },
  { label: 'Settings',       to: '/settings'    },
];

function Sidebar() {
  return (
    <aside className={styles.sidebar} aria-label="Main navigation">
      {/* Brand / Logo area */}
      <div className={styles.brand}>
        <span className={styles.brandName}>TransitOps</span>
      </div>

      {/* Navigation links */}
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {NAV_ITEMS.map(({ label, to }) => (
            <li key={to} className={styles.navItem}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  [styles.navLink, isActive ? styles.navLinkActive : ''].join(' ')
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
