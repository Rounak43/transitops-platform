import React from 'react';
import styles from './Analytics.module.css';

function AnalyticsCard({ title, value, change, isPositive, description }) {
  return (
    <div className={styles.card}>
      <span className={styles.cardLabel}>{title}</span>
      <div className={styles.cardMain}>
        <span className={styles.cardValue}>{value}</span>
        {change && (
          <span className={`${styles.cardTrend} ${isPositive ? styles.trendUp : styles.trendDown}`}>
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>
      {description && <span className={styles.cardDesc}>{description}</span>}
    </div>
  );
}

export default AnalyticsCard;
