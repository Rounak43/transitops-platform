import React from 'react';
import MaintenanceStatusBadge from './MaintenanceStatusBadge.jsx';
import styles from './Maintenance.module.css';

function MaintenanceTable({ logs, onUpdateStatus, onDeleteLog }) {
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.logsTable}>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Issue</th>
            <th>Maintenance Type</th>
            <th>Start Date</th>
            <th>Expected Completion</th>
            <th>Status</th>
            <th>Cost</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {logs.length > 0 ? (
            logs.map((log) => (
              <tr key={log.id}>
                <td className={styles.vehicleCell}>{log.vehicle}</td>
                <td className={styles.issueCell} title={log.issue}>{log.issue}</td>
                <td>{log.type}</td>
                <td className={styles.dateCell}>{log.startDate}</td>
                <td className={styles.dateCell}>{log.expectedCompletion || '—'}</td>
                <td>
                  <MaintenanceStatusBadge status={log.status} />
                </td>
                <td className={styles.costCell}>
                  {log.cost ? `₹${log.cost.toLocaleString('en-IN')}` : '—'}
                </td>
                <td>
                  <div className={styles.actionButtons}>
                    <button
                      onClick={() => onUpdateStatus(log.id)}
                      className={styles.actionBtnIcon}
                      title="Update Status"
                      disabled={log.status === 'Completed'}
                    >
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => onDeleteLog(log.id)}
                      className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                      title="Delete Ticket"
                    >
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className={styles.noDataCell}>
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
