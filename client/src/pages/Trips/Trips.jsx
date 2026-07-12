import React, { useState } from 'react';
import TripTable from './TripTable.jsx';
import styles from './Trips.module.css';

// Initial Dummy Data
const INITIAL_TRIPS = [
  { id: 'TRIP-2001', vehicle: 'MH-12-GQ-4567', driver: 'Rajesh Kumar', source: 'Mumbai', destination: 'Pune', cargoWeight: 1200, distance: 150, status: 'Dispatched', dispatchDate: '2026-07-12' },
  { id: 'TRIP-2002', vehicle: 'DL-01-AP-9012', driver: 'Sandeep Singh', source: 'Delhi', destination: 'Bengaluru', cargoWeight: 3500, distance: 2100, status: 'Draft', dispatchDate: '2026-07-15' },
  { id: 'TRIP-2003', vehicle: 'KA-51-MB-3456', driver: 'Anwar Ali', source: 'Bengaluru', destination: 'Chennai', cargoWeight: 800, distance: 350, status: 'Completed', dispatchDate: '2026-07-10' },
  { id: 'TRIP-2004', vehicle: 'TS-09-UB-8877', driver: 'Karthik Rao', source: 'Hyderabad', destination: 'Mumbai', cargoWeight: 2200, distance: 720, status: 'Dispatched', dispatchDate: '2026-07-12' },
  { id: 'TRIP-2005', vehicle: 'MH-12-GQ-4567', driver: 'Rajesh Kumar', source: 'Pune', destination: 'Hyderabad', cargoWeight: 1500, distance: 560, status: 'Completed', dispatchDate: '2026-07-08' },
  { id: 'TRIP-2006', vehicle: 'DL-01-AP-9012', driver: 'Sandeep Singh', source: 'Delhi', destination: 'Mumbai', cargoWeight: 3100, distance: 1400, status: 'Cancelled', dispatchDate: '2026-07-11' },
];

const SOURCES = ['All Sources', 'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune'];
const DESTINATIONS = ['All Destinations', 'Pune', 'Bengaluru', 'Chennai', 'Mumbai', 'Hyderabad'];
const STATUSES = ['All Statuses', 'Draft', 'Dispatched', 'Completed', 'Cancelled'];

const VEHICLES = ['MH-12-GQ-4567', 'DL-01-AP-9012', 'KA-51-MB-3456', 'TS-09-UB-8877', 'TN-07-CS-1122'];
const DRIVERS = ['Rajesh Kumar', 'Sandeep Singh', 'Anwar Ali', 'Karthik Rao', 'Vikram Rathore'];

function Trips() {
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  
  // Filters
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [destFilter, setDestFilter] = useState('All Destinations');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  
  // Modal toggle
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields State
  const [newTripId, setNewTripId] = useState('');
  const [newVehicle, setNewVehicle] = useState(VEHICLES[0]);
  const [newDriver, setNewDriver] = useState(DRIVERS[0]);
  const [newSource, setNewSource] = useState('Mumbai');
  const [newDestination, setNewDestination] = useState('Pune');
  const [newCargoWeight, setNewCargoWeight] = useState(1500);
  const [newDistance, setNewDistance] = useState(150);
  const [newStatus, setNewStatus] = useState('Draft');
  const [newDispatchDate, setNewDispatchDate] = useState('');

  // Handle adding a trip
  const handleAddTripSubmit = (e) => {
    e.preventDefault();
    if (!newTripId) {
      alert('Please fill out Trip ID');
      return;
    }

    const newTrip = {
      id: newTripId.toUpperCase().trim(),
      vehicle: newVehicle,
      driver: newDriver,
      source: newSource,
      destination: newDestination,
      cargoWeight: Number(newCargoWeight),
      distance: Number(newDistance),
      status: newStatus,
      dispatchDate: newDispatchDate || new Date().toISOString().slice(0, 10),
    };

    setTrips([newTrip, ...trips]);
    setIsModalOpen(false);

    // Reset Form Fields
    setNewTripId('');
    setNewCargoWeight(1500);
    setNewDistance(150);
    setNewDispatchDate('');
    setNewStatus('Draft');
  };

  // Actions inside table
  const handleUpdateStatus = (tripId) => {
    setTrips(prevTrips =>
      prevTrips.map(trip => {
        if (trip.id === tripId) {
          let nextStatus = 'Draft';
          if (trip.status === 'Draft') nextStatus = 'Dispatched';
          else if (trip.status === 'Dispatched') nextStatus = 'Completed';
          return { ...trip, status: nextStatus };
        }
        return trip;
      })
    );
  };

  const handleCancelTrip = (tripId) => {
    setTrips(prevTrips =>
      prevTrips.map(trip =>
        trip.id === tripId ? { ...trip, status: 'Cancelled' } : trip
      )
    );
  };

  // Filter Logic
  const filteredTrips = trips.filter(trip => {
    const matchesSearch = 
      trip.id.toLowerCase().includes(search.toLowerCase()) ||
      trip.driver.toLowerCase().includes(search.toLowerCase()) ||
      trip.vehicle.toLowerCase().includes(search.toLowerCase());
      
    const matchesSource = sourceFilter === 'All Sources' || trip.source === sourceFilter;
    const matchesDest = destFilter === 'All Destinations' || trip.destination === destFilter;
    const matchesStatus = statusFilter === 'All Statuses' || trip.status === statusFilter;

    return matchesSearch && matchesSource && matchesDest && matchesStatus;
  });

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Trip Dispatch Management</h1>
          <p className={styles.subtitle}>Track cargo movement, plan routes, and dispatch drivers</p>
        </div>
      </div>

      {/* ── Top Filters & Actions Bar ── */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          {/* Search Box */}
          <div className={styles.inputWrapper}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search Trip ID, Driver, Vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className={styles.filterSelect}
          >
            {SOURCES.map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>

          {/* Destination Filter */}
          <select
            value={destFilter}
            onChange={(e) => setDestFilter(e.target.value)}
            className={styles.filterSelect}
          >
            {DESTINATIONS.map(dest => (
              <option key={dest} value={dest}>{dest}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            {STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Add Trip Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className={styles.addBtn}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Add Trip
        </button>
      </div>

      {/* ── Trips Table Reusable Component ── */}
      <TripTable 
        trips={filteredTrips} 
        onUpdateStatus={handleUpdateStatus}
        onCancelTrip={handleCancelTrip}
      />

      {/* ── Add Trip Modal ── */}
      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Create & Schedule New Trip</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddTripSubmit} className={styles.modalForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Trip ID / Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TRIP-2007"
                    value={newTripId}
                    onChange={(e) => setNewTripId(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle</label>
                  <select
                    value={newVehicle}
                    onChange={(e) => setNewVehicle(e.target.value)}
                    className={styles.formSelect}
                  >
                    {VEHICLES.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Driver</label>
                  <select
                    value={newDriver}
                    onChange={(e) => setNewDriver(e.target.value)}
                    className={styles.formSelect}
                  >
                    {DRIVERS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Source City</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className={styles.formSelect}
                  >
                    {SOURCES.filter(s => s !== 'All Sources').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Destination City</label>
                  <select
                    value={newDestination}
                    onChange={(e) => setNewDestination(e.target.value)}
                    className={styles.formSelect}
                  >
                    {DESTINATIONS.filter(d => d !== 'All Destinations').map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Cargo Weight (kg)</label>
                  <input
                    type="number"
                    value={newCargoWeight}
                    onChange={(e) => setNewCargoWeight(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Distance (km)</label>
                  <input
                    type="number"
                    value={newDistance}
                    onChange={(e) => setNewDistance(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Dispatch Date</label>
                  <input
                    type="date"
                    value={newDispatchDate}
                    onChange={(e) => setNewDispatchDate(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Dispatched">Dispatched</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={styles.formBtnSecondary}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.formBtnPrimary}
                >
                  Create Trip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Trips;
