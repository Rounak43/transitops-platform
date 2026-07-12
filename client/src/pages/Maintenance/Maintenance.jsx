/**
 * pages/Maintenance/Maintenance.jsx
 *
 * Vehicle Maintenance page — fully integrated with backend.
 * Supports Add, Edit, Delete, and status progression via REST APIs.
 */

import React, { useState, useEffect, useMemo } from 'react';
import MaintenanceTable from './MaintenanceTable.jsx';
import styles from './Maintenance.module.css';
import {
  getAllMaintenance,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from '../../services/maintenanceApi';
import { getAllVehicles } from '../../services/vehicleApi';

const SERVICE_TYPES = [
  'Preventive',
  'Breakdown',
  'Inspection',
  'Tire Change',
  'Electrical',
  'Body Work',
  'Oil Change',
  'Other',
];

function Maintenance() {
  // ── Data States ────────────────────────────────────────────────────────────
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // ── Filter State ───────────────────────────────────────────────────────────
  const [searchVehicle, setSearchVehicle] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // ── Modal State ────────────────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  // ── Form Fields ────────────────────────────────────────────────────────────
  const [formVehicleId, setFormVehicleId] = useState('');
  const [formServiceType, setFormServiceType] = useState(SERVICE_TYPES[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formServiceDate, setFormServiceDate] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  const [formError, setFormError] = useState('');

  // ── Fetch All Data ─────────────────────────────────────────────────────────
  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [mainRes, vehiclesRes] = await Promise.all([
        getAllMaintenance(),
        getAllVehicles(),
      ]);
      if (mainRes.success) setLogs(mainRes.data);
      if (vehiclesRes.success) setVehicles(vehiclesRes.data);
      if (!mainRes.success || !vehiclesRes.success) {
        setError('Failed to load data from the server.');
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

  // ── Reset form ─────────────────────────────────────────────────────────────
  const resetForm = () => {
    setEditingLog(null);
    setFormVehicleId(vehicles.length > 0 ? String(vehicles[0].id) : '');
    setFormServiceType(SERVICE_TYPES[0]);
    setFormDescription('');
    setFormCost('');
    setFormServiceDate('');
    setFormStatus('Active');
    setFormError('');
  };

  // ── Open Create Modal ──────────────────────────────────────────────────────
  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // ── Open Edit Modal ────────────────────────────────────────────────────────
  const handleOpenEdit = (log) => {
    setEditingLog(log);
    setFormVehicleId(String(log.vehicle_id));
    setFormServiceType(log.service_type);
    setFormDescription(log.description || '');
    setFormCost(String(log.cost));
    setFormServiceDate(log.start_date ? log.start_date.slice(0, 10) : '');
    setFormStatus(log.maintenance_status);
    setFormError('');
    setIsModalOpen(true);
  };

  // ── Form Submit ────────────────────────────────────────────────────────────
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!formVehicleId || !formServiceType || !formCost || !formServiceDate) {
      setFormError('All required fields must be filled in.');
      setSubmitting(false);
      return;
    }

    const cost = Number(formCost);
    if (isNaN(cost) || cost <= 0) {
      setFormError('Cost must be a number greater than 0.');
      setSubmitting(false);
      return;
    }

    const payload = {
      vehicle_id: parseInt(formVehicleId, 10),
      service_type: formServiceType,
      description: formDescription.trim() || null,
      cost,
      service_date: formServiceDate,
      status: formStatus,
    };

    try {
      if (editingLog) {
        const res = await updateMaintenance(editingLog.id, payload);
        if (res.success) {
          setSuccessMessage('Maintenance record updated successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          setIsModalOpen(false);
          resetForm();
          await fetchAllData();
        } else {
          setFormError(res.message || 'Failed to update maintenance record.');
        }
      } else {
        const res = await createMaintenance(payload);
        if (res.success) {
          setSuccessMessage('Maintenance record created successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          setIsModalOpen(false);
          resetForm();
          await fetchAllData();
        } else {
          setFormError(res.message || 'Failed to create maintenance record.');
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

  // ── Mark as Completed ──────────────────────────────────────────────────────
  const handleUpdateStatus = async (log) => {
    setActionError('');
    setSuccessMessage('');
    if (log.maintenance_status === 'Completed') return;

    try {
      const res = await updateMaintenance(log.id, { status: 'Completed' });
      if (res.success) {
        setSuccessMessage('Maintenance marked as Completed. Vehicle is now Available.');
        setTimeout(() => setSuccessMessage(''), 5000);
        await fetchAllData();
      } else {
        setActionError(res.message || 'Failed to update status.');
      }
    } catch (err) {
      setActionError(err.message || 'An error occurred while updating status.');
    }
  };

  // ── Delete Record ──────────────────────────────────────────────────────────
  const handleDeleteLog = async (id) => {
    setActionError('');
    setSuccessMessage('');

    if (window.confirm('Are you sure you want to delete this maintenance record?')) {
      try {
        const res = await deleteMaintenance(id);
        if (res.success) {
          setSuccessMessage('Maintenance record deleted successfully.');
          setTimeout(() => setSuccessMessage(''), 5000);
          await fetchAllData();
        } else {
          setActionError(res.message || 'Failed to delete maintenance record.');
        }
      } catch (err) {
        const errMsg = err.message || '';
        if (
          err.statusCode === 409 ||
          errMsg.toLowerCase().includes('foreign key') ||
          errMsg.toLowerCase().includes('constraint')
        ) {
          setActionError(
            'Cannot delete this maintenance record because it is associated with existing vehicle records.'
          );
        } else {
          setActionError(errMsg || 'An error occurred while deleting.');
        }
      }
    }
  };

  // ── Filter Logic ───────────────────────────────────────────────────────────
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const vehicle = vehicles.find((v) => v.id === log.vehicle_id);
      const regVal = vehicle ? vehicle.registration_number : '';
      const matchesSearch = regVal.toLowerCase().includes(searchVehicle.toLowerCase());
      const matchesStatus =
        statusFilter === 'All' || log.maintenance_status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [logs, vehicles, searchVehicle, statusFilter]);

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vehicle Maintenance</h1>
          <p className={styles.subtitle}>
            Log incident reports, schedule services, and monitor repair spends
          </p>
        </div>
      </div>

      {/* ── Top Controls Section ── */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          {/* Search */}
          <div className={styles.inputWrapper}>
            <svg
              className={styles.searchIcon}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <input
              type="text"
              placeholder="Search by Vehicle Registration..."
              value={searchVehicle}
              onChange={(e) => setSearchVehicle(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Add Maintenance Button */}
        <button onClick={handleOpenCreate} className={styles.addBtn}>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Maintenance
        </button>
      </div>

      {/* ── Action Feedback Banners ── */}
      {successMessage && <div className={styles.successAlert}>{successMessage}</div>}
      {actionError && <div className={styles.errorAlert}>{actionError}</div>}

      {/* ── Table Component ── */}
      {loading ? (
        <div className={styles.loadingSpinner}>Loading maintenance records...</div>
      ) : error ? (
        <div className={styles.errorAlert}>{error}</div>
      ) : (
        <MaintenanceTable
          logs={filteredLogs}
          vehicles={vehicles}
          onEdit={handleOpenEdit}
          onUpdateStatus={handleUpdateStatus}
          onDeleteLog={handleDeleteLog}
        />
      )}

      {/* ── Add / Edit Maintenance Modal ── */}
      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingLog ? 'Edit Maintenance Record' : 'Add New Maintenance Ticket'}</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className={styles.modalForm}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formGrid}>
                {/* Vehicle */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle *</label>
                  <select
                    value={formVehicleId}
                    onChange={(e) => setFormVehicleId(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} — {v.vehicle_name} ({v.status})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Service Type */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Service Type *</label>
                  <select
                    value={formServiceType}
                    onChange={(e) => setFormServiceType(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    {SERVICE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Service Date */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Service Date *</label>
                  <input
                    type="date"
                    value={formServiceDate}
                    onChange={(e) => setFormServiceDate(e.target.value)}
                    className={styles.formInput}
                    required
                  />
                </div>

                {/* Cost */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Maintenance Cost (₹) *</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    min="1"
                    placeholder="e.g. 4500"
                    className={styles.formInput}
                    required
                  />
                </div>

                {/* Status */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Status *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className={styles.formSelect}
                    required
                  >
                    <option value="Active">Active (Vehicle → In Shop)</option>
                    <option value="Completed">Completed (Vehicle → Available)</option>
                  </select>
                </div>
              </div>

              {/* Description — full width */}
              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Description / Remarks</label>
                <textarea
                  rows="3"
                  placeholder="Describe the issue or service items..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className={styles.formInput}
                  style={{ resize: 'none' }}
                />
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
                  {submitting
                    ? 'Saving...'
                    : editingLog
                    ? 'Save Changes'
                    : 'Create Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Maintenance;
