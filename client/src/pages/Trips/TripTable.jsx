import React from 'react';
import TripStatusBadge from './TripStatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './Trips.module.css';

function TripTable({ trips, vehicles, drivers, onUpdateStatus, onEdit, onCancelTrip, onDelete }) {
  const { role } = useAuth();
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
            {role === 'Fleet Manager' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {trips.length > 0 ? (
            trips.map((trip) => {
              const vehicle = vehicles.find((v) => v.id === trip.vehicle_id);
              const driver = drivers.find((d) => d.id === trip.driver_id);

              const vehicleLabel = vehicle
                ? `${vehicle.registration_number} (${vehicle.vehicle_name})`
                : `Vehicle #${trip.vehicle_id}`;

              const driverLabel = driver
                ? `${driver.name} (${driver.license_number})`
                : `Driver #${trip.driver_id}`;

              return (
                <tr key={trip.id}>
                  <td className={styles.tripId}>{trip.id}</td>
                  <td>{vehicleLabel}</td>
                  <td>{driverLabel}</td>
                  <td>{trip.source}</td>
                  <td>{trip.destination}</td>
                  <td>{trip.cargo_weight} kg</td>
                  <td>{trip.planned_distance} km</td>
                  <td>
                    <TripStatusBadge status={trip.trip_status} />
                  </td>
                  <td className={styles.dateCell}>
                    {trip.dispatch_time ? new Date(trip.dispatch_time).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    }) : '—'}
                  </td>
                  {role === 'Fleet Manager' && (
                    <td>
                      <div className={styles.actionButtons}>
                        {onUpdateStatus && (
                          <button
                            onClick={() => onUpdateStatus(trip)}
                            className={styles.actionBtnIcon}
                            title="Progress Status"
                            disabled={trip.trip_status === 'Completed' || trip.trip_status === 'Cancelled'}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                            </svg>
                          </button>
                        )}

                        {onEdit && (
                          <button
                            onClick={() => onEdit(trip)}
                            className={styles.actionBtnIcon}
                            title="Edit Trip"
                            disabled={trip.trip_status === 'Completed' || trip.trip_status === 'Cancelled'}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                        )}

                        {onCancelTrip && (
                          <button
                            onClick={() => onCancelTrip(trip.id)}
                            className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                            title="Cancel Trip"
                            disabled={trip.trip_status === 'Completed' || trip.trip_status === 'Cancelled'}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M18.36 6.64a9 9 0 1 1-12.73 0M12 2v10"/>
                            </svg>
                          </button>
                        )}

                        {onDelete && (
                          <button
                            onClick={() => onDelete(trip.id)}
                            className={`${styles.actionBtnIcon} ${styles.actionBtnDanger}`}
                            title="Delete Trip"
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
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
            })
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
