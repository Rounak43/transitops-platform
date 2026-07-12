import React, { useState, useEffect, useMemo } from 'react';
import TripTable from './TripTable.jsx';
import styles from './Trips.module.css';
import {
  getAllTrips,
  createTrip,
  updateTrip,
  deleteTrip
} from '../../services/tripApi';
import { getAllVehicles } from '../../services/vehicleApi';
import { getAllDrivers } from '../../services/driverApi';
import { useAuth } from '../../context/AuthContext.jsx';

const SOURCES = ['All Sources', 'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune'];
const DESTINATIONS = ['All Destinations', 'Pune', 'Bengaluru', 'Chennai', 'Mumbai', 'Hyderabad'];
const STATUSES = ['All Statuses', 'Draft', 'Dispatched', 'Completed', 'Cancelled'];

function Trips() {
  const { role, user } = useAuth();
  // ── Database & UI States ───────────────────────────────────────────────────
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [destFilter, setDestFilter] = useState('All Destinations');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  
  // Modal toggle
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);

  // Form Fields State
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [newSource, setNewSource] = useState('Mumbai');
  const [newDestination, setNewDestination] = useState('Pune');
  const [newCargoWeight, setNewCargoWeight] = useState(1500);
  const [newDistance, setNewDistance] = useState(150);
  const [newStatus, setNewStatus] = useState('Draft');
  const [formError, setFormError] = useState('');

  // ── Load Roster Data from Backend ──────────────────────────────────────────
  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tripsRes, vehiclesRes, driversRes] = await Promise.all([
        getAllTrips(),
        getAllVehicles(),
        getAllDrivers()
      ]);

      if (tripsRes.success) setTrips(tripsRes.data);
      if (vehiclesRes.success) setVehicles(vehiclesRes.data);
      if (driversRes.success) setDrivers(driversRes.data);

      if (!tripsRes.success || !vehiclesRes.success || !driversRes.success) {
        setError('Failed to sync all parameters with backend services.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while loading data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ── Reset Form Fields Helper ───────────────────────────────────────────────
  const resetForm = () => {
    setEditingTrip(null);
    setSelectedVehicleId(vehicles.length > 0 ? String(vehicles[0].id) : '');
    setSelectedDriverId(drivers.length > 0 ? String(drivers[0].id) : '');
    setNewSource('Mumbai');
    setNewDestination('Pune');
    setNewCargoWeight(1500);
    setNewDistance(150);
    setNewStatus('Draft');
    setFormError('');
  };

  // ── Open Modal for Create ──────────────────────────────────────────────────
  const handleOpenCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // ── Open Modal for Edit ────────────────────────────────────────────────────
  const handleOpenEditModal = (trip) => {
    setEditingTrip(trip);
    setSelectedVehicleId(String(trip.vehicle_id));
    setSelectedDriverId(String(trip.driver_id));
    setNewSource(trip.source);
    setNewDestination(trip.destination);
    setNewCargoWeight(trip.cargo_weight);
    setNewDistance(trip.planned_distance);
    setNewStatus(trip.trip_status);
    setFormError('');
    setIsModalOpen(true);
  };

  // ── Handle adding or updating a trip ───────────────────────────────────────
  const handleAddTripSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!selectedVehicleId || !selectedDriverId || !newSource || !newDestination) {
      setFormError('All asterisked fields are required.');
      setSubmitting(false);
      return;
    }

    const payload = {
      vehicle_id: parseInt(selectedVehicleId, 10),
      driver_id: parseInt(selectedDriverId, 10),
      source: newSource,
      destination: newDestination,
      cargo_weight: Number(newCargoWeight),
      planned_distance: Number(newDistance),
      trip_status: newStatus
    };

    try {
      if (editingTrip) {
        // Edit flow
        const res = await updateTrip(editingTrip.id, payload);
        if (res.success) {
          setSuccessMessage('Trip details updated successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          setIsModalOpen(false);
          resetForm();
          await fetchAllData();
        } else {
          setFormError(res.message || 'Failed to update trip.');
        }
      } else {
        // Create flow
        const res = await createTrip(payload);
        if (res.success) {
          setSuccessMessage('Trip scheduled and dispatched successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          setIsModalOpen(false);
          resetForm();
          await fetchAllData();
        } else {
          setFormError(res.message || 'Failed to dispatch trip.');
        }
      }
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        setFormError(err.errors.map((e) => e.message).join(' '));
      } else {
        setFormError(err.message || 'An error occurred while saving the trip.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ── Progress Status Progression (Draft -> Dispatched -> Completed) ────────
  const handleUpdateStatus = async (trip) => {
    setActionError('');
    setSuccessMessage('');

    let nextStatus = 'Draft';
    if (trip.trip_status === 'Draft') nextStatus = 'Dispatched';
    else if (trip.trip_status === 'Dispatched') nextStatus = 'Completed';
    else return;

    try {
      const res = await updateTrip(trip.id, { trip_status: nextStatus });
      if (res.success) {
        setSuccessMessage(`Trip status advanced to '${nextStatus}'.`);
        setTimeout(() => setSuccessMessage(''), 5000);
        await fetchAllData();
      } else {
        setActionError(res.message || 'Failed to progress trip status.');
      }
    } catch (err) {
      setActionError(err.message || 'An error occurred while progressing status.');
    }
  };

  // ── Cancel Trip Action ─────────────────────────────────────────────────────
  const handleCancelTrip = async (tripId) => {
    setActionError('');
    setSuccessMessage('');

    if (window.confirm('Are you sure you want to cancel this trip?')) {
      try {
        const res = await updateTrip(tripId, { trip_status: 'Cancelled' });
        if (res.success) {
          setSuccessMessage('Trip status updated to Cancelled.');
          setTimeout(() => setSuccessMessage(''), 5000);
          await fetchAllData();
        } else {
          setActionError(res.message || 'Failed to cancel trip.');
        }
      } catch (err) {
        setActionError(err.message || 'An error occurred while cancelling trip.');
      }
    }
  };

  // ── Delete Trip Action ─────────────────────────────────────────────────────
  const handleDeleteTrip = async (tripId) => {
    setActionError('');
    setSuccessMessage('');

    if (window.confirm('Are you sure you want to delete this trip registry log?')) {
      try {
        const res = await deleteTrip(tripId);
        if (res.success) {
          setSuccessMessage('Trip record deleted successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          await fetchAllData();
        } else {
          setActionError(res.message || 'Failed to delete trip.');
        }
      } catch (err) {
        setActionError(err.message || 'An error occurred while deleting trip.');
      }
    }
  };

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredTrips = useMemo(() => {
    let driverProfileId = null;
    if (role === 'Driver' && user) {
      const matchingDriver = drivers.find(d => d.name.toLowerCase() === user.name.toLowerCase());
      if (matchingDriver) {
        driverProfileId = matchingDriver.id;
      }
    }

    return trips.filter(trip => {
      if (role === 'Driver' && trip.driver_id !== driverProfileId) {
        return false;
      }

      const vehicle = vehicles.find(v => v.id === trip.vehicle_id);
      const driver = drivers.find(d => d.id === trip.driver_id);

      const regVal = vehicle ? vehicle.registration_number : '';
      const driverVal = driver ? driver.name : '';
      const idVal = String(trip.id || '');

      const matchesSearch = 
        idVal.toLowerCase().includes(search.toLowerCase()) ||
        driverVal.toLowerCase().includes(search.toLowerCase()) ||
        regVal.toLowerCase().includes(search.toLowerCase());
        
      const matchesSource = sourceFilter === 'All Sources' || trip.source === sourceFilter;
      const matchesDest = destFilter === 'All Destinations' || trip.destination === destFilter;
      const matchesStatus = statusFilter === 'All Statuses' || trip.trip_status === statusFilter;

      return matchesSearch && matchesSource && matchesDest && matchesStatus;
    });
  }, [trips, vehicles, drivers, search, sourceFilter, destFilter, statusFilter, role, user]);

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
        {role === 'Fleet Manager' && (
          <button
            onClick={handleOpenCreateModal}
            className={styles.addBtn}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Add Trip
          </button>
        )}
      </div>

      {successMessage && <div className={styles.successAlert}>{successMessage}</div>}
      {actionError && <div className={styles.errorAlert}>{actionError}</div>}

      {/* ── Trips Table Reusable Component ── */}
      {loading ? (
        <div className={styles.loadingSpinner}>Loading trips data...</div>
      ) : error ? (
        <div className={styles.errorAlert}>{error}</div>
      ) : (
        <TripTable 
          trips={filteredTrips} 
          vehicles={vehicles}
          drivers={drivers}
          onUpdateStatus={role === 'Fleet Manager' ? handleUpdateStatus : null}
          onEdit={role === 'Fleet Manager' ? handleOpenEditModal : null}
          onCancelTrip={role === 'Fleet Manager' ? handleCancelTrip : null}
          onDelete={role === 'Fleet Manager' ? handleDeleteTrip : null}
        />
      )}

      {/* ── Add/Edit Trip Form Modal ── */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingTrip ? 'Edit Trip Scheduling' : 'Create & Schedule New Trip'}</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddTripSubmit} className={styles.modalForm}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle *</label>
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} - {v.vehicle_name} ({v.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Driver *</label>
                  <select
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">-- Select Driver --</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name} - {d.license_number} ({d.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Source City *</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    {SOURCES.filter(s => s !== 'All Sources').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Destination City *</label>
                  <select
                    value={newDestination}
                    onChange={(e) => setNewDestination(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    {DESTINATIONS.filter(d => d !== 'All Destinations').map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Cargo Weight (kg) *</label>
                  <input
                    type="number"
                    value={newCargoWeight}
                    onChange={(e) => setNewCargoWeight(e.target.value)}
                    min="1"
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Distance (km) *</label>
                  <input
                    type="number"
                    value={newDistance}
                    onChange={(e) => setNewDistance(e.target.value)}
                    min="1"
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Status *</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    <option value="Draft">Draft</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={styles.formBtnSecondary}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.formBtnPrimary}
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editingTrip ? 'Save Changes' : 'Create Trip'}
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
