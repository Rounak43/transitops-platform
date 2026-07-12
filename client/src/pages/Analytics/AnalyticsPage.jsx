import React, { useState } from 'react';
import styles from './AnalyticsPage.module.css';

function AnalyticsPage() {
  // Filters State
  const [dateRange, setDateRange] = useState('7days');
  const [selectedVehicle, setSelectedVehicle] = useState('All');
  const [selectedRoute, setSelectedRoute] = useState('All');

  // Interactive Hover states for SVG charts
  const [barHovered, setBarHovered] = useState(null);
  const [sliceHovered, setSliceHovered] = useState(null);
  const [lineHovered, setLineHovered] = useState(null);

  // Report Generator State
  const [reportType, setReportType] = useState('fleet_efficiency');
  const [reportFormat, setReportFormat] = useState('pdf');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportStatus, setReportStatus] = useState('');

  // Dummy Chart Data
  const UTILIZATION_DATA = [
    { day: 'Mon', active: 16, idle: 8, label: 'Mon: Active 16h, Idle 8h' },
    { day: 'Tue', active: 18, idle: 6, label: 'Tue: Active 18h, Idle 6h' },
    { day: 'Wed', active: 15, idle: 9, label: 'Wed: Active 15h, Idle 9h' },
    { day: 'Thu', active: 17, idle: 7, label: 'Thu: Active 17h, Idle 7h' },
    { day: 'Fri', active: 19, idle: 5, label: 'Fri: Active 19h, Idle 5h' },
    { day: 'Sat', active: 12, idle: 12, label: 'Sat: Active 12h, Idle 12h' },
    { day: 'Sun', active: 10, idle: 14, label: 'Sun: Active 10h, Idle 14h' },
  ];

  const EXPENSE_DATA = [
    { category: 'Fuel', value: 65, color: '#2563eb', label: 'Fuel: 65% (₹48,200)' },
    { category: 'Maintenance', value: 22, color: '#f59e0b', label: 'Maintenance: 22% (₹16,300)' },
    { category: 'Tolls & Permits', value: 13, color: '#10b981', label: 'Tolls & Permits: 13% (₹9,640)' },
  ];

  const LOAD_DATA = [
    { hour: '06:00', passengers: 15 },
    { hour: '09:00', passengers: 55 },
    { hour: '12:00', passengers: 25 },
    { hour: '15:00', passengers: 30 },
    { hour: '18:00', passengers: 60 },
    { hour: '21:00', passengers: 20 },
  ];

  // Report submit handler
  const handleGenerateReport = (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setReportStatus('');
    setTimeout(() => {
      setIsGenerating(false);
      setReportStatus(`✅ ${reportType.replace('_', ' ').toUpperCase()} Report exported as ${reportFormat.toUpperCase()}!`);
    }, 2000);
  };

  return (
    <div className={styles.container}>
      {/* ── Page Header & Filter Bar ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fleet Analytics & Reports</h1>
          <p className={styles.subtitle}>Analyze fleet efficiency, fuel trends, peak load factors, and export data summaries</p>
        </div>

        {/* Global Filters */}
        <div className={styles.filtersBar}>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="12months">Last 12 Months</option>
          </select>

          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="All">All Vehicles</option>
            <option value="MH-12">MH-12-GQ-4567</option>
            <option value="DL-01">DL-01-AP-9012</option>
            <option value="KA-51">KA-51-MB-3456</option>
          </select>

          <select
            value={selectedRoute}
            onChange={(e) => setSelectedRoute(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="All">All Routes</option>
            <option value="Route 12">Route 12 (Downtown)</option>
            <option value="Route 4B">Route 4B (Airport Link)</option>
          </select>
        </div>
      </div>

      {/* ── KPI Insights ── */}
      <div className={styles.kpiRow}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Fleet Utilization</span>
          <div className={styles.kpiMain}>
            <span className={styles.kpiValue}>78.4%</span>
            <span className={styles.kpiTrendUp}>+2.4%</span>
          </div>
          <span className={styles.kpiDesc}>Average active operational hours per day</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Carbon Offset</span>
          <div className={styles.kpiMain}>
            <span className={styles.kpiValue}>1.45 Tons</span>
            <span className={styles.kpiTrendUp}>+8.1%</span>
          </div>
          <span className={styles.kpiDesc}>Estimated CO2 reduction via route optimizations</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Avg Response Delay</span>
          <div className={styles.kpiMain}>
            <span className={styles.kpiValue}>3.8 mins</span>
            <span className={styles.kpiTrendDown}>-1.2 mins</span>
          </div>
          <span className={styles.kpiDesc}>Average delay at transit checkpoints</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active Trip Hours</span>
          <div className={styles.kpiMain}>
            <span className={styles.kpiValue}>240 hrs</span>
            <span className={styles.kpiTrendUp}>+14%</span>
          </div>
          <span className={styles.kpiDesc}>Total engine run-time hours tracked</span>
        </div>
      </div>

      {/* ── SVG Charts Section ── */}
      <div className={styles.chartsGrid}>
        {/* Chart 1: Stacked Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Daily Fleet Utilization</h3>
            <p className={styles.chartSubtitle}>Active vs. Idle hours per day (last 7 days)</p>
          </div>

          <div className={styles.svgContainer}>
            <svg viewBox="0 0 400 200" className={styles.chartSvg}>
              {/* Background gridlines */}
              <line x1="40" y1="20" x2="380" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="60" x2="380" y2="60" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="100" x2="380" y2="100" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="140" x2="380" y2="140" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="170" x2="380" y2="170" stroke="#cbd5e1" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="15" y="24" className={styles.chartAxisText}>24h</text>
              <text x="15" y="64" className={styles.chartAxisText}>18h</text>
              <text x="15" y="104" className={styles.chartAxisText}>12h</text>
              <text x="20" y="144" className={styles.chartAxisText}>6h</text>
              <text x="20" y="174" className={styles.chartAxisText}>0h</text>

              {/* Bars */}
              {UTILIZATION_DATA.map((d, index) => {
                const barWidth = 24;
                const barSpacing = 44;
                const x = 50 + index * barSpacing;
                
                // Calculate heights based on 24 hours scaling to 150px maximum height
                const activeHeight = (d.active / 24) * 150;
                const idleHeight = (d.idle / 24) * 150;
                const yActive = 170 - activeHeight;
                const yIdle = yActive - idleHeight;

                const isHovered = barHovered === index;

                return (
                  <g key={d.day} onMouseEnter={() => setBarHovered(index)} onMouseLeave={() => setBarHovered(null)}>
                    {/* Active Bar */}
                    <rect
                      x={x}
                      y={yActive}
                      width={barWidth}
                      height={activeHeight}
                      fill="var(--color-primary)"
                      rx="3"
                      style={{ opacity: isHovered ? 0.85 : 1, transition: 'opacity 0.2s' }}
                    />
                    {/* Idle Bar */}
                    <rect
                      x={x}
                      y={yIdle}
                      width={barWidth}
                      height={idleHeight}
                      fill="#e2e8f0"
                      rx="3"
                      style={{ opacity: isHovered ? 0.85 : 1, transition: 'opacity 0.2s' }}
                    />
                    {/* X Axis Label */}
                    <text x={x + 4} y="188" className={styles.chartAxisText}>{d.day}</text>
                  </g>
                );
              })}
            </svg>

            {/* Live SVG Tooltip */}
            <div className={styles.tooltipContainer}>
              {barHovered !== null ? (
                <span className={styles.tooltipText}>{UTILIZATION_DATA[barHovered].label}</span>
              ) : (
                <span className={styles.tooltipPrompt}>Hover over any bar to view hours</span>
              )}
            </div>

            {/* Legend */}
            <div className={styles.legend}>
              <div className={styles.legendItem}>
                <span className={styles.legendDot} style={{ backgroundColor: 'var(--color-primary)' }} />
                <span>Active</span>
              </div>
              <div className={styles.legendItem}>
                <span className={styles.legendDot} style={{ backgroundColor: '#e2e8f0' }} />
                <span>Idle</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Donut Chart for Expense breakdown */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Expense Breakdown</h3>
            <p className={styles.chartSubtitle}>Operational spending distribution %</p>
          </div>

          <div className={styles.svgContainer}>
            <svg viewBox="0 0 200 200" className={styles.chartSvgDonut}>
              {/* Circular sector rendering via stroke-dasharray & stroke-dashoffset */}
              {/* Radius of circle = 50, Center = 100, 100 */}
              {/* Total circumference = 2 * PI * r = 2 * 3.14159 * 50 = 314.16 */}
              
              {/* Slice 1: Fuel (65%) */}
              <circle
                cx="100"
                cy="100"
                r="50"
                fill="transparent"
                stroke="#2563eb"
                strokeWidth="24"
                strokeDasharray="204.2 314.16"
                strokeDashoffset="0"
                className={styles.donutSlice}
                onMouseEnter={() => setSliceHovered(0)}
                onMouseLeave={() => setSliceHovered(null)}
              />

              {/* Slice 2: Maintenance (22%) */}
              {/* Offset = Circumference - Fuel = 314.16 - 204.2 = 109.96 */}
              <circle
                cx="100"
                cy="100"
                r="50"
                fill="transparent"
                stroke="#f59e0b"
                strokeWidth="24"
                strokeDasharray="69.1 314.16"
                strokeDashoffset="-204.2"
                className={styles.donutSlice}
                onMouseEnter={() => setSliceHovered(1)}
                onMouseLeave={() => setSliceHovered(null)}
              />

              {/* Slice 3: Tolls & Permits (13%) */}
              {/* Offset = Fuel + Maintenance = 204.2 + 69.1 = 273.3 */}
              <circle
                cx="100"
                cy="100"
                r="50"
                fill="transparent"
                stroke="#10b981"
                strokeWidth="24"
                strokeDasharray="40.86 314.16"
                strokeDashoffset="-273.3"
                className={styles.donutSlice}
                onMouseEnter={() => setSliceHovered(2)}
                onMouseLeave={() => setSliceHovered(null)}
              />

              {/* Inner Hole for donut */}
              <circle cx="100" cy="100" r="38" fill="var(--color-surface)" />
              
              {/* Text in hole */}
              <text x="100" y="95" textAnchor="middle" className={styles.donutCenterValue}>₹74.1k</text>
              <text x="100" y="112" textAnchor="middle" className={styles.donutCenterLabel}>Total spend</text>
            </svg>

            {/* Live Donut Tooltip */}
            <div className={styles.tooltipContainer}>
              {sliceHovered !== null ? (
                <span className={styles.tooltipText}>{EXPENSE_DATA[sliceHovered].label}</span>
              ) : (
                <span className={styles.tooltipPrompt}>Hover over slices to see categories</span>
              )}
            </div>

            {/* Legend */}
            <div className={styles.legendDonut}>
              {EXPENSE_DATA.map((d, index) => (
                <div key={d.category} className={styles.legendItem} onMouseEnter={() => setSliceHovered(index)} onMouseLeave={() => setSliceHovered(null)}>
                  <span className={styles.legendDot} style={{ backgroundColor: d.color }} />
                  <span className={sliceHovered === index ? styles.boldText : ''}>{d.category} ({d.value}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 3: Line Chart for Passenger Load Factor */}
        <div className={styles.chartCard} style={{ gridColumn: 'span 2' }}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Peak Passenger Load Factor</h3>
            <p className={styles.chartSubtitle}>Average passenger loads by time of day</p>
          </div>

          <div className={styles.svgContainer}>
            <svg viewBox="0 0 760 180" className={styles.chartSvgLine}>
              {/* Gridlines */}
              <line x1="50" y1="20" x2="720" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="50" y1="55" x2="720" y2="55" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="50" y1="90" x2="720" y2="90" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="50" y1="125" x2="720" y2="125" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="50" y1="150" x2="720" y2="150" stroke="#cbd5e1" strokeWidth="1" />

              {/* Y Axis labels */}
              <text x="15" y="24" className={styles.chartAxisText}>80%</text>
              <text x="15" y="59" className={styles.chartAxisText}>60%</text>
              <text x="15" y="94" className={styles.chartAxisText}>40%</text>
              <text x="15" y="129" className={styles.chartAxisText}>20%</text>
              <text x="20" y="154" className={styles.chartAxisText}>0%</text>

              {/* Line path generation: Scale max passengers = 80 factor */}
              {/* x distance: 50 -> 720 (spacing = 134 per point) */}
              {/* Y: 150 -> 20 */}
              <path
                d="M 50 123.75 L 184 52.5 L 318 105 L 452 96.25 L 586 43.75 L 720 115"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3.5"
                strokeLinecap="round"
                className={styles.linePath}
              />

              {/* Data points */}
              {LOAD_DATA.map((d, index) => {
                const spacing = 134;
                const x = 50 + index * spacing;
                // Calculate y: height scale is 1.625px per passenger load
                const y = 150 - (d.passengers / 80) * 130;

                const isHovered = lineHovered === index;

                return (
                  <g key={d.hour} onMouseEnter={() => setLineHovered(index)} onMouseLeave={() => setLineHovered(null)}>
                    {/* Pulsing indicator when hovered */}
                    {isHovered && (
                      <circle cx={x} cy={y} r="10" fill="rgba(37, 99, 235, 0.15)" />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4}
                      fill="var(--color-surface)"
                      stroke="var(--color-primary)"
                      strokeWidth="3.5"
                      style={{ cursor: 'pointer', transition: 'r 0.2s' }}
                    />
                    <text x={x - 12} y="168" className={styles.chartAxisText}>{d.hour}</text>
                  </g>
                );
              })}
            </svg>

            {/* Live Line Tooltip */}
            <div className={styles.tooltipContainer} style={{ marginTop: '5px' }}>
              {lineHovered !== null ? (
                <span className={styles.tooltipText}>Avg Passenger load at {LOAD_DATA[lineHovered].hour} : <strong>{LOAD_DATA[lineHovered].passengers}%</strong> of capacity</span>
              ) : (
                <span className={styles.tooltipPrompt}>Hover over points to inspect load factor</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Report Generation Center ── */}
      <div className={styles.reportCard}>
        <div className={styles.reportHeader}>
          <h3 className={styles.chartTitle}>Reports Export Center</h3>
          <p className={styles.chartSubtitle}>Select dataset summaries and export immediately for operations audits</p>
        </div>

        <form onSubmit={handleGenerateReport} className={styles.reportForm}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Select Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className={styles.formSelect}
              >
                <option value="fleet_efficiency">Fleet Efficiency & Utilisation Summary</option>
                <option value="expense_breakdown">Expense & Fuel Cost Analysis</option>
                <option value="driver_logs">Driver Scheduling & Log Audit</option>
                <option value="maintenance_tickets">Preventive Maintenance Schedule</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>File Format</label>
              <select
                value={reportFormat}
                onChange={(e) => setReportFormat(e.target.value)}
                className={styles.formSelect}
              >
                <option value="pdf">Adobe PDF Format (.pdf)</option>
                <option value="csv">Excel Spreadsheet (.csv)</option>
              </select>
            </div>

            <div className={styles.formGroup} style={{ justifyContent: 'flex-end' }}>
              <button
                type="submit"
                disabled={isGenerating}
                className={styles.exportBtn}
              >
                {isGenerating ? (
                  <>
                    <svg className={styles.spin} viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none"><circle cx="12" cy="12" r="10"/><path d="M4 12a8 8 0 0 1 8-8"/></svg>
                    Generating report...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                    Generate & Download
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {reportStatus && (
          <div className={styles.toastNotification}>
            {reportStatus}
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsPage;
