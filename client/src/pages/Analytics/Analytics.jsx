import React, { useState } from 'react';
import AnalyticsCard from './AnalyticsCard.jsx';
import AnalyticsChartPlaceholder from './AnalyticsChartPlaceholder.jsx';
import styles from './Analytics.module.css';

// Initial Dummy Data for Recent Performance
const RECENT_PERFORMANCE = [
  { vehicle: 'MH-12-GQ-4567', route: 'Route 12', trips: 12, distance: 1800, fuelUsed: 212, avgDelay: 2.5, rating: 'Excellent' },
  { vehicle: 'DL-01-AP-9012', route: 'Route 4B', trips: 8, distance: 1680, fuelUsed: 215, avgDelay: 5.8, rating: 'Good' },
  { vehicle: 'KA-51-MB-3456', route: 'Route 8A', trips: 14, distance: 4900, fuelUsed: 532, avgDelay: 1.8, rating: 'Excellent' },
  { vehicle: 'TS-09-UB-8877', route: 'Route 9', trips: 10, distance: 7200, fuelUsed: 888, avgDelay: 4.2, rating: 'Good' },
  { vehicle: 'TN-07-CS-1122', route: 'Route 3', trips: 6, distance: 2400, fuelUsed: 272, avgDelay: 6.5, rating: 'Fair' },
];

function Analytics() {
  const [performanceLogs, setPerformanceLogs] = useState(RECENT_PERFORMANCE);
  const [searchFilter, setSearchFilter] = useState('');

  // Filter logs
  const filteredLogs = performanceLogs.filter(log =>
    log.vehicle.toLowerCase().includes(searchFilter.toLowerCase()) ||
    log.route.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Operations Analytics</h1>
          <p className={styles.subtitle}>Fleet-wide performance metrics, ROI stats, and fuel consumption trends</p>
        </div>
      </div>

      {/* ── Reusable Analytics Cards Grid ── */}
      <div className={styles.kpiRow}>
        <AnalyticsCard
          title="Fleet Utilization"
          value="78.4%"
          change="2.4%"
          isPositive={true}
          description="Average active run-time hours"
        />
        <AnalyticsCard
          title="Fuel Efficiency"
          value="8.5 km/L"
          change="0.3 km/L"
          isPositive={true}
          description="Overall fleet mileage avg"
        />
        <AnalyticsCard
          title="Operational Cost"
          value="₹74,120"
          change="4.8%"
          isPositive={false}
          description="Refuel + maintenance spends"
        />
        <AnalyticsCard
          title="Vehicle ROI"
          value="72.6%"
          change="6.5%"
          isPositive={true}
          description="Capital recovery factor index"
        />
      </div>

      {/* ── SVG Charts Layout ── */}
      <div className={styles.chartsGrid}>
        <AnalyticsChartPlaceholder type="utilization" title="Fleet Utilization" />
        <AnalyticsChartPlaceholder type="efficiency" title="Fuel Efficiency Trends" />
        <AnalyticsChartPlaceholder type="cost" title="Operational Cost Breakdown" />
        <AnalyticsChartPlaceholder type="roi" title="Vehicle ROI Factor" />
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
              onChange={(e) => setSearchFilter(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        <div className={styles.tableResponsive}>
          <table className={styles.perfTable}>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Primary Route</th>
                <th>Trips Completed</th>
                <th>Distance Covered</th>
                <th>Fuel Consumed</th>
                <th>Avg Dispatch Delay</th>
                <th>Efficiency Rating</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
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
                        {log.rating}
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
      </div>
    </div>
  );
}

export default Analytics;
