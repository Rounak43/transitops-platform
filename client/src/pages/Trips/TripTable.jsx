import React from 'react';
import TripStatusBadge from './TripStatusBadge.jsx';
import styles from './Trips.module.css';

function TripTable({ trips, onUpdateStatus, onCancelTrip }) {
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.tripsTable}>
        <thead>
          <tr>
            <th>Trip ID</th>
            <th>Vehicle</th>
            <th>Driver</th>
            <th>Source</th>
            <th>Destination</th>
            <th>Cargo Weight</th>
            <th>Distance</th>
            <th>Status</th>
            <th>Dispatch Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {trips.length > 0 ? (
            trips.map((trip) => (
              <tr key={trip.id}>
                <td className={styles.tripId}>{trip.id}</td>
                <td>{trip.vehicle}</td>
                <td>{trip.driver}</td>
                <td>{trip.source}</td>
                <td>{trip.destination}</td>
                <td>{trip.cargoWeight} kg</td>
                <td>{trip.distance} km</td>
                <td>
                  <TripStatusBadge status={trip.status} />
                </td>
                <td className={styles.dateCell}>
                  {trip.dispatchDate ? new Date(trip.dispatchDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  }) : '—'}
                </td>
                <td>
                  <div className={styles.actionButtons}>
                    <button
                      onClick={() => onUpdateStatus(trip.id)}
                      className={styles.actionBtnIcon}
                      title="Progress Status"
                      disabled={trip.status === 'Completed' || trip.status === 'Cancelled'}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => onCancelTrip(trip.id)}
                      className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                      title="Cancel Trip"
                      disabled={trip.status === 'Completed' || trip.status === 'Cancelled'}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18.36 6.64a9 9 0 1 1-12.73 0M12 2v10"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10" className={styles.noDataCell}>
                No trips match the specified filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TripTable;
