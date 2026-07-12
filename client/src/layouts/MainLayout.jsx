/**
 * layouts/MainLayout.jsx
 *
 * Application shell layout — renders Sidebar + Navbar + page content.
 * All authenticated pages are rendered as children of this layout via
 * React Router's nested <Outlet />.
 *
 * Structure:
 *   <div.shell>
 *     <Sidebar />                   ← fixed left column
 *     <div.main>
 *       <Navbar />                  ← top bar
 *       <main.content>
 *         <Outlet />                ← current page renders here
 *       </main.content>
 *     </div.main>
 *   </div.shell>
 */

import React from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from '../components/Sidebar/Sidebar.jsx';
import Navbar  from '../components/Navbar/Navbar.jsx';
import styles  from './MainLayout.module.css';

function MainLayout() {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.main}>
        <Navbar />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
