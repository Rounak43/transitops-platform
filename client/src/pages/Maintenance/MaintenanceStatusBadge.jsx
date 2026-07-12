import React from 'react';
import styles from './Maintenance.module.css';

function MaintenanceStatusBadge({ status }) {
  const normalizedStatus = (status || '').toLowerCase();
  
  let badgeClass = '';
  switch (normalizedStatus) {
    case 'scheduled':
      badgeClass = styles.badgeScheduled;
      break;
    case 'in progress':
    case 'in_progress':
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
