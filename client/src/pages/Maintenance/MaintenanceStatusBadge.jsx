import React from 'react';
import styles from './Maintenance.module.css';

function MaintenanceStatusBadge({ status }) {
  const normalizedStatus = (status || '').toLowerCase();

  let badgeClass = '';
  switch (normalizedStatus) {
    case 'active':
      badgeClass = styles.badgeInProgress;
      break;
    case 'completed':
      badgeClass = styles.badgeCompleted;
      break;
    default:
      badgeClass = styles.badgeDefault;
  }

  return (
    <span className={`${styles.badge} ${badgeClass}`}>
      {status}
    </span>
  );
}

export default MaintenanceStatusBadge;
