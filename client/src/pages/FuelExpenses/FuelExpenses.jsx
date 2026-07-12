import React, { useState } from 'react';
import FuelExpensesCard from './FuelExpensesCard.jsx';
import FuelExpensesTable from './FuelExpensesTable.jsx';
import styles from './FuelExpenses.module.css';

// Initial Dummy Data
const INITIAL_LOGS = [
  { vehicle: 'MH-12-GQ-4567', date: '2026-07-12', fuelLiters: 60, fuelCost: 6270, maintenanceCost: 8500, otherExpense: 840, efficiency: 8.5 },
  { vehicle: 'DL-01-AP-9012', date: '2026-07-11', fuelLiters: 110, fuelCost: 10637, maintenanceCost: 0, otherExpense: 15500, efficiency: 7.8 },
  { vehicle: 'KA-51-MB-3456', date: '2026-07-10', fuelLiters: 45, fuelCost: 4603, maintenanceCost: 1500, otherExpense: 350, efficiency: 9.2 },
  { vehicle: 'TS-09-UB-8877', date: '2026-07-09', fuelLiters: 90, fuelCost: 9549, maintenanceCost: 18000, otherExpense: 2500, efficiency: 8.1 },
  { vehicle: 'TN-07-CS-1122', date: '2026-07-08', fuelLiters: 75, fuelCost: 7875, maintenanceCost: 9500, otherExpense: 1200, efficiency: 8.8 },
  { vehicle: 'MH-12-GQ-4567', date: '2026-07-07', fuelLiters: 55, fuelCost: 5747, maintenanceCost: 800, otherExpense: 0, efficiency: 8.5 },
];

const VEHICLES = ['MH-12-GQ-4567', 'DL-01-AP-9012', 'KA-51-MB-3456', 'TS-09-UB-8877', 'TN-07-CS-1122'];

function FuelExpenses() {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formVehicle, setFormVehicle] = useState(VEHICLES[0]);
  const [formDate, setFormDate] = useState('');
  const [formLiters, setFormLiters] = useState(50);
  const [formFuelCost, setFormFuelCost] = useState(5200);
  const [formMaintCost, setFormMaintCost] = useState(0);
  const [formOtherExp, setFormOtherExp] = useState(0);
  const [formEfficiency, setFormEfficiency] = useState(8.5);

  // Totals calculations
  const totalFuelCost = logs.reduce((acc, curr) => acc + (curr.fuelCost || 0), 0);
  const totalMaintCost = logs.reduce((acc, curr) => acc + (curr.maintenanceCost || 0), 0);
  const totalOtherExpense = logs.reduce((acc, curr) => acc + (curr.otherExpense || 0), 0);
  const totalOpCost = totalFuelCost + totalMaintCost + totalOtherExpense;

  // Average Fuel Efficiency
  const logsWithEfficiency = logs.filter(l => l.efficiency > 0);
  const avgEfficiency = logsWithEfficiency.length > 0
    ? (logsWithEfficiency.reduce((acc, curr) => acc + curr.efficiency, 0) / logsWithEfficiency.length).toFixed(1)
    : '0.0';

  // Handle new entry submit
  const handleAddLogSubmit = (e) => {
    e.preventDefault();
    
    const newLog = {
      vehicle: formVehicle,
      date: formDate || new Date().toISOString().slice(0, 10),
      fuelLiters: Number(formLiters) || 0,
      fuelCost: Number(formFuelCost) || 0,
      maintenanceCost: Number(formMaintCost) || 0,
      otherExpense: Number(formOtherExp) || 0,
      efficiency: Number(formEfficiency) || 8.5,
    };

    setLogs([newLog, ...logs]);
    setIsModalOpen(false);

    // Reset Form
    setFormDate('');
    setFormLiters(50);
    setFormFuelCost(5200);
    setFormMaintCost(0);
    setFormOtherExp(0);
  };

  // Filter logs by search query
  const filteredLogs = logs.filter(log =>
    log.vehicle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fuel & Expenses Logs</h1>
          <p className={styles.subtitle}>Dashboard summary of operational spends and refuel efficiency logs</p>
        </div>
      </div>

      {/* ── Dashboard Metric Cards ── */}
      <div className={styles.kpiRow}>
        <FuelExpensesCard
          title="Fuel Cost"
          value={`₹${totalFuelCost.toLocaleString('en-IN')}`}
          subtext="Total fuel purchases"
          iconType="fuel"
        />
        <FuelExpensesCard
          title="Maintenance Cost"
          value={`₹${totalMaintCost.toLocaleString('en-IN')}`}
          subtext="Total repair tickets cost"
          iconType="maintenance"
        />
        <FuelExpensesCard
          title="Total Operational Cost"
          value={`₹${totalOpCost.toLocaleString('en-IN')}`}
          subtext="Combined fleet spends"
          iconType="total"
        />
        <FuelExpensesCard
          title="Average Fuel Efficiency"
          value={`${avgEfficiency} km/L`}
          subtext="Fleet average load mileage"
          iconType="efficiency"
        />
      </div>

      {/* ── Controls Section ── */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          <div className={styles.inputWrapper}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search Vehicle ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        {/* Add Log Button */}
        <button onClick={() => setIsModalOpen(true)} className={styles.addBtn}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Log Expense
        </button>
      </div>

      {/* ── Table Component ── */}
      <FuelExpensesTable items={filteredLogs} />

      {/* ── Add Entry Modal Form ── */}
      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Log Operational Expense</h3>
              <button onClick={() => setIsModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddLogSubmit} className={styles.modalForm}>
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
                  <label className={styles.formLabel}>Log Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Volume (Liters)</label>
                  <input
                    type="number"
                    value={formLiters}
                    onChange={(e) => setFormLiters(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Cost (₹)</label>
                  <input
                    type="number"
                    value={formFuelCost}
                    onChange={(e) => setFormFuelCost(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Maintenance Cost (₹)</label>
                  <input
                    type="number"
                    value={formMaintCost}
                    onChange={(e) => setFormMaintCost(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Other Expense (₹)</label>
                  <input
                    type="number"
                    value={formOtherExp}
                    onChange={(e) => setFormOtherExp(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Efficiency (km/L)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formEfficiency}
                    onChange={(e) => setFormEfficiency(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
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
                  Log Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FuelExpenses;
