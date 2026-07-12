/**
 * pages/Vehicles/Vehicles.jsx
 *
 * Vehicle Registry management page.
 * Provides live filtering, double search inputs (Name and Registration Number),
 * and a modal dialog to register new vehicles to the fleet.
 */

import React, { useState, useMemo } from 'react';
import VehicleTable from './VehicleTable.jsx';
import styles from './Vehicles.module.css';

// Initial dummy database of vehicles
const INITIAL_VEHICLES = [
  { id: 'V001', regNum: 'TX-452-MN', name: 'Metro Bus A-10', type: 'Bus', capacity: 55, odometer: 12450, acquisitionCost: 85000, status: 'Available' },
  { id: 'V002', regNum: 'NY-889-BB', name: 'Cargo Truck T-45', type: 'Truck', capacity: 5, odometer: 42100, acquisitionCost: 120000, status: 'On Trip' },
  { id: 'V003', regNum: 'CA-102-ZX', name: 'Transit Van V-12', type: 'Van', capacity: 12, odometer: 8300, acquisitionCost: 45000, status: 'In Shop' },
  { id: 'V004', regNum: 'FL-671-OP', name: 'Shuttle Bus S-08', type: 'Bus', capacity: 30, odometer: 15600, acquisitionCost: 95000, status: 'On Trip' },
  { id: 'V005', regNum: 'TX-902-QQ', name: 'City Sedan C-02', type: 'Sedan', capacity: 4, odometer: 2450, acquisitionCost: 28000, status: 'Available' },
  { id: 'V006', regNum: 'IL-503-KK', name: 'Metro Bus A-15', type: 'Bus', capacity: 55, odometer: 198000, acquisitionCost: 87000, status: 'Retired' },
  { id: 'V007', regNum: 'NY-441-LL', name: 'Transit Van V-19', type: 'Van', capacity: 15, odometer: 3200, acquisitionCost: 48000, status: 'On Trip' },
  { id: 'V008', regNum: 'WA-702-XY', name: 'Cargo Truck T-09', type: 'Truck', capacity: 8, odometer: 89000, acquisitionCost: 135000, status: 'Available' },
  { id: 'V009', regNum: 'CA-883-WW', name: 'City Sedan C-05', type: 'Sedan', capacity: 4, odometer: 124000, acquisitionCost: 31000, status: 'In Shop' },
  { id: 'V010', regNum: 'OR-152-DF', name: 'Shuttle Bus S-14', type: 'Bus', capacity: 32, odometer: 5800, acquisitionCost: 92000, status: 'Available' },
];

function Vehicles() {
  // ── Database State ─────────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);

  // ── Filtering State ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [regSearchQuery, setRegSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Helper arrays for select filters
  const vehicleTypes = ['All', 'Bus', 'Van', 'Truck', 'Sedan'];
  const statuses = ['All', 'Available', 'On Trip', 'In Shop', 'Retired'];

  // ── Add Vehicle Modal State ────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRegNum, setNewRegNum] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('Bus');
  const [newCapacity, setNewCapacity] = useState('');
  const [newOdometer, setNewOdometer] = useState('');
  const [newAcqCost, setNewAcqCost] = useState('');
  const [newStatus, setNewStatus] = useState('Available');
  const [formError, setFormError] = useState('');

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const matchesSearch =
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesReg = v.regNum.toLowerCase().includes(regSearchQuery.toLowerCase());
      const matchesType = typeFilter === 'All' || v.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;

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

  // ── Add Vehicle Submission ─────────────────────────────────────────────────
  const handleAddVehicle = (e) => {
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

    // Build vehicle object
    const createdVehicle = {
      id: `V0${vehicles.length + 1}`,
      regNum: newRegNum.toUpperCase().trim(),
      name: newName.trim(),
      type: newType,
      capacity: parseInt(newCapacity, 10),
      odometer: parseInt(newOdometer, 10),
      acquisitionCost: parseFloat(newAcqCost),
      status: newStatus,
    };

    // Update list state
    setVehicles([createdVehicle, ...vehicles]);

    // Close and reset form
    setIsModalOpen(false);
    setNewRegNum('');
    setNewName('');
    setNewType('Bus');
    setNewCapacity('');
    setNewOdometer('');
    setNewAcqCost('');
    setNewStatus('Available');
  };

  // ── Delete Vehicle Callback ────────────────────────────────────────────────
  const handleDeleteVehicle = (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle from the registry?')) {
      setVehicles(vehicles.filter((v) => v.id !== id));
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
        <button className={styles.addButton} onClick={() => setIsModalOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Vehicle
        </button>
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

      {/* ── Reusable Table ───────────────────────────────────────────────────── */}
      <section className={styles.tablePanel} aria-label="Vehicle Registry Listings">
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Vehicles List</h2>
          <span className={styles.recordCounter}>{filteredVehicles.length} vehicles registered</span>
        </div>
        <VehicleTable vehicles={filteredVehicles} onDelete={handleDeleteVehicle} />
      </section>

      {/* ── Add Vehicle Modal Popup ─────────────────────────────────────────── */}
      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Register New Fleet Vehicle</h3>
              <button className={styles.closeButton} onClick={() => setIsModalOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className={styles.modalForm} onSubmit={handleAddVehicle}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-reg-num">Registration Number *</label>
                  <input
                    id="modal-reg-num"
                    type="text"
                    placeholder="e.g. TX-987-AB"
                    value={newRegNum}
                    onChange={(e) => setNewRegNum(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-name">Vehicle Name *</label>
                  <input
                    id="modal-name"
                    type="text"
                    placeholder="e.g. Metro Shuttle B-52"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-type">Vehicle Type *</label>
                  <select
                    id="modal-type"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                  >
                    <option value="Bus">Bus</option>
                    <option value="Van">Van</option>
                    <option value="Truck">Truck</option>
                    <option value="Sedan">Sedan</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-capacity">Capacity *</label>
                  <input
                    id="modal-capacity"
                    type="number"
                    placeholder="Seats or load capacity"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-odometer">Odometer (km) *</label>
                  <input
                    id="modal-odometer"
                    type="number"
                    placeholder="e.g. 15400"
                    value={newOdometer}
                    onChange={(e) => setNewOdometer(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-acq-cost">Acquisition Cost ($) *</label>
                  <input
                    id="modal-acq-cost"
                    type="number"
                    placeholder="e.g. 75000"
                    value={newAcqCost}
                    onChange={(e) => setNewAcqCost(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="modal-status">Status *</label>
                <select
                  id="modal-status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.modalCancel} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.modalSubmit}>
                  Register Vehicle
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
