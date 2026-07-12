/**
 * pages/FuelExpenses/FuelExpenses.jsx
 *
 * Combined Fuel Logs + Expenses page — fully integrated with backend.
 * Tab switcher toggles between Fuel Logs and Expenses modules.
 * Each module supports full CRUD via REST APIs.
 */

import React, { useState, useEffect, useMemo } from 'react';
import FuelExpensesCard from './FuelExpensesCard.jsx';
import FuelExpensesTable from './FuelExpensesTable.jsx';
import styles from './FuelExpenses.module.css';
import { useAuth } from '../../context/AuthContext.jsx';

import { getAllFuelLogs, createFuelLog, updateFuelLog, deleteFuelLog } from '../../services/fuelApi';
import { getAllExpenses, createExpense, updateExpense, deleteExpense } from '../../services/expenseApi';
import { getAllVehicles } from '../../services/vehicleApi';
import { getAllTrips } from '../../services/tripApi';

const EXPENSE_TYPES = ['Toll', 'Parking', 'Repair', 'Fine', 'Miscellaneous', 'Other'];

// ─── Default empty forms ──────────────────────────────────────────────────────
const defaultFuelForm = {
  vehicle_id: '',
  trip_id: '',
  fuel_date: '',
  liters: '',
  cost: '',
  remarks: '',
};

const defaultExpenseForm = {
  vehicle_id: '',
  trip_id: '',
  expense_type: EXPENSE_TYPES[0],
  amount: '',
  expense_date: '',
  remarks: '',
};

function FuelExpenses() {
  const { role } = useAuth();
  // ── Tab ────────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('fuel'); // 'fuel' | 'expense'

  // ── Data ───────────────────────────────────────────────────────────────────
  const [fuelLogs, setFuelLogs]     = useState([]);
  const [expenses, setExpenses]     = useState([]);
  const [vehicles, setVehicles]     = useState([]);
  const [trips, setTrips]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [pageError, setPageError]   = useState(null);

  // ── Search/Filter ──────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery]       = useState('');
  const [expenseTypeFilter, setExpenseTypeFilter] = useState('All');

  // ── Modal state ────────────────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [modalMode, setModalMode]       = useState('fuel');    // 'fuel' | 'expense'
  const [editingItem, setEditingItem]   = useState(null);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [fuelForm, setFuelForm]         = useState(defaultFuelForm);
  const [expenseForm, setExpenseForm]   = useState(defaultExpenseForm);
  const [formError, setFormError]       = useState('');
  const [submitting, setSubmitting]     = useState(false);

  // ── Feedback banners ───────────────────────────────────────────────────────
  const [successMessage, setSuccessMessage] = useState('');
  const [actionError, setActionError]       = useState('');

  // ── Fetch All ──────────────────────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      setLoading(true);
      setPageError(null);
      const [fuelRes, expRes, vehiclesRes, tripsRes] = await Promise.all([
        getAllFuelLogs(),
        getAllExpenses(),
        getAllVehicles(),
        getAllTrips(),
      ]);
      if (fuelRes.success)     setFuelLogs(fuelRes.data);
      if (expRes.success)      setExpenses(expRes.data);
      if (vehiclesRes.success) setVehicles(vehiclesRes.data);
      if (tripsRes.success)    setTrips(tripsRes.data);
    } catch (err) {
      setPageError(err.message || 'Failed to load data from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // ── KPI Totals ─────────────────────────────────────────────────────────────
  const totalFuelCost    = useMemo(() => fuelLogs.reduce((s, l) => s + Number(l.fuel_cost  || 0), 0), [fuelLogs]);
  const totalFuelLiters  = useMemo(() => fuelLogs.reduce((s, l) => s + Number(l.fuel_liters || 0), 0), [fuelLogs]);
  const totalExpenseCost = useMemo(() => expenses.reduce((s, e) => s + Number(e.amount || 0), 0), [expenses]);
  const totalOpCost      = totalFuelCost + totalExpenseCost;

  // ── Filter lists for table ─────────────────────────────────────────────────
  const filteredFuelLogs = useMemo(() => {
    return fuelLogs.filter((log) => {
      const vehicle = vehicles.find((v) => v.id === log.vehicle_id);
      const reg = vehicle ? vehicle.registration_number : '';
      return reg.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [fuelLogs, vehicles, searchQuery]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      const vehicle = vehicles.find((v) => v.id === exp.vehicle_id);
      const reg = vehicle ? vehicle.registration_number : '';
      const matchSearch = reg.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType   = expenseTypeFilter === 'All' || exp.expense_type === expenseTypeFilter;
      return matchSearch && matchType;
    });
  }, [expenses, vehicles, searchQuery, expenseTypeFilter]);

  // ── Show banner helper ─────────────────────────────────────────────────────
  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  // ── Open Create Modal ──────────────────────────────────────────────────────
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormError('');
    if (activeTab === 'fuel') {
      setFuelForm({ ...defaultFuelForm, vehicle_id: vehicles.length ? String(vehicles[0].id) : '' });
      setModalMode('fuel');
    } else {
      setExpenseForm({ ...defaultExpenseForm, vehicle_id: vehicles.length ? String(vehicles[0].id) : '' });
      setModalMode('expense');
    }
    setIsModalOpen(true);
  };

  // ── Open Edit Modal ────────────────────────────────────────────────────────
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError('');
    if (activeTab === 'fuel') {
      setFuelForm({
        vehicle_id: String(item.vehicle_id),
        trip_id:    item.trip_id ? String(item.trip_id) : '',
        fuel_date:  item.fuel_date ? item.fuel_date.slice(0, 10) : '',
        liters:     String(item.fuel_liters),
        cost:       String(item.fuel_cost),
        remarks:    item.remarks || '',
      });
      setModalMode('fuel');
    } else {
      setExpenseForm({
        vehicle_id:   String(item.vehicle_id),
        trip_id:      item.trip_id ? String(item.trip_id) : '',
        expense_type: item.expense_type,
        amount:       String(item.amount),
        expense_date: item.expense_date ? item.expense_date.slice(0, 10) : '',
        remarks:      item.remarks || '',
      });
      setModalMode('expense');
    }
    setIsModalOpen(true);
  };

  // ── Close modal ─────────────────────────────────────────────────────────────
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormError('');
  };

  // ── Parse backend error ────────────────────────────────────────────────────
  const parseApiError = (err) => {
    if (err.errors && Array.isArray(err.errors)) {
      return err.errors.map((e) => e.message).join(' ');
    }
    if (err.message) return err.message;
    return 'An unexpected error occurred.';
  };

  // ── Submit Fuel Form ────────────────────────────────────────────────────────
  const handleFuelSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fuelForm.vehicle_id || !fuelForm.fuel_date || !fuelForm.liters || !fuelForm.cost) {
      setFormError('Vehicle, Fuel Date, Quantity and Cost are required.');
      return;
    }
    const litersNum = Number(fuelForm.liters);
    const costNum   = Number(fuelForm.cost);
    if (isNaN(litersNum) || litersNum <= 0) { setFormError('Fuel Quantity must be greater than 0.'); return; }
    if (isNaN(costNum)   || costNum   <= 0) { setFormError('Fuel Cost must be greater than 0.'); return; }

    const payload = {
      vehicle_id: parseInt(fuelForm.vehicle_id, 10),
      trip_id:    fuelForm.trip_id ? parseInt(fuelForm.trip_id, 10) : undefined,
      fuel_date:  fuelForm.fuel_date,
      liters:     litersNum,
      cost:       costNum,
    };

    setSubmitting(true);
    try {
      let res;
      if (editingItem) {
        res = await updateFuelLog(editingItem.id, payload);
        if (res.success) { showSuccess('Fuel log updated successfully.'); }
        else { setFormError(res.message || 'Failed to update fuel log.'); setSubmitting(false); return; }
      } else {
        res = await createFuelLog(payload);
        if (res.success) { showSuccess('Fuel log added successfully.'); }
        else { setFormError(res.message || 'Failed to create fuel log.'); setSubmitting(false); return; }
      }
      handleCloseModal();
      await fetchAll();
    } catch (err) {
      setFormError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ── Submit Expense Form ─────────────────────────────────────────────────────
  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!expenseForm.vehicle_id || !expenseForm.expense_type || !expenseForm.amount || !expenseForm.expense_date) {
      setFormError('Vehicle, Expense Type, Amount and Date are required.');
      return;
    }
    const amountNum = Number(expenseForm.amount);
    if (isNaN(amountNum) || amountNum <= 0) { setFormError('Expense Amount must be greater than 0.'); return; }

    const payload = {
      vehicle_id:   parseInt(expenseForm.vehicle_id, 10),
      trip_id:      expenseForm.trip_id ? parseInt(expenseForm.trip_id, 10) : undefined,
      expense_type: expenseForm.expense_type,
      amount:       amountNum,
      expense_date: expenseForm.expense_date,
      remarks:      expenseForm.remarks.trim() || null,
    };

    setSubmitting(true);
    try {
      let res;
      if (editingItem) {
        res = await updateExpense(editingItem.id, payload);
        if (res.success) { showSuccess('Expense updated successfully.'); }
        else { setFormError(res.message || 'Failed to update expense.'); setSubmitting(false); return; }
      } else {
        res = await createExpense(payload);
        if (res.success) { showSuccess('Expense logged successfully.'); }
        else { setFormError(res.message || 'Failed to create expense.'); setSubmitting(false); return; }
      }
      handleCloseModal();
      await fetchAll();
    } catch (err) {
      setFormError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete Fuel Log ─────────────────────────────────────────────────────────
  const handleDeleteFuel = async (id) => {
    setActionError('');
    if (!window.confirm('Delete this fuel log? This action cannot be undone.')) return;
    try {
      const res = await deleteFuelLog(id);
      if (res.success) {
        showSuccess('Fuel log deleted.');
        await fetchAll();
      } else {
        setActionError(res.message || 'Failed to delete fuel log.');
      }
    } catch (err) {
      setActionError(parseApiError(err));
    }
  };

  // ── Delete Expense ──────────────────────────────────────────────────────────
  const handleDeleteExpense = async (id) => {
    setActionError('');
    if (!window.confirm('Delete this expense record? This action cannot be undone.')) return;
    try {
      const res = await deleteExpense(id);
      if (res.success) {
        showSuccess('Expense deleted.');
        await fetchAll();
      } else {
        setActionError(res.message || 'Failed to delete expense.');
      }
    } catch (err) {
      setActionError(parseApiError(err));
    }
  };

  // ── Vehicle trips filter for dropdown (trips matching selected vehicle) ─────
  const vehicleTripsForForm = useMemo(() => {
    const vidFuel = parseInt(fuelForm.vehicle_id, 10);
    const vidExp  = parseInt(expenseForm.vehicle_id, 10);
    const vid = activeTab === 'fuel' ? vidFuel : vidExp;
    if (!vid) return trips;
    return trips.filter((t) => t.vehicle_id === vid);
  }, [fuelForm.vehicle_id, expenseForm.vehicle_id, trips, activeTab]);

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fuel &amp; Expenses</h1>
          <p className={styles.subtitle}>Track fuel consumption and operational expenses across your fleet</p>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className={styles.kpiRow}>
        <FuelExpensesCard
          title="Total Fuel Cost"
          value={`₹${totalFuelCost.toLocaleString('en-IN')}`}
          subtext={`${totalFuelLiters.toLocaleString('en-IN')} litres consumed`}
          iconType="fuel"
        />
        <FuelExpensesCard
          title="Total Expenses"
          value={`₹${totalExpenseCost.toLocaleString('en-IN')}`}
          subtext={`${expenses.length} expense records`}
          iconType="maintenance"
        />
        <FuelExpensesCard
          title="Total Operational Cost"
          value={`₹${totalOpCost.toLocaleString('en-IN')}`}
          subtext="Fuel + Expenses combined"
          iconType="total"
        />
        <FuelExpensesCard
          title="Fuel Logs"
          value={fuelLogs.length}
          subtext="Total fuel log entries"
          iconType="efficiency"
        />
      </div>

      {/* ── Tab Bar ── */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tabBtn} ${activeTab === 'fuel' ? styles.tabBtnActive : ''}`}
          onClick={() => { setActiveTab('fuel'); setSearchQuery(''); }}
        >
          ⛽ Fuel Logs
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'expense' ? styles.tabBtnActive : ''}`}
          onClick={() => { setActiveTab('expense'); setSearchQuery(''); setExpenseTypeFilter('All'); }}
        >
          💰 Expenses
        </button>
      </div>

      {/* ── Controls Bar ── */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          <div className={styles.inputWrapper}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search by Vehicle Reg..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          {activeTab === 'expense' && (
            <select
              value={expenseTypeFilter}
              onChange={(e) => setExpenseTypeFilter(e.target.value)}
              className={styles.searchInput}
              style={{ paddingLeft: 'var(--space-3)', minWidth: 160 }}
            >
              <option value="All">All Types</option>
              {EXPENSE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          )}
        </div>

        {role === 'Fleet Manager' && (
          <button onClick={handleOpenCreate} className={styles.addBtn}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            {activeTab === 'fuel' ? 'Add Fuel Log' : 'Log Expense'}
          </button>
        )}
      </div>

      {/* ── Feedback Banners ── */}
      {successMessage && <div className={styles.successAlert}>{successMessage}</div>}
      {actionError    && <div className={styles.errorAlert}>{actionError}</div>}

      {/* ── Table ── */}
      {loading ? (
        <div className={styles.loadingSpinner}>Loading data...</div>
      ) : pageError ? (
        <div className={styles.errorAlert}>{pageError}</div>
      ) : (
        <FuelExpensesTable
          mode={activeTab}
          items={activeTab === 'fuel' ? filteredFuelLogs : filteredExpenses}
          vehicles={vehicles}
          trips={trips}
          onEdit={role === 'Fleet Manager' ? handleOpenEdit : null}
          onDelete={role === 'Fleet Manager' ? (activeTab === 'fuel' ? handleDeleteFuel : handleDeleteExpense) : null}
        />
      )}

      {/* ══════════════ FUEL MODAL ══════════════ */}
      {isModalOpen && modalMode === 'fuel' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingItem ? 'Edit Fuel Log' : 'Add Fuel Log'}</h3>
              <button onClick={handleCloseModal} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleFuelSubmit} className={styles.modalForm}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formGrid}>
                {/* Vehicle */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle *</label>
                  <select
                    value={fuelForm.vehicle_id}
                    onChange={(e) => setFuelForm({ ...fuelForm, vehicle_id: e.target.value, trip_id: '' })}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} — {v.vehicle_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Trip (optional) */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Trip (Optional)</label>
                  <select
                    value={fuelForm.trip_id}
                    onChange={(e) => setFuelForm({ ...fuelForm, trip_id: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="">-- No Specific Trip --</option>
                    {vehicleTripsForForm.map((t) => (
                      <option key={t.id} value={t.id}>
                        #{t.id} — {t.source} → {t.destination}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Fuel Date */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Date *</label>
                  <input
                    type="date"
                    value={fuelForm.fuel_date}
                    onChange={(e) => setFuelForm({ ...fuelForm, fuel_date: e.target.value })}
                    className={styles.formInput}
                    required
                  />
                </div>

                {/* Quantity */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Quantity (Litres) *</label>
                  <input
                    type="number"
                    value={fuelForm.liters}
                    onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })}
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 50"
                    className={styles.formInput}
                    required
                  />
                </div>

                {/* Cost */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Fuel Cost (₹) *</label>
                  <input
                    type="number"
                    value={fuelForm.cost}
                    onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })}
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 5000"
                    className={styles.formInput}
                    required
                  />
                </div>
              </div>

              {/* Remarks */}
              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Remarks</label>
                <textarea
                  rows="2"
                  value={fuelForm.remarks}
                  onChange={(e) => setFuelForm({ ...fuelForm, remarks: e.target.value })}
                  placeholder="Optional notes..."
                  className={styles.formInput}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className={styles.formActions}>
                <button type="button" onClick={handleCloseModal} className={styles.formBtnSecondary} disabled={submitting}>Cancel</button>
                <button type="submit" className={styles.formBtnPrimary} disabled={submitting}>
                  {submitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Fuel Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════ EXPENSE MODAL ══════════════ */}
      {isModalOpen && modalMode === 'expense' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingItem ? 'Edit Expense' : 'Log Expense'}</h3>
              <button onClick={handleCloseModal} className={styles.modalCloseBtn}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className={styles.modalForm}>
              {formError && <div className={styles.errorMessage}>{formError}</div>}

              <div className={styles.formGrid}>
                {/* Vehicle */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle *</label>
                  <select
                    value={expenseForm.vehicle_id}
                    onChange={(e) => setExpenseForm({ ...expenseForm, vehicle_id: e.target.value, trip_id: '' })}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} — {v.vehicle_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Trip (optional) */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Trip (Optional)</label>
                  <select
                    value={expenseForm.trip_id}
                    onChange={(e) => setExpenseForm({ ...expenseForm, trip_id: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="">-- No Specific Trip --</option>
                    {vehicleTripsForForm.map((t) => (
                      <option key={t.id} value={t.id}>
                        #{t.id} — {t.source} → {t.destination}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Expense Type */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expense Type *</label>
                  <select
                    value={expenseForm.expense_type}
                    onChange={(e) => setExpenseForm({ ...expenseForm, expense_type: e.target.value })}
                    className={styles.formSelect}
                    required
                  >
                    {EXPENSE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Expense Date */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expense Date *</label>
                  <input
                    type="date"
                    value={expenseForm.expense_date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, expense_date: e.target.value })}
                    className={styles.formInput}
                    required
                  />
                </div>

                {/* Amount */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Amount (₹) *</label>
                  <input
                    type="number"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 1500"
                    className={styles.formInput}
                    required
                  />
                </div>
              </div>

              {/* Remarks */}
              <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                <label className={styles.formLabel}>Remarks</label>
                <textarea
                  rows="2"
                  value={expenseForm.remarks}
                  onChange={(e) => setExpenseForm({ ...expenseForm, remarks: e.target.value })}
                  placeholder="Optional notes..."
                  className={styles.formInput}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className={styles.formActions}>
                <button type="button" onClick={handleCloseModal} className={styles.formBtnSecondary} disabled={submitting}>Cancel</button>
                <button type="submit" className={styles.formBtnPrimary} disabled={submitting}>
                  {submitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Log Expense'}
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
