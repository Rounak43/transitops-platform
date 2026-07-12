import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AnalyticsCard from './AnalyticsCard.jsx';
import AnalyticsChartPlaceholder from './AnalyticsChartPlaceholder.jsx';
import { getAnalyticsStats } from '../../services/analyticsApi';
import styles from './Analytics.module.css';

function Analytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Table control states
  const [searchFilter, setSearchFilter] = useState('');
  const [sortField, setSortField] = useState('trips'); // default sort by trips completed
  const [sortOrder, setSortOrder] = useState('desc'); // default desc
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAnalyticsStats();
      if (res.success) {
        setAnalyticsData(res.data);
      } else {
        setError(res.message || 'Failed to load analytics details.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1); // reset to first page on sort
  };

  // Reset page when filter changes
  const handleSearchChange = (e) => {
    setSearchFilter(e.target.value);
    setCurrentPage(1);
  };

  // Process recent performance list
  const performanceLogs = analyticsData?.recentPerformance || [];

  // Filter
  const filteredLogs = useMemo(() => {
    return performanceLogs.filter(log =>
      log.vehicle.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.route.toLowerCase().includes(searchFilter.toLowerCase())
    );
  }, [performanceLogs, searchFilter]);

  // Sort
  const sortedLogs = useMemo(() => {
    const sorted = [...filteredLogs];
    if (!sortField) return sorted;

    sorted.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle numerical values
      if (typeof valA === 'string' && !isNaN(Number(valA))) {
        valA = Number(valA);
      }
      if (typeof valB === 'string' && !isNaN(Number(valB))) {
        valB = Number(valB);
      }

      if (typeof valA === 'string') {
        return sortOrder === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
    });

    return sorted;
  }, [filteredLogs, sortField, sortOrder]);

  // Paginate
  const paginatedLogs = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedLogs.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedLogs, currentPage]);

  const totalPages = Math.ceil(sortedLogs.length / itemsPerPage);

  // Formatting helper for currency
  const formatINR = (val) => {
    return `₹${Number(val || 0).toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Operations Analytics</h1>
          <p className={styles.subtitle}>Fleet-wide performance metrics, ROI stats, and fuel consumption trends</p>
        </div>
        <div className={styles.loadingSpinner}>Loading analytics stats...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Operations Analytics</h1>
          <p className={styles.subtitle}>Fleet-wide performance metrics, ROI stats, and fuel consumption trends</p>
        </div>
        <div className={styles.errorAlert}>
          <p>{error}</p>
          <button onClick={fetchAnalytics} className={styles.retryBtn}>Retry</button>
        </div>
      </div>
    );
  }

  const kpis = analyticsData?.kpis || {};
  const charts = analyticsData?.charts || {};

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className={styles.title}>Operations Analytics</h1>
          <p className={styles.subtitle}>Fleet-wide performance metrics, ROI stats, and fuel consumption trends</p>
        </div>
        <button className={styles.retryBtn} onClick={fetchAnalytics}>
          ↻ Refresh
        </button>
      </div>

      {/* ── Reusable Analytics Cards Grid ── */}
      <div className={styles.kpiRow}>
        <AnalyticsCard
          title="Fleet Utilization"
          value={kpis.fleetUtilization || '0%'}
          change={`${kpis.availableVehicles || 0} Avail.`}
          isPositive={true}
          description={`${kpis.driversOnTrip || 0} drivers on active trip`}
        />
        <AnalyticsCard
          title="Fuel Efficiency"
          value={kpis.fuelEfficiency || '8.5 km/L'}
          change="Completed"
          isPositive={true}
          description={`${kpis.tripsCompleted || 0} trips successfully routed`}
        />
        <AnalyticsCard
          title="Operational Cost"
          value={formatINR(kpis.operationalCost)}
          change="Refuel & Spends"
          isPositive={false}
          description={`Fuel: ${formatINR(kpis.fuelCost)} | Exp: ${formatINR(kpis.expenseCost)}`}
        />
        <AnalyticsCard
          title="Vehicle ROI"
          value={kpis.vehicleRoi || '0%'}
          change={`Avg Score`}
          isPositive={true}
          description={`Driver safety avg: ${kpis.averageDriverSafetyScore || 0}%`}
        />
      </div>

      {/* ── SVG Charts Layout ── */}
      <div className={styles.chartsGrid}>
        <AnalyticsChartPlaceholder 
          type="utilization" 
          title="Fleet Utilization (Distance Score %)" 
          data={charts.fleetUtilization}
        />
        <AnalyticsChartPlaceholder 
          type="efficiency" 
          title="Fuel Efficiency Trends (km/L)" 
          data={charts.fuelEfficiencyTrend}
        />
        <AnalyticsChartPlaceholder 
          type="cost" 
          title="Operational Cost Breakdown (INR)" 
          data={charts.operationalCostBreakdown}
          kpis={kpis}
        />
        <AnalyticsChartPlaceholder 
          type="roi" 
          title="Vehicle ROI Factor (%)" 
          data={charts.vehicleRoi}
        />
      </div>

      {/* ── Recent Performance Summary Section ── */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3 className={styles.tableTitle}>Recent Performance Summary</h3>
          <div className={styles.searchWrapper}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Search by Vehicle or Route..."
              value={searchFilter}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />
          </div>
        </div>

        <div className={styles.tableResponsive}>
          <table className={styles.perfTable}>
            <thead>
              <tr>
                <th onClick={() => handleSort('vehicle')} className={styles.sortableHeader}>
                  Vehicle {sortField === 'vehicle' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('route')} className={styles.sortableHeader}>
                  Primary Route {sortField === 'route' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('trips')} className={styles.sortableHeader}>
                  Trips Completed {sortField === 'trips' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('distance')} className={styles.sortableHeader}>
                  Distance Covered {sortField === 'distance' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('fuelUsed')} className={styles.sortableHeader}>
                  Fuel Consumed {sortField === 'fuelUsed' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('avgDelay')} className={styles.sortableHeader}>
                  Avg Dispatch Delay {sortField === 'avgDelay' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('rating')} className={styles.sortableHeader}>
                  Efficiency Rating {sortField === 'rating' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.length > 0 ? (
                paginatedLogs.map((log) => (
                  <tr key={log.vehicle}>
                    <td className={styles.vehicleCell}>{log.vehicle}</td>
                    <td>{log.route}</td>
                    <td className={styles.numberCell}>{log.trips}</td>
                    <td className={styles.numberCell}>{log.distance.toLocaleString()} km</td>
                    <td className={styles.numberCell}>{log.fuelUsed} L</td>
                    <td className={styles.numberCell}>{log.avgDelay} mins</td>
                    <td>
                      <span className={`${styles.badge} ${
                        log.rating === 'Excellent' ? styles.badgeExcellent :
                        log.rating === 'Good' ? styles.badgeGood : styles.badgeFair
                      }`}>
                        {log.rating || 'Fair'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.noDataCell}>
                    No performance logs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Controls ── */}
        {totalPages > 0 && (
          <div className={styles.paginationRow}>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className={styles.paginationBtn}
            >
              Previous
            </button>
            <span className={styles.paginationInfo}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className={styles.paginationBtn}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
