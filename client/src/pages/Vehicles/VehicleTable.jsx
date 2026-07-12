/**
 * pages/Vehicles/VehicleTable.jsx
 *
 * Reusable table component for displaying fleet vehicle records.
 * Columns: Registration Number, Vehicle Name, Vehicle Type, Capacity, Odometer, Acquisition Cost, Status
 */

import React from 'react';
import styles from './VehicleTable.module.css';

// Helper to format currency values
const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
};

// Helper to format odometer values
const formatOdometer = (value) => {
  return new Intl.NumberFormat('en-US').format(value) + ' km';
};

// Helper to format capacity based on type
const formatCapacity = (capacity, type) => {
  if (type === 'Truck') {
    return `${capacity} Tons`;
  }
  return `${capacity} Seats`;
};

function VehicleTable({ vehicles, onEdit, onDelete }) {
  return (
    <div className={styles.tableContainer}>
      {vehicles.length > 0 ? (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Registration Number</th>
              <th>Vehicle Name</th>
              <th>Vehicle Type</th>
              <th>Capacity</th>
              <th>Odometer</th>
              <th>Acquisition Cost</th>
              <th>Status</th>
              {(onEdit || onDelete) && <th aria-label="Actions"></th>}
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className={styles.tableRow}>
                <td className={styles.regNumber}>{v.registration_number}</td>
                <td className={styles.vehicleName}>{v.vehicle_name}</td>
                <td>
                  <span className={styles.typeBadge}>{v.vehicle_type}</span>
                </td>
                <td className={styles.numericCell}>
                  {formatCapacity(v.maximum_load_capacity, v.vehicle_type)}
                </td>
                <td className={styles.numericCell}>
                  {formatOdometer(v.odometer)}
                </td>
                <td className={styles.numericCell}>
                  {formatCurrency(v.acquisition_cost)}
                </td>
                <td>
                  <span
                     className={`${styles.statusBadge} ${
                       v.status === 'Available'
                         ? styles.badgeAvailable
                         : v.status === 'On Trip'
                         ? styles.badgeOnTrip
                         : v.status === 'In Shop'
                         ? styles.badgeInShop
                         : styles.badgeRetired
                     }`}
                  >
                    {v.status}
                  </span>
                </td>
                {(onEdit || onDelete) && (
                  <td>
                    <div className={styles.actionsCell}>
                      {onEdit && (
                        <button
                          className={styles.editButton}
                          onClick={() => onEdit(v)}
                          title="Edit vehicle record"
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
                          onClick={() => onDelete(v.id)}
                          title="Delete vehicle record"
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
            ))}
          </tbody>
        </table>
      ) : (
        <div className={styles.emptyState}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="9" x2="15" y2="9" />
            <line x1="9" y1="13" x2="15" y2="13" />
            <line x1="9" y1="17" x2="11" y2="17" />
          </svg>
          <p>No vehicles found matching the filter criteria.</p>
        </div>
      )}
    </div>
  );
}

export default VehicleTable;
