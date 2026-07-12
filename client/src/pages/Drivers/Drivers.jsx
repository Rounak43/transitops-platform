/**
 * pages/Drivers/Drivers.jsx
 *
 * Driver Management page.
 * Displays driver registry details, supports driver searches,
 * and allows adding new driver logs via a visual modal form.
 */

import React, { useState, useMemo } from 'react';
import DriverTable from './DriverTable.jsx';
import styles from './Drivers.module.css';

// Initial dummy database of drivers
const INITIAL_DRIVERS = [
  { id: 'D001', name: 'Alex Mercer', licenseNum: 'DL-89021-A', licenseCategory: 'Commercial', expiryDate: '2028-05-15', contact: '+1 (555) 234-5678', tripCompletion: 98, safetyScore: 97, status: 'On Trip' },
  { id: 'D002', name: 'Sarah Connor', licenseNum: 'DL-34190-B', licenseCategory: 'Commercial', expiryDate: '2027-11-20', contact: '+1 (555) 876-5432', tripCompletion: 95, safetyScore: 94, status: 'On Trip' },
  { id: 'D003', name: 'David Miller', licenseNum: 'DL-77218-A', licenseCategory: 'Class A', expiryDate: '2026-03-10', contact: '+1 (555) 456-7890', tripCompletion: 89, safetyScore: 88, status: 'Available' },
  { id: 'D004', name: 'Elena Rostova', licenseNum: 'DL-90123-C', licenseCategory: 'Class B', expiryDate: '2029-08-04', contact: '+1 (555) 123-4567', tripCompletion: 100, safetyScore: 99, status: 'On Trip' },
  { id: 'D005', name: 'Marcus Aurelius', licenseNum: 'DL-55219-B', licenseCategory: 'Class A', expiryDate: '2025-10-30', contact: '+1 (555) 987-6543', tripCompletion: 91, safetyScore: 92, status: 'Available' },
  { id: 'D006', name: 'Ryan Gosling', licenseNum: 'DL-22091-C', licenseCategory: 'Class C', expiryDate: '2026-07-22', contact: '+1 (555) 345-6789', tripCompletion: 96, safetyScore: 95, status: 'On Trip' },
  { id: 'D007', name: 'Jack Sparrow', licenseNum: 'DL-00711-X', licenseCategory: 'Class A', expiryDate: '2026-01-01', contact: '+1 (555) 678-9012', tripCompletion: 74, safetyScore: 68, status: 'Off Duty' },
  { id: 'D008', name: 'Zoe Saldana', licenseNum: 'DL-66125-A', licenseCategory: 'Commercial', expiryDate: '2024-12-31', contact: '+1 (555) 789-0123', tripCompletion: 99, safetyScore: 98, status: 'Available' },
  { id: 'D009', name: 'Walter White', licenseNum: 'DL-99381-B', licenseCategory: 'Class B', expiryDate: '2025-02-14', contact: '+1 (555) 890-1234', tripCompletion: 82, safetyScore: 75, status: 'Suspended' },
];

function Drivers() {
  // ── Database State ─────────────────────────────────────────────────────────
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);

  // ── Filtering State ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');

  // ── Add Driver Modal State ──────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLicenseNum, setNewLicenseNum] = useState('');
  const [newCategory, setNewCategory] = useState('Commercial');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newTripCompletion, setNewTripCompletion] = useState('');
  const [newSafetyScore, setNewSafetyScore] = useState('');
  const [newStatus, setNewStatus] = useState('Available');
  const [formError, setFormError] = useState('');

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      const query = searchQuery.toLowerCase();
      return (
        d.name.toLowerCase().includes(query) ||
        d.licenseNum.toLowerCase().includes(query) ||
        d.licenseCategory.toLowerCase().includes(query) ||
        d.contact.includes(query)
      );
    });
  }, [drivers, searchQuery]);

  // ── Add Driver Submission ──────────────────────────────────────────────────
  const handleAddDriver = (e) => {
    e.preventDefault();
    setFormError('');

    // Field Validations
    if (
      !newName.trim() ||
      !newLicenseNum.trim() ||
      !newExpiryDate ||
      !newContact.trim() ||
      !newTripCompletion ||
      !newSafetyScore
    ) {
      setFormError('All fields are required.');
      return;
    }

    const completion = Number(newTripCompletion);
    const safety = Number(newSafetyScore);

    if (isNaN(completion) || completion < 0 || completion > 100) {
      setFormError('Trip completion must be a percentage between 0 and 100.');
      return;
    }

    if (isNaN(safety) || safety < 0 || safety > 100) {
      setFormError('Safety score must be a percentage between 0 and 100.');
      return;
    }

    // Build driver object
    const createdDriver = {
      id: `D0${drivers.length + 1}`,
      name: newName.trim(),
      licenseNum: newLicenseNum.toUpperCase().trim(),
      licenseCategory: newCategory,
      expiryDate: newExpiryDate,
      contact: newContact.trim(),
      tripCompletion: completion,
      safetyScore: safety,
      status: newStatus,
    };

    // Update state
    setDrivers([createdDriver, ...drivers]);

    // Close and reset form fields
    setIsModalOpen(false);
    setNewName('');
    setNewLicenseNum('');
    setNewCategory('Commercial');
    setNewExpiryDate('');
    setNewContact('');
    setNewTripCompletion('');
    setNewSafetyScore('');
    setNewStatus('Available');
  };

  // ── Delete Driver Callback ─────────────────────────────────────────────────
  const handleDeleteDriver = (id) => {
    if (window.confirm('Are you sure you want to delete this driver from the registry?')) {
      setDrivers(drivers.filter((d) => d.id !== id));
    }
  };

  return (
    <div className={styles.container}>
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Driver Management</h1>
          <p className={styles.subtitle}>Track driver licensing, compliance, and active rosters.</p>
        </div>
        <button className={styles.addButton} onClick={() => setIsModalOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Driver
        </button>
      </div>

      {/* ── Search Bar Section ────────────────────────────────────────────────── */}
      <section className={styles.filterBar} aria-label="Roster search">
        <div className={styles.inputWrapper}>
          <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="driver-search-input"
            type="text"
            className={styles.inputField}
            placeholder="Search by driver name, license, contact or class..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {searchQuery && (
          <button className={styles.clearButton} onClick={() => setSearchQuery('')}>
            Clear
          </button>
        )}
      </section>

      {/* ── Reusable Driver Table ────────────────────────────────────────────── */}
      <section className={styles.tablePanel} aria-label="Drivers listings">
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Drivers Roster</h2>
          <span className={styles.recordCounter}>{filteredDrivers.length} drivers on register</span>
        </div>
        <DriverTable drivers={filteredDrivers} onDelete={handleDeleteDriver} />
      </section>

      {/* ── Add Driver Modal Dialog ─────────────────────────────────────────── */}
      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Register New Driver</h3>
              <button className={styles.closeButton} onClick={() => setIsModalOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className={styles.modalForm} onSubmit={handleAddDriver}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-driver-name">Driver Name *</label>
                  <input
                    id="modal-driver-name"
                    type="text"
                    placeholder="e.g. John Doe"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-license-num">License Number *</label>
                  <input
                    id="modal-license-num"
                    type="text"
                    placeholder="e.g. DL-89021-A"
                    value={newLicenseNum}
                    onChange={(e) => setNewLicenseNum(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-license-cat">License Category *</label>
                  <select
                    id="modal-license-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    <option value="Commercial">Commercial</option>
                    <option value="Class A">Class A</option>
                    <option value="Class B">Class B</option>
                    <option value="Class C">Class C</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-expiry">Expiry Date *</label>
                  <input
                    id="modal-expiry"
                    type="date"
                    value={newExpiryDate}
                    onChange={(e) => setNewExpiryDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-contact">Contact Number *</label>
                  <input
                    id="modal-contact"
                    type="text"
                    placeholder="e.g. +1 (555) 234-5678"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="modal-trip-completion">Trip Completion % *</label>
                  <input
                    id="modal-trip-completion"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 98"
                    value={newTripCompletion}
                    onChange={(e) => setNewTripCompletion(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="modal-safety-score">Safety Score % *</label>
                  <input
                    id="modal-safety-score"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 95"
                    value={newSafetyScore}
                    onChange={(e) => setNewSafetyScore(e.target.value)}
                    required
                  />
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
                    <option value="Off Duty">Off Duty</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.modalCancel} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.modalSubmit}>
                  Register Driver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Drivers;
