import React, { useState } from 'react';
import styles from './MaintenancePage.module.css';

// Initial Dummy Data
const INITIAL_LOGS = [
  { id: 'MNT-3001', vehicle: 'MH-12-GQ-4567', type: 'Repair', description: 'Front brake pad replacement and alignment', status: 'In Progress', cost: 8500, technician: 'Amit Sharma', startDate: '2026-07-11', endDate: '' },
  { id: 'MNT-3002', vehicle: 'DL-01-AP-9012', type: 'Preventive', description: 'Routine 20k-mile engine service & oil change', status: 'Completed', cost: 4200, technician: 'John Doe', startDate: '2026-07-09', endDate: '2026-07-09' },
  { id: 'MNT-3003', vehicle: 'KA-51-MB-3456', type: 'Inspection', description: 'Annual state emission & fitness inspection', status: 'Scheduled', cost: 1500, technician: 'Vikas Patel', startDate: '2026-07-14', endDate: '' },
  { id: 'MNT-3004', vehicle: 'TS-09-UB-8877', type: 'Tire Change', description: 'Replacing rear dual tyres & balancing', status: 'Completed', cost: 18000, technician: 'Suresh Kumar', startDate: '2026-07-07', endDate: '2026-07-08' },
  { id: 'MNT-3005', vehicle: 'TN-07-CS-1122', type: 'Repair', description: 'AC compressor repair and gas recharge', status: 'In Progress', cost: 9500, technician: 'Amit Sharma', startDate: '2026-07-12', endDate: '' },
  { id: 'MNT-3006', vehicle: 'MH-12-GQ-4567', type: 'Inspection', description: 'Pre-trip suspension inspection', status: 'Completed', cost: 800, technician: 'Vikas Patel', startDate: '2026-07-05', endDate: '2026-07-05' },
];

const SERVICE_TYPES = ['Preventive', 'Repair', 'Inspection', 'Tire Change', 'Body Work', 'Electrical'];
const VEHICLES = ['MH-12-GQ-4567', 'DL-01-AP-9012', 'KA-51-MB-3456', 'TS-09-UB-8877', 'TN-07-CS-1122'];
const TECHNICIANS = ['Amit Sharma', 'John Doe', 'Vikas Patel', 'Suresh Kumar', 'Robert Miller'];

function MaintenancePage() {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  
  // Filtering & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formLogId, setFormLogId] = useState('');
  const [formVehicle, setFormVehicle] = useState(VEHICLES[0]);
  const [formType, setFormType] = useState(SERVICE_TYPES[0]);
  const [formDesc, setFormDesc] = useState('');
  const [formCost, setFormCost] = useState(3000);
  const [formTech, setFormTech] = useState(TECHNICIANS[0]);
  const [formStatus, setFormStatus] = useState('Scheduled');
  const [formStartDate, setFormStartDate] = useState('');

  // Handle Log submit
  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!formLogId || !formDesc) {
      alert('Please fill out all required fields.');
      return;
    }

    const newLog = {
      id: formLogId.toUpperCase().trim(),
      vehicle: formVehicle,
      type: formType,
      description: formDesc,
      status: formStatus,
      cost: Number(formCost),
      technician: formTech,
      startDate: formStartDate || new Date().toISOString().slice(0, 10),
      endDate: formStatus === 'Completed' ? new Date().toISOString().slice(0, 10) : '',
    };

    setLogs([newLog, ...logs]);
    setIsModalOpen(false);

    // Reset Form
    setFormLogId('');
    setFormDesc('');
    setFormCost(3000);
    setFormStartDate('');
    setFormStatus('Scheduled');
  };

  // Status Badge Helper
  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return styles.badgeCompleted;
      case 'in progress':
        return styles.badgeInProgress;
      case 'scheduled':
        return styles.badgeScheduled;
      default:
        return styles.badgeDefault;
    }
  };

  // KPIs
  const totalSpend = logs.reduce((acc, curr) => curr.status === 'Completed' || curr.status === 'In Progress' ? acc + curr.cost : acc, 0);
  const pendingCount = logs.filter(l => l.status === 'Scheduled').length;
  const inProgressCount = logs.filter(l => l.status === 'In Progress').length;
  const completedCount = logs.filter(l => l.status === 'Completed').length;

  // Filtered Logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.vehicle.toLowerCase().includes(search.toLowerCase()) ||
      log.description.toLowerCase().includes(search.toLowerCase()) ||
      log.technician.toLowerCase().includes(search.toLowerCase()) ||
      log.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
    const matchesType = typeFilter === 'All' || log.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vehicle Maintenance Logs</h1>
          <p className={styles.subtitle}>Track service history, schedule inspections, and manage fleet maintenance costs</p>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Total Maintenance Spend</span>
            <span className={styles.kpiValue}>₹{totalSpend.toLocaleString('en-IN')}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconCost}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Under Service</span>
            <span className={styles.kpiValue}>{inProgressCount}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconProgress}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Scheduled Services</span>
            <span className={styles.kpiValue}>{pendingCount}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconScheduled}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Completed Repairs</span>
            <span className={styles.kpiValue}>{completedCount}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconCompleted}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
        </div>
      </div>

      {/* ── Alerts & Quick action section ── */}
      <div className={styles.panelRow}>
        <div className={styles.alertsCard}>
          <h3 className={styles.panelTitle}>⚡ Fleet Alerts</h3>
          <ul className={styles.alertList}>
            <li className={styles.alertItem}>
              <span className={styles.alertBadgeHigh}>OVERDUE</span>
              <span className={styles.alertText}><strong>MH-12-GQ-4567</strong> suspension check was due 3 days ago.</span>
            </li>
            <li className={styles.alertItem}>
              <span className={styles.alertBadgeMedium}>DUE SOON</span>
              <span className={styles.alertText}><strong>DL-01-AP-9012</strong> engine oil replacement in 120 km.</span>
            </li>
          </ul>
        </div>

        <div className={styles.actionCard}>
          <h3 className={styles.panelTitle}>Operations Management</h3>
          <p className={styles.actionDesc}>Schedule safety audits, manage technicians, or log incident/emergency repairs.</p>
          <button onClick={() => setIsModalOpen(true)} className={styles.logBtn}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Log Maintenance Service
          </button>
        </div>
      </div>

      {/* ── Table Filters & Data List ── */}
      <div className={styles.tableCard}>
        <div className={styles.tableControls}>
          <div className={styles.searchBox}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search by Vehicle, Log ID, Tech..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filters}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={styles.selectFilter}
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={styles.selectFilter}
            >
              <option value="All">All Service Types</option>
              {SERVICE_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Maintenance Logs Table */}
        <div className={styles.tableResponsive}>
          <table className={styles.logsTable}>
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Vehicle ID</th>
                <th>Service Type</th>
                <th>Description</th>
                <th>Assigned Tech</th>
                <th>Cost</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <tr key={log.id}>
                    <td className={styles.logId}>{log.id}</td>
                    <td className={styles.vehicleCell}>{log.vehicle}</td>
                    <td>{log.type}</td>
                    <td className={styles.descCell} title={log.description}>{log.description}</td>
                    <td>{log.technician}</td>
                    <td className={styles.costCell}>₹{log.cost.toLocaleString('en-IN')}</td>
                    <td className={styles.dateCell}>{log.startDate}</td>
                    <td className={styles.dateCell}>{log.endDate || '—'}</td>
                    <td>
                      <span className={`${styles.badge} ${getStatusBadgeClass(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          onClick={() => {
                            setLogs(prev => prev.map(item => {
                              if (item.id === log.id) {
                                if (item.status === 'Scheduled') {
                                  return { ...item, status: 'In Progress' };
                                } else if (item.status === 'In Progress') {
                                  return { ...item, status: 'Completed', endDate: new Date().toISOString().slice(0, 10) };
                                }
                              }
                              return item;
                            }));
                          }}
                          className={styles.actionBtn}
                          title="Advance Status"
                          disabled={log.status === 'Completed'}
                        >
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Cancel maintenance ticket ${log.id}?`)) {
                              setLogs(prev => prev.filter(item => item.id !== log.id));
                            }
                          }}
                          className={`${styles.actionBtn} ${styles.btnDanger}`}
                          title="Delete Ticket"
                        >
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className={styles.noData}>
                    No maintenance logs matched your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Log Service Modal ── */}
      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Log New Maintenance Record</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className={styles.modalForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Log Ticket ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MNT-3007"
                    value={formLogId}
                    onChange={(e) => setFormLogId(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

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
                  <label className={styles.formLabel}>Service Type</label>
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
                  <label className={styles.formLabel}>Assigned Technician</label>
                  <select
                    value={formTech}
                    onChange={(e) => setFormTech(e.target.value)}
                    className={styles.formSelect}
                  >
                    {TECHNICIANS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Service Cost (INR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Scheduled Start Date</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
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
                <label className={styles.formLabel}>Description of Issue / Service Notes *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Describe the issue, work done, or parts replaced..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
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
                  Submit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenancePage;
