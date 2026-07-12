/**
 * FuelExpensesTable.jsx
 *
 * Dual-mode table: renders Fuel Logs or Expenses based on `mode` prop.
 */

import React from 'react';
import styles from './FuelExpenses.module.css';

const EXPENSE_TYPE_BADGE = {
  Toll:          styles.badgeToll,
  Parking:       styles.badgeParking,
  Repair:        styles.badgeRepair,
  Fine:          styles.badgeFine,
  Miscellaneous: styles.badgeMisc,
  Other:         styles.badgeOther,
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

// ─── Fuel Logs Table ────────────────────────────────────────────────────────
function FuelTable({ items, vehicles, trips, onEdit, onDelete }) {
  const showActions = !!onEdit || !!onDelete;
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.expensesTable}>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Trip</th>
            <th>Fuel Date</th>
            <th>Quantity (L)</th>
            <th>Fuel Cost</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((item) => {
              const vehicle = vehicles.find((v) => v.id === item.vehicle_id);
              const trip    = trips.find((t) => t.id === item.trip_id);
              const vehicleLabel = vehicle
                ? `${vehicle.registration_number}`
                : `Vehicle #${item.vehicle_id}`;
              const tripLabel = trip
                ? `#${trip.id} — ${trip.source} → ${trip.destination}`
                : item.trip_id ? `Trip #${item.trip_id}` : '—';

              return (
                <tr key={item.id}>
                  <td className={styles.vehicleCell}>{vehicleLabel}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{tripLabel}</td>
                  <td className={styles.dateCell}>{formatDate(item.fuel_date)}</td>
                  <td className={styles.numberCell}>{item.fuel_liters ? `${item.fuel_liters} L` : '—'}</td>
                  <td className={styles.costCell}>
                    {item.fuel_cost ? `₹${Number(item.fuel_cost).toLocaleString('en-IN')}` : '—'}
                  </td>
                  {showActions && (
                    <td>
                      <div className={styles.actionButtons}>
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className={styles.actionBtnIcon}
                            title="Edit"
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 20h9"/>
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                            </svg>
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item.id)}
                            className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                            title="Delete"
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="6" className={styles.noDataCell}>No fuel logs found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ─── Expenses Table ──────────────────────────────────────────────────────────
function ExpenseTable({ items, vehicles, trips, onEdit, onDelete }) {
  const showActions = !!onEdit || !!onDelete;
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.expensesTable}>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Trip</th>
            <th>Expense Type</th>
            <th>Expense Date</th>
            <th>Amount</th>
            <th>Remarks</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((item) => {
              const vehicle = vehicles.find((v) => v.id === item.vehicle_id);
              const trip    = trips.find((t) => t.id === item.trip_id);
              const vehicleLabel = vehicle
                ? `${vehicle.registration_number}`
                : `Vehicle #${item.vehicle_id}`;
              const tripLabel = trip
                ? `#${trip.id} — ${trip.source} → ${trip.destination}`
                : item.trip_id ? `Trip #${item.trip_id}` : '—';
              const badgeClass = EXPENSE_TYPE_BADGE[item.expense_type] || styles.badgeOther;

              return (
                <tr key={item.id}>
                  <td className={styles.vehicleCell}>{vehicleLabel}</td>
                  <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{tripLabel}</td>
                  <td>
                    <span className={`${styles.badge} ${badgeClass}`}>{item.expense_type}</span>
                  </td>
                  <td className={styles.dateCell}>{formatDate(item.expense_date)}</td>
                  <td className={`${styles.costCell} ${styles.boldText}`}>
                    {item.amount ? `₹${Number(item.amount).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.remarks || '—'}
                  </td>
                  {showActions && (
                    <td>
                      <div className={styles.actionButtons}>
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className={styles.actionBtnIcon}
                            title="Edit"
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 20h9"/>
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                            </svg>
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item.id)}
                            className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                            title="Delete"
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" className={styles.noDataCell}>No expense records found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ─── Unified export ──────────────────────────────────────────────────────────
function FuelExpensesTable({ mode, items, vehicles, trips, onEdit, onDelete }) {
  if (mode === 'fuel') {
    return (
      <FuelTable
        items={items}
        vehicles={vehicles}
        trips={trips}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
  }
  return (
    <ExpenseTable
      items={items}
      vehicles={vehicles}
      trips={trips}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

export default FuelExpensesTable;
