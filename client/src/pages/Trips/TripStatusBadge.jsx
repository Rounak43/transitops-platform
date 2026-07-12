import React from 'react';
import styles from './Trips.module.css';

function TripStatusBadge({ status }) {
  // Safe normalization of status values
  const normalizedStatus = (status || '').toLowerCase();
  
  let badgeClass = '';
  switch (normalizedStatus) {
    case 'draft':
      badgeClass = styles.badgeDraft;
      break;
    case 'dispatched':
      badgeClass = styles.badgeDispatched;
      break;
    case 'completed':
      badgeClass = styles.badgeCompleted;
      break;
    case 'cancelled':
      badgeClass = styles.badgeCancelled;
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

export default TripStatusBadge;
