/**
 * pages/Drivers/DriverTable.jsx
 *
 * Reusable table component for displaying driver logs.
 * Columns: Driver Name, License Number, License Category, Expiry Date, Contact Number, Trip Completion %, Safety Score, Status
 */

import React from 'react';
import styles from './DriverTable.module.css';

// Helper to format dates nicely
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

function DriverTable({ drivers, onEdit, onDelete }) {
  return (
    <div className={styles.tableContainer}>
      {drivers.length > 0 ? (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Driver Name</th>
              <th>License Number</th>
              <th>License Category</th>
              <th>Expiry Date</th>
              <th>Contact Number</th>
              <th>Trip Completion %</th>
              <th>Safety Score</th>
              <th>Status</th>
              {(onEdit || onDelete) && <th aria-label="Actions"></th>}
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => {
              // Expiry check for visual warning alert
              const isExpired = new Date(d.license_expiry_date) < new Date();
              const tripCompletionVal = d.tripCompletion !== undefined ? d.tripCompletion : 100;

              return (
                <tr key={d.id} className={styles.tableRow}>
                  <td className={styles.driverName}>{d.name}</td>
                  <td className={styles.licenseNum}>{d.license_number}</td>
                  <td>
                    <span className={styles.categoryBadge}>{d.license_category}</span>
                  </td>
                  <td className={`${styles.dateCell} ${isExpired ? styles.expiredDate : ''}`}>
                    {formatDate(d.license_expiry_date)}
                    {isExpired && <span className={styles.expiredLabel} title="License Expired">Expired</span>}
                  </td>
                  <td className={styles.contactNum}>{d.contact_number}</td>
                  <td className={styles.numericCell}>
                    <div className={styles.completionContainer}>
                      <span className={styles.numericVal}>{tripCompletionVal}%</span>
                      <div className={styles.miniProgressBg}>
                        <div
                          className={styles.miniProgressFill}
                          style={{
                            width: `${tripCompletionVal}%`,
                            backgroundColor: tripCompletionVal > 90 ? 'var(--color-success)' : 'var(--color-primary)',
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className={styles.numericCell}>
                    <span
                      className={`${styles.scoreVal} ${
                        d.safety_score >= 95
                          ? styles.scoreExcellent
                          : d.safety_score >= 85
                          ? styles.scoreGood
                          : styles.scorePoor
                      }`}
                    >
                      {d.safety_score}%
                    </span>
                  </td>
                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        d.status === 'Available'
                          ? styles.badgeAvailable
                          : d.status === 'On Trip'
                          ? styles.badgeOnTrip
                          : d.status === 'Off Duty'
                          ? styles.badgeOffDuty
                          : styles.badgeSuspended
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  {(onEdit || onDelete) && (
                    <td>
                      <div className={styles.actionsCell}>
                        {onEdit && (
                          <button
                            className={styles.editButton}
                            onClick={() => onEdit(d)}
                            title="Edit driver profile"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                        )}
                        {onDelete && (
                          <button
                            className={styles.deleteButton}
                            onClick={() => onDelete(d.id)}
                            title="Delete driver profile"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className={styles.emptyState}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <p>No drivers found matching the search criteria.</p>
        </div>
      )}
    </div>
  );
}

export default DriverTable;
