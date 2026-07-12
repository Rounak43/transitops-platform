/**
 * pages/Dashboard/Dashboard.jsx
 *
 * High-fidelity, interactive Dashboard module for TransitOps.
 * Features state-driven search and filtering, dynamic KPI calculations,
 * Recent Trips logs, and a visual Vehicle Status breakdown.
 */

import React, { useState, useMemo } from 'react';
import styles from './Dashboard.module.css';

// ── Dummy Data ───────────────────────────────────────────────────────────────
const INITIAL_VEHICLES = [
  { id: 'V001', name: 'Metro Bus A-10', type: 'Bus', status: 'Available', region: 'North' },
  { id: 'V002', name: 'Cargo Truck T-45', type: 'Truck', status: 'On Trip', region: 'South' },
  { id: 'V003', name: 'Transit Van V-12', type: 'Van', status: 'In Shop', region: 'East' },
  { id: 'V004', name: 'Shuttle Bus S-08', type: 'Bus', status: 'On Trip', region: 'West' },
  { id: 'V005', name: 'City Sedan C-02', type: 'Sedan', status: 'Available', region: 'Downtown' },
  { id: 'V006', name: 'Metro Bus A-15', type: 'Bus', status: 'Retired', region: 'North' },
  { id: 'V007', name: 'Transit Van V-19', type: 'Van', status: 'On Trip', region: 'Downtown' },
  { id: 'V008', name: 'Cargo Truck T-09', type: 'Truck', status: 'Available', region: 'East' },
  { id: 'V009', name: 'City Sedan C-05', type: 'Sedan', status: 'In Shop', region: 'South' },
  { id: 'V010', name: 'Shuttle Bus S-14', type: 'Bus', status: 'Available', region: 'West' },
  { id: 'V011', name: 'Transit Van V-05', type: 'Van', status: 'Available', region: 'North' },
  { id: 'V012', name: 'Metro Bus B-22', type: 'Bus', status: 'On Trip', region: 'Downtown' },
  { id: 'V013', name: 'Cargo Truck T-11', type: 'Truck', status: 'Retired', region: 'West' },
  { id: 'V014', name: 'City Sedan C-10', type: 'Sedan', status: 'On Trip', region: 'East' },
];

const INITIAL_TRIPS = [
  { id: 'TRP-101', vehicle: 'Cargo Truck T-45', vehicleType: 'Truck', driver: 'Alex Mercer', status: 'Active', eta: '25 mins', region: 'South' },
  { id: 'TRP-102', vehicle: 'Shuttle Bus S-08', vehicleType: 'Bus', driver: 'Sarah Connor', status: 'Active', eta: '12 mins', region: 'West' },
  { id: 'TRP-103', vehicle: 'Transit Van V-12', vehicleType: 'Van', driver: 'David Miller', status: 'Pending', eta: '1 hr', region: 'East' },
  { id: 'TRP-104', vehicle: 'Transit Van V-19', vehicleType: 'Van', driver: 'Elena Rostova', status: 'Active', eta: '8 mins', region: 'Downtown' },
  { id: 'TRP-105', vehicle: 'City Sedan C-02', vehicleType: 'Sedan', driver: 'Marcus Aurelius', status: 'Pending', eta: '45 mins', region: 'Downtown' },
  { id: 'TRP-106', vehicle: 'Metro Bus B-22', vehicleType: 'Bus', driver: 'Jane Doe', status: 'Active', eta: '35 mins', region: 'Downtown' },
  { id: 'TRP-107', vehicle: 'City Sedan C-10', vehicleType: 'Sedan', driver: 'Ryan Gosling', status: 'Active', eta: '15 mins', region: 'East' },
  { id: 'TRP-108', vehicle: 'Metro Bus A-10', vehicleType: 'Bus', driver: 'Zoe Saldana', status: 'Completed', eta: 'Arrived', region: 'North' },
  { id: 'TRP-109', vehicle: 'Cargo Truck T-08', vehicleType: 'Truck', driver: 'Jack Sparrow', status: 'Cancelled', eta: '--', region: 'East' },
];

function Dashboard() {
  // ── Search & Filter State ──────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleType, setVehicleType] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');

  // Helper lists for filters
  const vehicleTypes = ['All', 'Bus', 'Van', 'Truck', 'Sedan'];
  const statuses = ['All', 'Available', 'On Trip', 'In Shop', 'Retired'];
  const regions = ['All', 'North', 'South', 'East', 'West', 'Downtown'];

  // ── Reset Filters ──────────────────────────────────────────────────────────
  const handleResetFilters = () => {
    setSearchQuery('');
    setVehicleType('All');
    setStatusFilter('All');
    setRegionFilter('All');
  };

  // ── Filtered Data ──────────────────────────────────────────────────────────
  const filteredVehicles = useMemo(() => {
    return INITIAL_VEHICLES.filter((v) => {
      const matchesSearch =
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.region.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = vehicleType === 'All' || v.type === vehicleType;
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchesRegion = regionFilter === 'All' || v.region === regionFilter;

      return matchesSearch && matchesType && matchesStatus && matchesRegion;
    });
  }, [searchQuery, vehicleType, statusFilter, regionFilter]);

  const filteredTrips = useMemo(() => {
    return INITIAL_TRIPS.filter((t) => {
      const matchesSearch =
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.driver.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.region.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = vehicleType === 'All' || t.vehicleType === vehicleType;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'On Trip' && t.status === 'Active') ||
        (statusFilter === 'Available' && t.status === 'Completed') ||
        (statusFilter === 'Retired' && t.status === 'Cancelled'); // Rough mapping for trip demo
      
      const matchesRegion = regionFilter === 'All' || t.region === regionFilter;

      return matchesSearch && matchesType && matchesStatus && matchesRegion;
    });
  }, [searchQuery, vehicleType, statusFilter, regionFilter]);

  // ── Dynamic KPIs Calculations ──────────────────────────────────────────────
  const kpis = useMemo(() => {
    const activeVehicles = filteredVehicles.filter((v) => v.status === 'On Trip').length;
    const availableVehicles = filteredVehicles.filter((v) => v.status === 'Available').length;
    const inMaintenance = filteredVehicles.filter((v) => v.status === 'In Shop').length;
    
    const activeTrips = filteredTrips.filter((t) => t.status === 'Active').length;
    const pendingTrips = filteredTrips.filter((t) => t.status === 'Pending').length;
    
    // Drivers on duty: unique drivers from active/pending trips in filtered set
    const onDutyDrivers = new Set(
      filteredTrips
        .filter((t) => t.status === 'Active' || t.status === 'Pending')
        .map((t) => t.driver)
    ).size;

    // Fleet utilization %: Active Vehicles / (Total Vehicles - Retired)
    const activeFleet = filteredVehicles.filter((v) => v.status !== 'Retired').length;
    const utilization = activeFleet > 0 ? Math.round((activeVehicles / activeFleet) * 100) : 0;

    return {
      activeVehicles,
      availableVehicles,
      inMaintenance,
      activeTrips,
      pendingTrips,
      onDutyDrivers,
      utilization,
    };
  }, [filteredVehicles, filteredTrips]);

  // ── Vehicle Status Breakdown calculations ──────────────────────────────────
  const statusBreakdown = useMemo(() => {
    const total = filteredVehicles.length;
    const counts = { Available: 0, OnTrip: 0, InShop: 0, Retired: 0 };
    
    filteredVehicles.forEach((v) => {
      if (v.status === 'Available') counts.Available++;
      else if (v.status === 'On Trip') counts.OnTrip++;
      else if (v.status === 'In Shop') counts.InShop++;
      else if (v.status === 'Retired') counts.Retired++;
    });

    const getPercent = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

    return [
      { key: 'Available', label: 'Available', count: counts.Available, pct: getPercent(counts.Available), color: 'var(--color-success)', gradient: 'linear-gradient(135deg, #4ade80, #22c55e)' },
      { key: 'On Trip', label: 'On Trip', count: counts.OnTrip, pct: getPercent(counts.OnTrip), color: 'var(--color-primary)', gradient: 'linear-gradient(135deg, #60a5fa, #2563eb)' },
      { key: 'In Shop', label: 'In Shop', count: counts.InShop, pct: getPercent(counts.InShop), color: 'var(--color-warning)', gradient: 'linear-gradient(135deg, #fbbf24, #d97706)' },
      { key: 'Retired', label: 'Retired', count: counts.Retired, pct: getPercent(counts.Retired), color: 'var(--color-text-muted)', gradient: 'linear-gradient(135deg, #cbd5e1, #64748b)' },
    ];
  }, [filteredVehicles]);

  return (
    <div className={styles.container}>
      {/* ── Heading Area ────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Real-time monitoring and fleet metrics overview.</p>
        </div>
        {(searchQuery || vehicleType !== 'All' || statusFilter !== 'All' || regionFilter !== 'All') && (
          <button className={styles.resetButton} onClick={handleResetFilters}>
            Clear Filters
          </button>
        )}
      </div>

      {/* ── Search & Filters Section ────────────────────────────────────────── */}
      <section className={styles.filtersSection} aria-label="Filters">
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="dashboard-search"
            type="text"
            className={styles.searchInput}
            placeholder="Search by ID, vehicle, driver or region..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className={styles.filtersGrid}>
          <div className={styles.filterControl}>
            <label htmlFor="vehicle-type-select">Vehicle Type</label>
            <select
              id="vehicle-type-select"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
            >
              {vehicleTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterControl}>
            <label htmlFor="status-select">Status</label>
            <select
              id="status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterControl}>
            <label htmlFor="region-select">Region</label>
            <select
              id="region-select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              {regions.map((reg) => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* ── KPI Cards Grid ──────────────────────────────────────────────────── */}
      <section className={styles.kpiGrid} aria-label="Key Performance Indicators">
        <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-primary)' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#eff6ff', color: 'var(--color-primary)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Active Vehicles</span>
            <span className={styles.kpiValue}>{kpis.activeVehicles}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-success)' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#f0fdf4', color: 'var(--color-success)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Available Vehicles</span>
            <span className={styles.kpiValue}>{kpis.availableVehicles}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': 'var(--color-warning)' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fffbeb', color: 'var(--color-warning)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Vehicles in Maintenance</span>
            <span className={styles.kpiValue}>{kpis.inMaintenance}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': '#06b6d4' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#ecfeff', color: '#06b6d4' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Active Trips</span>
            <span className={styles.kpiValue}>{kpis.activeTrips}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': '#a855f7' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#faf5ff', color: '#a855f7' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Pending Trips</span>
            <span className={styles.kpiValue}>{kpis.pendingTrips}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': '#f97316' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fff7ed', color: '#f97316' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Drivers On Duty</span>
            <span className={styles.kpiValue}>{kpis.onDutyDrivers}</span>
          </div>
        </div>

        <div className={styles.kpiCard} style={{ '--accent-color': '#ec4899' }}>
          <div className={styles.kpiIconWrapper} style={{ backgroundColor: '#fdf2f8', color: '#ec4899' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <div className={styles.kpiMeta}>
            <span className={styles.kpiLabel}>Fleet Utilization %</span>
            <span className={styles.kpiValue}>{kpis.utilization}%</span>
          </div>
        </div>
      </section>

      {/* ── Lower Section Grid ──────────────────────────────────────────────── */}
      <div className={styles.mainGrid}>
        {/* Table Module */}
        <section className={styles.tablePanel} aria-label="Recent Trips">
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Recent Trips</h2>
            <span className={styles.panelCount}>{filteredTrips.length} loaded</span>
          </div>

          <div className={styles.tableContainer}>
            {filteredTrips.length > 0 ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Trip ID</th>
                    <th>Vehicle</th>
                    <th>Driver</th>
                    <th>Status</th>
                    <th>ETA</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrips.map((trip) => (
                    <tr key={trip.id} className={styles.tableRow}>
                      <td className={styles.tripId}>{trip.id}</td>
                      <td>
                        <div className={styles.vehicleCell}>
                          <span className={styles.vehicleTypeTag}>{trip.vehicleType}</span>
                          <span className={styles.vehicleNameText}>{trip.vehicle}</span>
                        </div>
                      </td>
                      <td className={styles.driverName}>{trip.driver}</td>
                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            trip.status === 'Active'
                              ? styles.badgeActive
                              : trip.status === 'Pending'
                              ? styles.badgePending
                              : trip.status === 'Completed'
                              ? styles.badgeCompleted
                              : styles.badgeCancelled
                          }`}
                        >
                          {trip.status}
                        </span>
                      </td>
                      <td className={styles.etaText}>{trip.eta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={styles.emptyState}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path d="M13 16V6a2 2 0 00-2-2H4a2 2 0 00-2 2v10h13z" />
                  <path d="M15 8h4l3 3v5h-7V8z" />
                </svg>
                <p>No trips found matching the current search criteria.</p>
              </div>
            )}
          </div>
        </section>

        {/* Vehicle Status breakdown */}
        <section className={styles.statusPanel} aria-label="Vehicle Status Breakdown">
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Vehicle Status</h2>
            <span className={styles.panelCount}>{filteredVehicles.length} total</span>
          </div>

          <div className={styles.statusContent}>
            {filteredVehicles.length > 0 ? (
              <div className={styles.statusList}>
                {statusBreakdown.map((status) => (
                  <div key={status.key} className={styles.statusBarWrapper}>
                    <div className={styles.statusLabelRow}>
                      <div className={styles.statusLabelLeft}>
                        <span className={styles.statusBullet} style={{ backgroundColor: status.color }} />
                        <span className={styles.statusName}>{status.label}</span>
                      </div>
                      <span className={styles.statusCountValue}>
                        <strong>{status.count}</strong> <span className={styles.statusPercentText}>({status.pct}%)</span>
                      </span>
                    </div>
                    <div className={styles.progressBarBg}>
                      <div
                        className={styles.progressBarFill}
                        style={{
                          width: `${status.pct}%`,
                          background: status.gradient,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No vehicle metrics available.</p>
              </div>
            )}

            {/* Quick summary visual card */}
            {filteredVehicles.length > 0 && (
              <div className={styles.summaryCard}>
                <div className={styles.summaryValue}>
                  {Math.round(
                    (filteredVehicles.filter((v) => v.status === 'Available' || v.status === 'On Trip').length /
                      filteredVehicles.length) *
                      100
                  )}%
                </div>
                <div className={styles.summaryLabel}>Overall Fleet Readiness Rate</div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
