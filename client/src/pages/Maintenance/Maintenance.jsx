import React, { useState } from 'react';
import MaintenanceTable from './MaintenanceTable.jsx';
import styles from './Maintenance.module.css';

// Initial Dummy data for Maintenance Logs
const INITIAL_LOGS = [
  { id: 'MNT-001', vehicle: 'MH-12-GQ-4567', issue: 'Engine oil replacement & filter check', type: 'Preventive', startDate: '2026-07-10', expectedCompletion: '2026-07-10', status: 'Completed', cost: 4200 },
  { id: 'MNT-002', vehicle: 'DL-01-AP-9012', issue: 'Clutch plate slippage and gear stick friction', type: 'Breakdown', startDate: '2026-07-11', expectedCompletion: '2026-07-13', status: 'In Progress', cost: 12500 },
  { id: 'MNT-003', vehicle: 'KA-51-MB-3456', issue: 'Suspension squeaking & bush replacement', type: 'Breakdown', startDate: '2026-07-12', expectedCompletion: '2026-07-14', status: 'Scheduled', cost: 6800 },
  { id: 'MNT-004', vehicle: 'TS-09-UB-8877', issue: 'Rear tyre rotation and wheel alignment', type: 'Preventive', startDate: '2026-07-09', expectedCompletion: '2026-07-09', status: 'Completed', cost: 3200 },
  { id: 'MNT-005', vehicle: 'TN-07-CS-1122', issue: 'AC cooling issue - condenser cleaning', type: 'Inspection', startDate: '2026-07-12', expectedCompletion: '2026-07-12', status: 'In Progress', cost: 1800 },
  { id: 'MNT-006', vehicle: 'MH-12-GQ-4567', issue: 'Annual state fitness certificate check', type: 'Inspection', startDate: '2026-07-15', expectedCompletion: '2026-07-16', status: 'Scheduled', cost: 2500 },
];

const VEHICLES = ['MH-12-GQ-4567', 'DL-01-AP-9012', 'KA-51-MB-3456', 'TS-09-UB-8877', 'TN-07-CS-1122'];
const SERVICE_TYPES = ['Preventive', 'Breakdown', 'Inspection', 'Tire Change', 'Electrical', 'Body Work'];

function Maintenance() {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  
  // Search & Filter State
  const [searchVehicle, setSearchVehicle] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields State
  const [formVehicle, setFormVehicle] = useState(VEHICLES[0]);
  const [formIssue, setFormIssue] = useState('');
  const [formType, setFormType] = useState(SERVICE_TYPES[0]);
  const [formStartDate, setFormStartDate] = useState('');
  const [formExpectedCompletion, setFormExpectedCompletion] = useState('');
  const [formStatus, setFormStatus] = useState('Scheduled');
  const [formCost, setFormCost] = useState(2500);

  // Add maintenance log handler
  const handleAddMaintenance = (e) => {
    e.preventDefault();
    if (!formIssue) {
      alert('Please fill out the issue description');
      return;
    }

    const newLog = {
      id: `MNT-${Math.floor(100 + Math.random() * 900)}`,
      vehicle: formVehicle,
      issue: formIssue.trim(),
      type: formType,
      startDate: formStartDate || new Date().toISOString().slice(0, 10),
      expectedCompletion: formExpectedCompletion,
      status: formStatus,
      cost: Number(formCost) || 0,
    };

    setLogs([newLog, ...logs]);
    setIsModalOpen(false);

    // Reset Form
    setFormIssue('');
    setFormStartDate('');
    setFormExpectedCompletion('');
    setFormStatus('Scheduled');
    setFormCost(2500);
  };

  // Inline table action handlers
  const handleUpdateStatus = (logId) => {
    setLogs(prev => prev.map(log => {
      if (log.id === logId) {
        let nextStatus = 'Scheduled';
        if (log.status === 'Scheduled') nextStatus = 'In Progress';
        else if (log.status === 'In Progress') nextStatus = 'Completed';
        return { ...log, status: nextStatus };
      }
      return log;
    }));
  };

  const handleDeleteLog = (logId) => {
    if (confirm('Are you sure you want to delete this maintenance record?')) {
      setLogs(prev => prev.filter(log => log.id !== logId));
    }
  };

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.vehicle.toLowerCase().includes(searchVehicle.toLowerCase());
    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vehicle Maintenance</h1>
          <p className={styles.subtitle}>Log incident reports, schedule services, and monitor repair spends</p>
        </div>
      </div>

      {/* ── Top Controls Section ── */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          {/* Search Vehicle */}
          <div className={styles.inputWrapper}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search Vehicle ID..."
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
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Add Maintenance Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className={styles.addBtn}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Add Maintenance
        </button>
      </div>

      {/* ── Table Component ── */}
      <MaintenanceTable
        logs={filteredLogs}
        onUpdateStatus={handleUpdateStatus}
        onDeleteLog={handleDeleteLog}
      />

      {/* ── Add Maintenance Modal Form ── */}
      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Add New Maintenance Ticket</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddMaintenance} className={styles.modalForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle ID</label>
                  <select
                    value={formVehicle}
                    onChange={(e) => setFormVehicle(e.target.value)}
                    className={styles.formSelect}
                  >
                    {VEHICLES.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Maintenance Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className={styles.formSelect}
                  >
                    {SERVICE_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Start Date</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expected Completion</label>
                  <input
                    type="date"
                    value={formExpectedCompletion}
                    onChange={(e) => setFormExpectedCompletion(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Maintenance Cost (₹)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Initial Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Issue Description *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Describe the issue or inspection items..."
                  value={formIssue}
                  onChange={(e) => setFormIssue(e.target.value)}
                  className={styles.formInput}
                  style={{ resize: 'none' }}
                />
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
                  Create Ticket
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
