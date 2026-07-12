/**
 * pages/Drivers/Drivers.jsx
 *
 * Driver Management page.
 * Displays driver registry details, supports driver searches,
 * and allows adding/editing driver logs via a visual modal form.
 */

import React, { useState, useMemo, useEffect } from 'react';
import DriverTable from './DriverTable.jsx';
import styles from './Drivers.module.css';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  getAllDrivers,
  createDriver,
  updateDriver,
  deleteDriver
} from '../../services/driverApi';

function Drivers() {
  const { role } = useAuth();
  // ── Database State ─────────────────────────────────────────────────────────
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // ── Filtering State ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');

  // ── Add/Edit Driver Modal State ─────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [newName, setNewName] = useState('');
  const [newLicenseNum, setNewLicenseNum] = useState('');
  const [newCategory, setNewCategory] = useState('Commercial');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newSafetyScore, setNewSafetyScore] = useState('');
  const [newStatus, setNewStatus] = useState('Available');
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // ── Load Drivers on Mount ──────────────────────────────────────────────────
  const fetchDrivers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAllDrivers();
      if (res.success) {
        setDrivers(res.data);
      } else {
        setError(res.message || 'Failed to fetch drivers.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching drivers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      const query = searchQuery.toLowerCase();
      const nameVal = d.name || '';
      const licenseVal = d.license_number || '';
      const catVal = d.license_category || '';
      const contactVal = d.contact_number || '';
      return (
        nameVal.toLowerCase().includes(query) ||
        licenseVal.toLowerCase().includes(query) ||
        catVal.toLowerCase().includes(query) ||
        contactVal.includes(query)
      );
    });
  }, [drivers, searchQuery]);

  // ── Reset Form Fields ──────────────────────────────────────────────────────
  const resetForm = () => {
    setEditingDriver(null);
    setNewName('');
    setNewLicenseNum('');
    setNewCategory('Commercial');
    setNewExpiryDate('');
    setNewContact('');
    setNewSafetyScore('');
    setNewStatus('Available');
    setFormError('');
  };

  // ── Open Modal for Create ──────────────────────────────────────────────────
  const handleOpenCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // ── Open Modal for Edit ────────────────────────────────────────────────────
  const handleOpenEditModal = (driver) => {
    setEditingDriver(driver);
    setNewName(driver.name);
    setNewLicenseNum(driver.license_number);
    setNewCategory(driver.license_category);
    setNewExpiryDate(driver.license_expiry_date);
    setNewContact(driver.contact_number);
    setNewSafetyScore(String(driver.safety_score));
    setNewStatus(driver.status);
    setFormError('');
    setIsModalOpen(true);
  };

  // ── Form Submission Handler ────────────────────────────────────────────────
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    // Field Validations
    if (
      !newName.trim() ||
      !newLicenseNum.trim() ||
      !newExpiryDate ||
      !newContact.trim() ||
      !newSafetyScore
    ) {
      setFormError('All fields marked with * are required.');
      setSubmitting(false);
      return;
    }

    const safety = Number(newSafetyScore);
    if (isNaN(safety) || safety < 0 || safety > 100) {
      setFormError('Safety score must be a percentage between 0 and 100.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: newName.trim(),
      license_number: newLicenseNum.toUpperCase().trim(),
      license_category: newCategory,
      license_expiry_date: newExpiryDate,
      contact_number: newContact.trim(),
      safety_score: safety,
      status: newStatus,
    };

    try {
      if (editingDriver) {
        // Edit flow
        const res = await updateDriver(editingDriver.id, payload);
        if (res.success) {
          await fetchDrivers();
          setIsModalOpen(false);
          resetForm();
        } else {
          setFormError(res.message || 'Failed to update driver profile.');
        }
      } else {
        // Create flow
        const res = await createDriver(payload);
        if (res.success) {
          await fetchDrivers();
          setIsModalOpen(false);
          resetForm();
        } else {
          setFormError(res.message || 'Failed to register driver.');
        }
      }
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        setFormError(err.errors.map((e) => e.message).join(' '));
      } else {
        setFormError(err.message || 'An error occurred while saving.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete Driver Callback ─────────────────────────────────────────────────
  const handleDeleteDriver = async (id) => {
    setActionError('');
    setSuccessMessage('');

    const driverToDelete = drivers.find((d) => d.id === id);
    if (driverToDelete && driverToDelete.status === 'On Trip') {
      setActionError('Cannot delete this driver because they are currently assigned to an active trip. Please complete or cancel the trip before deleting the driver.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (window.confirm('Are you sure you want to delete this driver from the registry?')) {
      try {
        const res = await deleteDriver(id);
        if (res.success) {
          setSuccessMessage('Driver profile deleted successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          await fetchDrivers();
        } else {
          setActionError(res.message || 'Failed to delete driver.');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (err) {
        const errMsg = err.message || '';
        if (err.statusCode === 409 || errMsg.toLowerCase().includes('foreign key') || errMsg.toLowerCase().includes('constraint')) {
          setActionError('Cannot delete this driver because they have associated trip records.');
        } else {
          setActionError(errMsg || 'An error occurred while deleting.');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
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
        {role === 'Fleet Manager' && (
          <button className={styles.addButton} onClick={handleOpenCreateModal}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Driver
          </button>
        )}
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

      {/* ── Driver Table Panel ───────────────────────────────────────────────── */}
      <section className={styles.tablePanel} aria-label="Drivers listings">
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Drivers Roster</h2>
          <span className={styles.recordCounter}>{filteredDrivers.length} drivers on register</span>
        </div>

        {successMessage && <div className={styles.successAlert}>{successMessage}</div>}
        {actionError && <div className={styles.errorAlert}>{actionError}</div>}

        {loading ? (
          <div className={styles.loadingSpinner}>Loading drivers...</div>
        ) : error ? (
          <div className={styles.errorAlert}>{error}</div>
        ) : (
          <DriverTable
            drivers={filteredDrivers}
            onEdit={role === 'Fleet Manager' || role === 'Safety Officer' ? handleOpenEditModal : null}
            onDelete={role === 'Fleet Manager' ? handleDeleteDriver : null}
          />
        )}
      </section>

      {/* ── Add/Edit Driver Modal Dialog ────────────────────────────────────── */}
      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingDriver ? 'Edit Driver Details' : 'Register New Driver'}</h3>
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
                  <label className={styles.formLabel} htmlFor="modal-driver-name">Driver Name *</label>
                  <input
                    id="modal-driver-name"
                    type="text"
                    placeholder="e.g. John Doe"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    disabled={role === 'Safety Officer'}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-license-num">License Number *</label>
                  <input
                    id="modal-license-num"
                    type="text"
                    placeholder="e.g. DL-89021-A"
                    value={newLicenseNum}
                    onChange={(e) => setNewLicenseNum(e.target.value)}
                    disabled={role === 'Safety Officer'}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-license-cat">License Category *</label>
                  <select
                    id="modal-license-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    disabled={role === 'Safety Officer'}
                    className={styles.formSelect}
                  >
                    <option value="Commercial">Commercial</option>
                    <option value="Class A">Class A</option>
                    <option value="Class B">Class B</option>
                    <option value="Class C">Class C</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-expiry">Expiry Date *</label>
                  <input
                    id="modal-expiry"
                    type="date"
                    value={newExpiryDate}
                    onChange={(e) => setNewExpiryDate(e.target.value)}
                    disabled={role === 'Safety Officer'}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-contact">Contact Number *</label>
                  <input
                    id="modal-contact"
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    disabled={role === 'Safety Officer'}
                    className={styles.formInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="modal-safety-score">Safety Score % *</label>
                  <input
                    id="modal-safety-score"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 95"
                    value={newSafetyScore}
                    onChange={(e) => setNewSafetyScore(e.target.value)}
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
                    <option value="Off Duty">Off Duty</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.formBtnSecondary} onClick={() => setIsModalOpen(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className={styles.formBtnPrimary} disabled={submitting}>
                  {submitting ? 'Saving...' : editingDriver ? 'Update Details' : 'Register Driver'}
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
