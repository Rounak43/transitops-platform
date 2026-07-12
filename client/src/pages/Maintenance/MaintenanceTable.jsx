import React from 'react';
import MaintenanceStatusBadge from './MaintenanceStatusBadge.jsx';
import styles from './Maintenance.module.css';

function MaintenanceTable({ logs, vehicles, onEdit, onUpdateStatus, onDeleteLog }) {
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.logsTable}>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Service Type</th>
            <th>Description</th>
            <th>Service Date</th>
            <th>Status</th>
            <th>Cost</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {logs.length > 0 ? (
            logs.map((log) => {
              const vehicle = vehicles.find((v) => v.id === log.vehicle_id);
              const vehicleLabel = vehicle
                ? `${vehicle.registration_number} (${vehicle.vehicle_name})`
                : `Vehicle #${log.vehicle_id}`;

              return (
                <tr key={log.id}>
                  <td className={styles.vehicleCell}>{vehicleLabel}</td>
                  <td>{log.service_type}</td>
                  <td className={styles.issueCell} title={log.description}>
                    {log.description || '—'}
                  </td>
                  <td className={styles.dateCell}>
                    {log.start_date
                      ? new Date(log.start_date).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })
                      : '—'}
                  </td>
                  <td>
                    <MaintenanceStatusBadge status={log.maintenance_status} />
                  </td>
                  <td className={styles.costCell}>
                    {log.cost ? `₹${Number(log.cost).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td>
                    <div className={styles.actionButtons}>
                      {/* Progress to Completed */}
                      <button
                        onClick={() => onUpdateStatus(log)}
                        className={styles.actionBtnIcon}
                        title="Mark as Completed"
                        disabled={log.maintenance_status === 'Completed'}
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </button>

                      {/* Edit */}
                      {onEdit && (
                        <button
                          onClick={() => onEdit(log)}
                          className={styles.actionBtnIcon}
                          title="Edit Record"
                        >
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9"/>
                            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                          </svg>
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                        title="Delete Record"
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" className={styles.noDataCell}>
                No maintenance records match the search parameters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default MaintenanceTable;
