import React from 'react';
import styles from './FuelExpenses.module.css';

function FuelExpensesCard({ title, value, subtext, iconType }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardInfo}>
        <span className={styles.cardLabel}>{title}</span>
        <span className={styles.cardValue}>{value}</span>
        {subtext && <span className={styles.cardSubtext}>{subtext}</span>}
      </div>
      <div className={`${styles.cardIcon} ${styles[`icon_${iconType}`]}`}>
        {iconType === 'fuel' && (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 22V2h11v20H3z"/>
            <path d="M14 6h4a2 2 0 0 1 2 2v6"/>
            <circle cx="9" cy="8" r="2"/>
          </svg>
        )}
        {iconType === 'maintenance' && (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        )}
        {iconType === 'total' && (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        )}
        {iconType === 'efficiency' && (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-13-7-13S5 10.7 5 15a7 7 0 0 0 7 7z"/>
          </svg>
        )}
      </div>
    </div>
  );
}

export default FuelExpensesCard;
