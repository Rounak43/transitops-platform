import React, { useState } from 'react';
import styles from './FuelExpensesPage.module.css';

// Initial Fuel Purchases Dummy Data
const INITIAL_FUEL_LOGS = [
  { id: 'FUEL-4001', vehicle: 'MH-12-GQ-4567', date: '2026-07-10', liters: 65, costPerLiter: 104.5, odometer: 42100, station: 'HP Petrol Pump, Pune' },
  { id: 'FUEL-4002', vehicle: 'DL-01-AP-9012', date: '2026-07-08', liters: 120, costPerLiter: 96.7, odometer: 18450, station: 'Indian Oil, Delhi' },
  { id: 'FUEL-4003', vehicle: 'KA-51-MB-3456', date: '2026-07-09', liters: 40, costPerLiter: 102.3, odometer: 63100, station: 'Bharat Petroleum, Bengaluru' },
  { id: 'FUEL-4004', vehicle: 'TS-09-UB-8877', date: '2026-07-11', liters: 95, costPerLiter: 106.1, odometer: 29500, station: 'Shell Station, Hyderabad' },
  { id: 'FUEL-4005', vehicle: 'MH-12-GQ-4567', date: '2026-07-04', liters: 60, costPerLiter: 104.5, odometer: 41750, station: 'HP Petrol Pump, Pune' },
];

// Initial Other Expenses Dummy Data
const INITIAL_EXPENSES = [
  { id: 'EXP-5001', vehicle: 'MH-12-GQ-4567', date: '2026-07-12', category: 'Tolls', amount: 840, description: 'Mumbai-Pune Expressway Toll tax' },
  { id: 'EXP-5002', vehicle: 'DL-01-AP-9012', date: '2026-07-07', category: 'Insurance', amount: 15500, description: 'Annual third-party fleet insurance renewal' },
  { id: 'EXP-5003', vehicle: 'KA-51-MB-3456', date: '2026-07-09', category: 'Parking', amount: 350, description: 'Kempegowda Int Airport overnight parking' },
  { id: 'EXP-5004', vehicle: 'TS-09-UB-8877', date: '2026-07-05', category: 'Permits', amount: 2500, description: 'Interstate transport permits fee' },
  { id: 'EXP-5005', vehicle: 'TN-07-CS-1122', date: '2026-07-10', category: 'Permits', amount: 1200, description: 'State green tax permit' },
];

const VEHICLES = ['MH-12-GQ-4567', 'DL-01-AP-9012', 'KA-51-MB-3456', 'TS-09-UB-8877', 'TN-07-CS-1122'];
const EXPENSE_CATEGORIES = ['Tolls', 'Parking', 'Insurance', 'Permits', 'Cleaning', 'Fines', 'Others'];

function FuelExpensesPage() {
  const [activeTab, setActiveTab] = useState('fuel'); // 'fuel' or 'expenses'
  const [fuelLogs, setFuelLogs] = useState(INITIAL_FUEL_LOGS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);

  // Search & Filters
  const [fuelSearch, setFuelSearch] = useState('');
  const [expenseSearch, setExpenseSearch] = useState('');
  const [fuelVehicleFilter, setFuelVehicleFilter] = useState('All');
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('All');

  // Modals Toggles
  const [isFuelModalOpen, setIsFuelModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Fuel Form Fields
  const [formFuelId, setFormFuelId] = useState('');
  const [formFuelVehicle, setFormFuelVehicle] = useState(VEHICLES[0]);
  const [formFuelDate, setFormFuelDate] = useState('');
  const [formFuelLiters, setFormFuelLiters] = useState(50);
  const [formFuelCostPerL, setFormFuelCostPerL] = useState(100);
  const [formFuelOdo, setFormFuelOdo] = useState(30000);
  const [formFuelStation, setFormFuelStation] = useState('');

  // Expense Form Fields
  const [formExpId, setFormExpId] = useState('');
  const [formExpVehicle, setFormExpVehicle] = useState(VEHICLES[0]);
  const [formExpDate, setFormExpDate] = useState('');
  const [formExpCategory, setFormExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [formExpAmount, setFormExpAmount] = useState(500);
  const [formExpDesc, setFormExpDesc] = useState('');

  // Handle Fuel submit
  const handleFuelSubmit = (e) => {
    e.preventDefault();
    if (!formFuelId || !formFuelStation) {
      alert('Please fill out all required fields');
      return;
    }

    const newLog = {
      id: formFuelId.toUpperCase().trim(),
      vehicle: formFuelVehicle,
      date: formFuelDate || new Date().toISOString().slice(0, 10),
      liters: Number(formFuelLiters),
      costPerLiter: Number(formFuelCostPerL),
      odometer: Number(formFuelOdo),
      station: formFuelStation,
    };

    setFuelLogs([newLog, ...fuelLogs]);
    setIsFuelModalOpen(false);

    // Reset Fuel Form
    setFormFuelId('');
    setFormFuelStation('');
    setFormFuelLiters(50);
    setFormFuelCostPerL(100);
  };

  // Handle Expense submit
  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    if (!formExpId || !formExpDesc) {
      alert('Please fill out all required fields');
      return;
    }

    const newExpense = {
      id: formExpId.toUpperCase().trim(),
      vehicle: formExpVehicle,
      date: formExpDate || new Date().toISOString().slice(0, 10),
      category: formExpCategory,
      amount: Number(formExpAmount),
      description: formExpDesc,
    };

    setExpenses([newExpense, ...expenses]);
    setIsExpenseModalOpen(false);

    // Reset Expense Form
    setFormExpId('');
    setFormExpDesc('');
    setFormExpAmount(500);
  };

  // Calculations / KPIs
  const totalFuelSpend = fuelLogs.reduce((acc, curr) => acc + (curr.liters * curr.costPerLiter), 0);
  const totalLiters = fuelLogs.reduce((acc, curr) => acc + curr.liters, 0);
  const totalOtherSpend = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const combinedExpenses = totalFuelSpend + totalOtherSpend;

  // Filtered Fuel Logs
  const filteredFuelLogs = fuelLogs.filter(log => {
    const matchesSearch = 
      log.vehicle.toLowerCase().includes(fuelSearch.toLowerCase()) ||
      log.station.toLowerCase().includes(fuelSearch.toLowerCase()) ||
      log.id.toLowerCase().includes(fuelSearch.toLowerCase());

    const matchesVehicle = fuelVehicleFilter === 'All' || log.vehicle === fuelVehicleFilter;

    return matchesSearch && matchesVehicle;
  });

  // Filtered Expenses Logs
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = 
      exp.vehicle.toLowerCase().includes(expenseSearch.toLowerCase()) ||
      exp.description.toLowerCase().includes(expenseSearch.toLowerCase()) ||
      exp.id.toLowerCase().includes(expenseSearch.toLowerCase());

    const matchesCategory = expenseCategoryFilter === 'All' || exp.category === expenseCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fuel & Expenses</h1>
          <p className={styles.subtitle}>Manage refuel logs, track operational expenses, and analyze cost efficiency</p>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className={styles.kpiRow}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Total Operations Cost</span>
            <span className={styles.kpiValue}>₹{combinedExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconCombined}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Total Fuel Cost</span>
            <span className={styles.kpiValue}>₹{totalFuelSpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconFuel}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 22V2h11v20H3z"/>
              <path d="M14 6h4a2 2 0 0 1 2 2v6"/>
              <circle cx="9" cy="8" r="2"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Total Fuel Liters</span>
            <span className={styles.kpiValue}>{totalLiters.toLocaleString('en-IN')} L</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconLiters}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-13-7-13S5 10.7 5 15a7 7 0 0 0 7 7z"/>
            </svg>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiData}>
            <span className={styles.kpiLabel}>Other Expenses</span>
            <span className={styles.kpiValue}>₹{totalOtherSpend.toLocaleString('en-IN')}</span>
          </div>
          <div className={`${styles.kpiIcon} ${styles.iconOther}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
        </div>
      </div>

      {/* ── Tabs Navigation ── */}
      <div className={styles.tabsHeader}>
        <div className={styles.tabsButtons}>
          <button
            onClick={() => setActiveTab('fuel')}
            className={`${styles.tabBtn} ${activeTab === 'fuel' ? styles.tabBtnActive : ''}`}
          >
            ⛽ Fuel Purchases Log
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`${styles.tabBtn} ${activeTab === 'expenses' ? styles.tabBtnActive : ''}`}
          >
            💳 Other Operational Expenses
          </button>
        </div>

        {activeTab === 'fuel' ? (
          <button onClick={() => setIsFuelModalOpen(true)} className={styles.logBtn}>
            Log Refuel Entry
          </button>
        ) : (
          <button onClick={() => setIsExpenseModalOpen(true)} className={styles.logBtn}>
            Add Expense Record
          </button>
        )}
      </div>

      {/* ── Active Tab Display ── */}
      {activeTab === 'fuel' ? (
        <div className={styles.tableCard}>
          <div className={styles.tableControls}>
            <div className={styles.searchBox}>
              <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
              </svg>
              <input
                type="text"
                placeholder="Search Fuel Pump, Log ID..."
                value={fuelSearch}
                onChange={(e) => setFuelSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <select
              value={fuelVehicleFilter}
              onChange={(e) => setFuelVehicleFilter(e.target.value)}
              className={styles.selectFilter}
            >
              <option value="All">All Vehicles</option>
              {VEHICLES.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div className={styles.tableResponsive}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Vehicle ID</th>
                  <th>Refuel Date</th>
                  <th>Fuel Vol (L)</th>
                  <th>Cost per Liter</th>
                  <th>Total Cost</th>
                  <th>Odometer Reading</th>
                  <th>Gas Station</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFuelLogs.length > 0 ? (
                  filteredFuelLogs.map(log => {
                    const totalCost = log.liters * log.costPerLiter;
                    return (
                      <tr key={log.id}>
                        <td className={styles.logId}>{log.id}</td>
                        <td className={styles.vehicleCell}>{log.vehicle}</td>
                        <td className={styles.dateCell}>{log.date}</td>
                        <td className={styles.numberCell}>{log.liters} L</td>
                        <td className={styles.numberCell}>₹{log.costPerLiter.toFixed(2)}</td>
                        <td className={styles.costCell}>₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className={styles.dateCell}>{log.odometer.toLocaleString()} km</td>
                        <td className={styles.stationCell} title={log.station}>{log.station}</td>
                        <td>
                          <button
                            onClick={() => {
                              if (confirm(`Remove refuel ticket ${log.id}?`)) {
                                setFuelLogs(prev => prev.filter(f => f.id !== log.id));
                              }
                            }}
                            className={styles.deleteBtn}
                            title="Delete Refuel Entry"
                          >
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="9" className={styles.noData}>
                      No fuel logs matched your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableControls}>
            <div className={styles.searchBox}>
              <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
              </svg>
              <input
                type="text"
                placeholder="Search Expense details, Vehicle..."
                value={expenseSearch}
                onChange={(e) => setExpenseSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <select
              value={expenseCategoryFilter}
              onChange={(e) => setExpenseCategoryFilter(e.target.value)}
              className={styles.selectFilter}
            >
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className={styles.tableResponsive}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Expense ID</th>
                  <th>Vehicle ID</th>
                  <th>Expense Date</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map(exp => (
                    <tr key={exp.id}>
                      <td className={styles.logId}>{exp.id}</td>
                      <td className={styles.vehicleCell}>{exp.vehicle}</td>
                      <td className={styles.dateCell}>{exp.date}</td>
                      <td>
                        <span className={`${styles.badge} ${styles[`badge_${exp.category.toLowerCase()}`] || styles.badgeDefault}`}>
                          {exp.category}
                        </span>
                      </td>
                      <td className={styles.costCell}>₹{exp.amount.toLocaleString('en-IN')}</td>
                      <td className={styles.descCell} title={exp.description}>{exp.description}</td>
                      <td>
                        <button
                          onClick={() => {
                            if (confirm(`Remove expense ticket ${exp.id}?`)) {
                              setExpenses(prev => prev.filter(e => e.id !== exp.id));
                            }
                          }}
                          className={styles.deleteBtn}
                          title="Delete Expense Entry"
                        >
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className={styles.noData}>
                      No expenses matched your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Log Refuel Modal ── */}
      {isFuelModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Log Fuel Purchase</h3>
              <button onClick={() => setIsFuelModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleFuelSubmit} className={styles.modalForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Log ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FUEL-4006"
                    value={formFuelId}
                    onChange={(e) => setFormFuelId(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle ID</label>
                  <select
                    value={formFuelVehicle}
                    onChange={(e) => setFormFuelVehicle(e.target.value)}
                    className={styles.formSelect}
                  >
                    {VEHICLES.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Refuel Date</label>
                  <input
                    type="date"
                    value={formFuelDate}
                    onChange={(e) => setFormFuelDate(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Volume (Liters)</label>
                  <input
                    type="number"
                    value={formFuelLiters}
                    onChange={(e) => setFormFuelLiters(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Cost per Liter (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formFuelCostPerL}
                    onChange={(e) => setFormFuelCostPerL(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Odometer Reading (km)</label>
                  <input
                    type="number"
                    value={formFuelOdo}
                    onChange={(e) => setFormFuelOdo(e.target.value)}
                    min="0"
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Gas Station Pump / Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bharat Petroleum, Expressway"
                  value={formFuelStation}
                  onChange={(e) => setFormFuelStation(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setIsFuelModalOpen(false)}
                  className={styles.formBtnSecondary}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.formBtnPrimary}
                >
                  Save Refuel Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Log Expense Modal ── */}
      {isExpenseModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Add Expense Record</h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className={styles.modalForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expense ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EXP-5006"
                    value={formExpId}
                    onChange={(e) => setFormExpId(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle ID</label>
                  <select
                    value={formExpVehicle}
                    onChange={(e) => setFormExpVehicle(e.target.value)}
                    className={styles.formSelect}
                  >
                    {VEHICLES.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expense Date</label>
                  <input
                    type="date"
                    value={formExpDate}
                    onChange={(e) => setFormExpDate(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expense Category</label>
                  <select
                    value={formExpCategory}
                    onChange={(e) => setFormExpCategory(e.target.value)}
                    className={styles.formSelect}
                  >
                    {EXPENSE_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Amount (INR)</label>
                  <input
                    type="number"
                    value={formExpAmount}
                    onChange={(e) => setFormExpAmount(e.target.value)}
                    min="1"
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Description / Purpose *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Highway toll tax, insurance premium, tire check..."
                  value={formExpDesc}
                  onChange={(e) => setFormExpDesc(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className={styles.formBtnSecondary}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.formBtnPrimary}
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FuelExpensesPage;
