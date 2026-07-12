/**
 * pages/Dashboard/Dashboard.jsx
 *
 * Live dashboard — loads all statistics from GET /api/dashboard.
 * Single API call per mount. Shows skeleton while loading, error card
 * with retry on failure, and live KPIs + status breakdown on success.
 */

import React, { useState, useEffect, useCallback } from 'react';
import styles from './Dashboard.module.css';
import { getDashboardStats } from '../../services/dashboardApi';

// ─── Skeleton placeholder for KPI cards ─────────────────────────────────────
function KpiSkeleton() {
  return (
    <section className={styles.kpiGrid} aria-label="Loading indicators">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className={`${styles.skeleton} ${styles.skeletonCard}`} />
      ))}
    </section>
  );
}

// ─── Stat row inside summary group ──────────────────────────────────────────
function StatRow({ label, value, colorClass }) {
  return (
    <div className={styles.statRow}>
      <span className={styles.statLabel}>{label}</span>
      <span className={`${styles.statValue} ${colorClass || ''}`}>{value}</span>
    </div>
  );
}

// ─── INR formatter ────────────────────────────────────────────────────────────
const inr = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

// ─── Main Component ────────────────────────────────────────────────────────────
function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDashboardStats();
      if (res.success) {
        setStats(res.data);
      } else {
        setError(res.message || 'Failed to load dashboard data.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload on every mount so returning to Dashboard always shows fresh data
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ── Derived values once data is loaded ────────────────────────────────────
  const fleet     = stats?.fleetSummary      || {};
  const drivers   = stats?.driverSummary     || {};
  const trips     = stats?.tripSummary       || {};
  const maint     = stats?.maintenanceSummary || {};
  const fuel      = stats?.fuelSummary       || {};
  const expenses  = stats?.expenseSummary    || {};
  const financial = stats?.financialSummary  || {};
  const analytics = stats?.analytics         || {};

  // Vehicle status breakdown for progress bars
  const totalVehicles = fleet.totalVehicles || 0;
  const statusBreakdown = [
    { key: 'Available', label: 'Available', count: fleet.availableVehicles || 0, color: 'var(--color-success)',      gradient: 'linear-gradient(135deg,#4ade80,#22c55e)' },
    { key: 'On Trip',   label: 'On Trip',   count: fleet.vehiclesOnTrip   || 0, color: 'var(--color-primary)',      gradient: 'linear-gradient(135deg,#60a5fa,#2563eb)' },
    { key: 'In Shop',   label: 'In Shop',   count: fleet.vehiclesInShop   || 0, color: 'var(--color-warning)',      gradient: 'linear-gradient(135deg,#fbbf24,#d97706)' },
    { key: 'Retired',   label: 'Retired',   count: fleet.retiredVehicles  || 0, color: 'var(--color-text-muted)',   gradient: 'linear-gradient(135deg,#cbd5e1,#64748b)' },
  ].map((s) => ({
    ...s,
    pct: totalVehicles > 0 ? Math.round((s.count / totalVehicles) * 100) : 0,
  }));

  const readinessRate = totalVehicles > 0
    ? Math.round(((fleet.availableVehicles || 0) + (fleet.vehiclesOnTrip || 0)) / totalVehicles * 100)
    : 0;

  return (
    <div className={styles.container}>
      {/* ── Page Header ─────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Live fleet metrics and operational overview.</p>
        </div>
        {!loading && (
          <button className={styles.resetButton} onClick={fetchStats}>
            ↻ Refresh
          </button>
        )}
      </div>

      {/* ── Error State ──────────────────────────────────────────────────────── */}
      {!loading && error && (
        <div className={styles.errorCard}>
          <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p>{error}</p>
          <button className={styles.retryBtn} onClick={fetchStats}>Retry</button>
        </div>
      )}

      {/* ── Loading Skeleton ─────────────────────────────────────────────────── */}
      {loading && <KpiSkeleton />}

      {/* ── Live Dashboard Content ────────────────────────────────────────────── */}
      {!loading && !error && stats && (
        <>
          {/* ── KPI Cards Grid ─────────────────────────────────────────────────── */}
          <section className={styles.kpiGrid} aria-label="Key Performance Indicators">
            {/* Total Vehicles */}
            <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-primary)' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#eff6ff', color: 'var(--color-primary)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Total Vehicles</span>
                <span className={styles.kpiValue}>{fleet.totalVehicles ?? 0}</span>
              </div>
            </div>

            {/* Available Vehicles */}
            <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-success)' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#f0fdf4', color: 'var(--color-success)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Available Vehicles</span>
                <span className={styles.kpiValue}>{fleet.availableVehicles ?? 0}</span>
              </div>
            </div>

            {/* Vehicles on Trip */}
            <div className={styles.kpiCard} style={{ '--accent-color': '#06b6d4' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#ecfeff', color: '#06b6d4' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6"/>
                  <circle cx="12" cy="12" r="10"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Vehicles On Trip</span>
                <span className={styles.kpiValue}>{fleet.vehiclesOnTrip ?? 0}</span>
              </div>
            </div>

            {/* Vehicles In Maintenance */}
            <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-warning)' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fffbeb', color: 'var(--color-warning)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Vehicles In Shop</span>
                <span className={styles.kpiValue}>{fleet.vehiclesInShop ?? 0}</span>
              </div>
            </div>

            {/* Drivers on Trip */}
            <div className={styles.kpiCard} style={{ '--accent-color': '#f97316' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fff7ed', color: '#f97316' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Drivers On Trip</span>
                <span className={styles.kpiValue}>{drivers.driversOnTrip ?? 0}</span>
              </div>
            </div>

            {/* Active Trips */}
            <div className={styles.kpiCard} style={{ '--accent-color': '#a855f7' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#faf5ff', color: '#a855f7' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Dispatched Trips</span>
                <span className={styles.kpiValue}>{trips.dispatchedTrips ?? 0}</span>
              </div>
            </div>

            {/* Fleet Utilization */}
            <div className={styles.kpiCard} style={{ '--accent-color': '#ec4899' }}>
              <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fdf2f8', color: '#ec4899' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6"  y1="20" x2="6"  y2="14"/>
                </svg>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.kpiLabel}>Fleet Utilization</span>
                <span className={styles.kpiValue}>{analytics.fleetUtilizationPercentage ?? 0}%</span>
              </div>
            </div>
          </section>

          {/* ── Detailed Summary Groups ─────────────────────────────────────────── */}
          <section className={styles.summaryGrid} aria-label="Detailed Statistics">
            {/* Fleet Summary */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>🚌 Fleet Summary</div>
              <StatRow label="Total Vehicles"    value={fleet.totalVehicles    ?? 0} />
              <StatRow label="Available"         value={fleet.availableVehicles ?? 0} colorClass={styles.statValueGreen}  />
              <StatRow label="On Trip"           value={fleet.vehiclesOnTrip   ?? 0} colorClass={styles.statValueBlue}   />
              <StatRow label="In Shop"           value={fleet.vehiclesInShop   ?? 0} colorClass={styles.statValueOrange} />
              <StatRow label="Retired"           value={fleet.retiredVehicles  ?? 0} />
            </div>

            {/* Driver Summary */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>👨‍✈️ Driver Summary</div>
              <StatRow label="Total Drivers"     value={drivers.totalDrivers     ?? 0} />
              <StatRow label="Available"         value={drivers.availableDrivers ?? 0} colorClass={styles.statValueGreen}  />
              <StatRow label="On Trip"           value={drivers.driversOnTrip    ?? 0} colorClass={styles.statValueBlue}   />
              <StatRow label="Off Duty"          value={drivers.offDutyDrivers   ?? 0} />
              <StatRow label="Suspended"         value={drivers.suspendedDrivers ?? 0} colorClass={styles.statValueRed}    />
            </div>

            {/* Trip Summary */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>🗺️ Trip Summary</div>
              <StatRow label="Total Trips"       value={trips.totalTrips       ?? 0} />
              <StatRow label="Draft"             value={trips.draftTrips       ?? 0} />
              <StatRow label="Dispatched"        value={trips.dispatchedTrips  ?? 0} colorClass={styles.statValueBlue}   />
              <StatRow label="Completed"         value={trips.completedTrips   ?? 0} colorClass={styles.statValueGreen}  />
              <StatRow label="Cancelled"         value={trips.cancelledTrips   ?? 0} colorClass={styles.statValueRed}    />
            </div>

            {/* Maintenance Summary */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>🔧 Maintenance</div>
              <StatRow label="Active"            value={maint.activeMaintenance    ?? 0} colorClass={styles.statValueOrange} />
              <StatRow label="Completed"         value={maint.completedMaintenance ?? 0} colorClass={styles.statValueGreen}  />
              <StatRow label="Maintenance Cost"  value={inr(financial.maintenanceCost)} />
            </div>

            {/* Fuel Summary */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>⛽ Fuel Summary</div>
              <StatRow label="Total Fuel Cost"   value={inr(fuel.totalFuelCost)} colorClass={styles.statValuePurple} />
              <StatRow label="Total Consumed"    value={`${Number(fuel.totalFuelLiters || 0).toLocaleString('en-IN')} L`} />
            </div>

            {/* Expense & Analytics */}
            <div className={styles.summaryGroup}>
              <div className={styles.summaryGroupTitle}>📊 Analytics</div>
              <StatRow label="Total Expenses"         value={inr(expenses.totalExpenseCost)}     colorClass={styles.statValueRed}    />
              <StatRow label="Total Operational Cost" value={inr(financial.operationalCost)}     colorClass={styles.statValuePurple} />
              <StatRow label="Avg. Driver Safety"     value={`${analytics.averageSafetyScore ?? 0} / 100`} colorClass={styles.statValueGreen} />
              <StatRow label="Fleet Utilization"      value={`${analytics.fleetUtilizationPercentage ?? 0}%`} colorClass={styles.statValueBlue} />
            </div>
          </section>

          {/* ── Lower Section: Status Breakdown Panel ───────────────────────────── */}
          <div className={styles.mainGrid}>
            {/* Empty trips state — dashboard does not show a live trip list
                since no trip detail is returned by /api/dashboard.
                Show a concise summary card instead. */}
            <section className={styles.tablePanel} aria-label="Trip Status Summary">
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Trip Status Breakdown</h2>
                <span className={styles.panelCount}>{trips.totalTrips ?? 0} total</span>
              </div>

              {(trips.totalTrips ?? 0) === 0 ? (
                <div className={styles.emptyState}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                    <path d="M13 16V6a2 2 0 00-2-2H4a2 2 0 00-2 2v10h13z"/>
                    <path d="M15 8h4l3 3v5h-7V8z"/>
                  </svg>
                  <p>No operational data available.</p>
                </div>
              ) : (
                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>Count</th>
                        <th>Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { label: 'Draft',      count: trips.draftTrips,      badge: styles.badgePending },
                        { label: 'Dispatched', count: trips.dispatchedTrips, badge: styles.badgeActive  },
                        { label: 'Completed',  count: trips.completedTrips,  badge: styles.badgeCompleted },
                        { label: 'Cancelled',  count: trips.cancelledTrips,  badge: styles.badgeCancelled },
                      ].map(({ label, count, badge }) => {
                        const pct = trips.totalTrips > 0
                          ? Math.round((count / trips.totalTrips) * 100)
                          : 0;
                        return (
                          <tr key={label} className={styles.tableRow}>
                            <td>
                              <span className={`${styles.statusBadge} ${badge}`}>{label}</span>
                            </td>
                            <td className={styles.driverName}>{count}</td>
                            <td style={{ minWidth: 120 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{
                                  flex: 1, height: 6, background: 'var(--color-bg)',
                                  borderRadius: 999, overflow: 'hidden'
                                }}>
                                  <div style={{
                                    height: '100%', width: `${pct}%`,
                                    background: 'var(--color-primary)',
                                    borderRadius: 999, transition: 'width 0.6s ease'
                                  }}/>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', minWidth: 32 }}>
                                  {pct}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Vehicle Status Breakdown */}
            <section className={styles.statusPanel} aria-label="Vehicle Status Breakdown">
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Vehicle Status</h2>
                <span className={styles.panelCount}>{totalVehicles} total</span>
              </div>

              <div className={styles.statusContent}>
                {totalVehicles > 0 ? (
                  <div className={styles.statusList}>
                    {statusBreakdown.map((status) => (
                      <div key={status.key} className={styles.statusBarWrapper}>
                        <div className={styles.statusLabelRow}>
                          <div className={styles.statusLabelLeft}>
                            <span className={styles.statusBullet} style={{ backgroundColor: status.color }} />
                            <span className={styles.statusName}>{status.label}</span>
                          </div>
                          <span className={styles.statusCountValue}>
                            <strong>{status.count}</strong>{' '}
                            <span className={styles.statusPercentText}>({status.pct}%)</span>
                          </span>
                        </div>
                        <div className={styles.progressBarBg}>
                          <div
                            className={styles.progressBarFill}
                            style={{ width: `${status.pct}%`, background: status.gradient }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                    <p>No vehicle data available.</p>
                  </div>
                )}

                {totalVehicles > 0 && (
                  <div className={styles.summaryCard}>
                    <div className={styles.summaryValue}>{readinessRate}%</div>
                    <div className={styles.summaryLabel}>Overall Fleet Readiness Rate</div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* ── Empty State: API returned data with zero records ─────────────────── */}
      {!loading && !error && stats && (stats.fleetSummary?.totalVehicles === 0) && (
        <div className={styles.emptyState}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <path d="M3 9h18M9 21V9"/>
          </svg>
          <p>No operational data available.</p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
