/**
 * pages/Vehicles/Vehicles.jsx
 *
 * Vehicle Registry management page.
 * Provides live filtering, double search inputs (Name and Registration Number),
 * and a modal dialog to register new vehicles to the fleet.
 */

import React, { useState, useMemo, useEffect } from 'react';
import VehicleTable from './VehicleTable.jsx';
import styles from './Vehicles.module.css';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  getAllVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle
} from '../../services/vehicleApi';

function Vehicles() {
  const { role } = useAuth();
  // ── Database State ─────────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Filtering State ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [regSearchQuery, setRegSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Helper arrays for select filters
  const vehicleTypes = ['All', 'Bus', 'Van', 'Truck', 'Sedan'];
  const statuses = ['All', 'Available', 'On Trip', 'In Shop', 'Retired'];

  // ── Modal & Form State ─────────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [newRegNum, setNewRegNum] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('Bus');
  const [newCapacity, setNewCapacity] = useState('');
  const [newOdometer, setNewOdometer] = useState('');
  const [newAcqCost, setNewAcqCost] = useState('');
  const [newStatus, setNewStatus] = useState('Available');
  const [formError, setFormError] = useState('');

  // ── Load Vehicles on Mount ─────────────────────────────────────────────────
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAllVehicles();
      if (res.success) {
        setVehicles(res.data);
      } else {
        setError(res.message || 'Failed to fetch vehicles.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching vehicles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const nameVal = v.vehicle_name || '';
      const idVal = String(v.id || '');
      const regVal = v.registration_number || '';
      const typeVal = v.vehicle_type || '';
      const statusVal = v.status || '';

      const matchesSearch =
        nameVal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        idVal.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesReg = regVal.toLowerCase().includes(regSearchQuery.toLowerCase());
      const matchesType = typeFilter === 'All' || typeVal === typeFilter;
      const matchesStatus = statusFilter === 'All' || statusVal === statusFilter;

      return matchesSearch && matchesReg && matchesType && matchesStatus;
    });
  }, [vehicles, searchQuery, regSearchQuery, typeFilter, statusFilter]);

  // ── Handle Clear Filters ───────────────────────────────────────────────────
  const handleClearFilters = () => {
    setSearchQuery('');
    setRegSearchQuery('');
    setTypeFilter('All');
    setStatusFilter('All');
  };

  // ── Form Reset Helper ──────────────────────────────────────────────────────
  const resetForm = () => {
    setEditingVehicle(null);
    setNewRegNum('');
    setNewName('');
    setNewType('Bus');
    setNewCapacity('');
    setNewOdometer('');
    setNewAcqCost('');
    setNewStatus('Available');
    setFormError('');
  };

  // ── Open Modal for Create ──────────────────────────────────────────────────
  const handleOpenCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // ── Open Modal for Edit ────────────────────────────────────────────────────
  const handleOpenEditModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setNewRegNum(vehicle.registration_number);
    setNewName(vehicle.vehicle_name);
    setNewType(vehicle.vehicle_type);
    setNewCapacity(String(vehicle.maximum_load_capacity));
    setNewOdometer(String(vehicle.odometer));
    setNewAcqCost(String(vehicle.acquisition_cost));
    setNewStatus(vehicle.status);
    setFormError('');
    setIsModalOpen(true);
  };

  // ── Add/Edit Form Submission ───────────────────────────────────────────────
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validations
    if (!newRegNum.trim() || !newName.trim() || !newCapacity || !newOdometer || !newAcqCost) {
      setFormError('All fields are required.');
      return;
    }

    if (isNaN(newCapacity) || Number(newCapacity) <= 0) {
      setFormError('Capacity must be a positive number.');
      return;
    }

    if (isNaN(newOdometer) || Number(newOdometer) < 0) {
      setFormError('Odometer must be a non-negative number.');
      return;
    }

    if (isNaN(newAcqCost) || Number(newAcqCost) <= 0) {
      setFormError('Acquisition cost must be a positive number.');
      return;
    }

    const payload = {
      registration_number: newRegNum.toUpperCase().trim(),
      vehicle_name: newName.trim(),
      vehicle_type: newType,
      maximum_load_capacity: parseFloat(newCapacity),
      odometer: parseInt(newOdometer, 10),
      acquisition_cost: parseFloat(newAcqCost),
      status: newStatus,
    };

    try {
      if (editingVehicle) {
        // Edit flow
        const res = await updateVehicle(editingVehicle.id, payload);
        if (res.success) {
          await fetchVehicles();
          setIsModalOpen(false);
          resetForm();
        } else {
          setFormError(res.message || 'Failed to update vehicle.');
        }
      } else {
        // Create flow
        const res = await createVehicle(payload);
        if (res.success) {
          await fetchVehicles();
          setIsModalOpen(false);
          resetForm();
        } else {
          setFormError(res.message || 'Failed to create vehicle.');
        }
      }
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        setFormError(err.errors.map((e) => e.message).join(' '));
      } else {
        setFormError(err.message || 'An error occurred while saving.');
      }
    }
  };

  // ── Delete Vehicle Callback ────────────────────────────────────────────────
  const handleDeleteVehicle = async (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle from the registry?')) {
      try {
        const res = await deleteVehicle(id);
        if (res.success) {
          await fetchVehicles();
        } else {
          alert(res.message || 'Failed to delete vehicle.');
        }
      } catch (err) {
        alert(err.message || 'An error occurred while deleting.');
      }
    }
  };

  return (
    <div className={styles.container}>
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vehicle Registry</h1>
          <p className={styles.subtitle}>Register, track, and manage all transit fleet vehicles.</p>
        </div>
        {role === 'Fleet Manager' && (
          <button className={styles.addButton} onClick={handleOpenCreateModal}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Vehicle
          </button>
        )}
      </div>

      {/* ── Search & Filter Panel ────────────────────────────────────────────── */}
      <section className={styles.filterBar} aria-label="Registry Filters">
        <div className={styles.inputWrapper}>
          <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="vehicle-name-search"
            type="text"
            className={styles.inputField}
            placeholder="Search by vehicle name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className={styles.inputWrapper}>
          <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="3" y="11" width="18" height="10" rx="2" ry="2" />
            <path d="M12 2v9M8 5h8" />
          </svg>
          <input
            id="vehicle-reg-search"
            type="text"
            className={styles.inputField}
            placeholder="Search Registration Number..."
            value={regSearchQuery}
            onChange={(e) => setRegSearchQuery(e.target.value)}
          />
        </div>

        <div className={styles.selectWrapper}>
          <label htmlFor="registry-type-select">Vehicle Type</label>
          <select
            id="registry-type-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {vehicleTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className={styles.selectWrapper}>
          <label htmlFor="registry-status-select">Status</label>
          <select
            id="registry-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {(searchQuery || regSearchQuery || typeFilter !== 'All' || statusFilter !== 'All') && (
          <button className={styles.clearButton} onClick={handleClearFilters}>
            Clear
          </button>
        )}
      </section>

      {/* ── List / Loader Panel ──────────────────────────────────────────────── */}
      <section className={styles.tablePanel} aria-label="Vehicle Registry Listings">
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Vehicles List</h2>
          <span className={styles.recordCounter}>{filteredVehicles.length} vehicles registered</span>
        </div>

        {loading ? (
          <div className={styles.loadingSpinner}>Loading vehicles...</div>
        ) : error ? (
          <div className={styles.errorAlert}>{error}</div>
        ) : (
          <VehicleTable
            vehicles={filteredVehicles}
            onEdit={role === 'Fleet Manager' ? handleOpenEditModal : null}
            onDelete={role === 'Fleet Manager' ? handleDeleteVehicle : null}
          />
        )}
      </section>

      {/* ── Add/Edit Vehicle Modal Popup ────────────────────────────────────── */}
      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingVehicle ? 'Edit Fleet Vehicle' : 'Register New Fleet Vehicle'}</h3>
              <button className={styles.modalCloseBtn} onClick={() => setIsModalOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className={styles.modalForm} onSubmit={handleFormSubmit}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-reg-num">Registration Number *</label>
                  <input
                    id="modal-reg-num"
                    type="text"
                    placeholder="e.g. TX-987-AB"
                    value={newRegNum}
                    onChange={(e) => setNewRegNum(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-name">Vehicle Name *</label>
                  <input
                    id="modal-name"
                    type="text"
                    placeholder="e.g. Metro Shuttle B-52"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-type">Vehicle Type *</label>
                  <select
                    id="modal-type"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="Bus">Bus</option>
                    <option value="Van">Van</option>
                    <option value="Truck">Truck</option>
                    <option value="Sedan">Sedan</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-capacity">Capacity *</label>
                  <input
                    id="modal-capacity"
                    type="number"
                    placeholder="Seats or load capacity"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-odometer">Odometer (km) *</label>
                  <input
                    id="modal-odometer"
                    type="number"
                    placeholder="e.g. 15400"
                    value={newOdometer}
                    onChange={(e) => setNewOdometer(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-acq-cost">Acquisition Cost (₹) *</label>
                  <input
                    id="modal-acq-cost"
                    type="number"
                    placeholder="e.g. 75000"
                    value={newAcqCost}
                    onChange={(e) => setNewAcqCost(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                  <label className={styles.formLabel} htmlFor="modal-status">Status *</label>
                  <select
                    id="modal-status"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Shop">In Shop</option>
                    <option value="Retired">Retired</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.formBtnSecondary} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.formBtnPrimary}>
                  {editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Vehicles;
