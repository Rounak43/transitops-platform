import React from 'react';
import styles from './Analytics.module.css';

function AnalyticsChartPlaceholder({ type, title }) {
  return (
    <div className={styles.chartCard}>
      <h3 className={styles.chartTitle}>{title}</h3>
      <div className={styles.chartContent}>
        {type === 'utilization' && (
          <svg viewBox="0 0 320 160" className={styles.svgChart}>
            {/* Gridlines */}
            <line x1="30" y1="20" x2="300" y2="20" stroke="#f1f5f9" />
            <line x1="30" y1="60" x2="300" y2="60" stroke="#f1f5f9" />
            <line x1="30" y1="100" x2="300" y2="100" stroke="#f1f5f9" />
            <line x1="30" y1="130" x2="300" y2="130" stroke="#cbd5e1" strokeWidth="1.5" />
            
            {/* Bars */}
            <rect x="50" y="40" width="24" height="90" fill="var(--color-primary)" rx="3" />
            <rect x="100" y="60" width="24" height="70" fill="var(--color-primary)" rx="3" />
            <rect x="150" y="30" width="24" height="100" fill="var(--color-secondary)" rx="3" />
            <rect x="200" y="75" width="24" height="55" fill="var(--color-primary)" rx="3" />
            <rect x="250" y="50" width="24" height="80" fill="var(--color-primary)" rx="3" />

            {/* Labels */}
            <text x="48" y="145" className={styles.chartText}>MH-12</text>
            <text x="98" y="145" className={styles.chartText}>DL-01</text>
            <text x="148" y="145" className={styles.chartText}>KA-51</text>
            <text x="198" y="145" className={styles.chartText}>TS-09</text>
            <text x="248" y="145" className={styles.chartText}>TN-07</text>

            <text x="8" y="24" className={styles.chartText}>100%</text>
            <text x="12" y="64" className={styles.chartText}>50%</text>
            <text x="16" y="104" className={styles.chartText}>25%</text>
            <text x="20" y="134" className={styles.chartText}>0%</text>
          </svg>
        )}

        {type === 'efficiency' && (
          <svg viewBox="0 0 320 160" className={styles.svgChart}>
            {/* Gridlines */}
            <line x1="30" y1="20" x2="300" y2="20" stroke="#f1f5f9" />
            <line x1="30" y1="60" x2="300" y2="60" stroke="#f1f5f9" />
            <line x1="30" y1="100" x2="300" y2="100" stroke="#f1f5f9" />
            <line x1="30" y1="130" x2="300" y2="130" stroke="#cbd5e1" strokeWidth="1.5" />
            
            {/* Line Path */}
            <path d="M 50 110 L 100 70 L 150 50 L 200 80 L 250 40 L 300 90" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
            
            {/* Points */}
            <circle cx="50" cy="110" r="4" fill="white" stroke="var(--color-primary)" strokeWidth="2.5" />
            <circle cx="100" cy="70" r="4" fill="white" stroke="var(--color-primary)" strokeWidth="2.5" />
            <circle cx="150" cy="50" r="4" fill="white" stroke="var(--color-secondary)" strokeWidth="2.5" />
            <circle cx="200" cy="80" r="4" fill="white" stroke="var(--color-primary)" strokeWidth="2.5" />
            <circle cx="250" cy="40" r="4" fill="white" stroke="var(--color-primary)" strokeWidth="2.5" />
            <circle cx="300" cy="90" r="4" fill="white" stroke="var(--color-primary)" strokeWidth="2.5" />

            {/* Y Axis labels */}
            <text x="8" y="24" className={styles.chartText}>12 km/L</text>
            <text x="12" y="64" className={styles.chartText}>8 km/L</text>
            <text x="12" y="104" className={styles.chartText}>4 km/L</text>
            <text x="16" y="134" className={styles.chartText}>0 km/L</text>
            
            {/* X Axis labels */}
            <text x="45" y="145" className={styles.chartText}>Jan</text>
            <text x="95" y="145" className={styles.chartText}>Feb</text>
            <text x="145" y="145" className={styles.chartText}>Mar</text>
            <text x="195" y="145" className={styles.chartText}>Apr</text>
            <text x="245" y="145" className={styles.chartText}>May</text>
            <text x="295" y="145" className={styles.chartText}>Jun</text>
          </svg>
        )}

        {type === 'cost' && (
          <svg viewBox="0 0 320 160" className={styles.svgChart}>
            {/* Pie / Donut representation using SVG path */}
            <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-primary)" strokeWidth="20" strokeDasharray="180 314" strokeDashoffset="0" />
            <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-secondary)" strokeWidth="20" strokeDasharray="80 314" strokeDashoffset="-180" />
            <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-accent)" strokeWidth="20" strokeDasharray="54 314" strokeDashoffset="-260" />
            <circle cx="160" cy="80" r="38" fill="var(--color-surface)" />

            <text x="160" y="86" textAnchor="middle" fontWeight="bold" fontSize="11" fill="var(--color-text)">₹74,120</text>
            
            {/* Legend */}
            <text x="15" y="130" className={styles.chartText}>🔵 Fuel</text>
            <text x="15" y="145" className={styles.chartText}>🟡 Maint.</text>
            <text x="110" y="130" className={styles.chartText}>🟢 Tolls/Misc</text>
          </svg>
        )}

        {type === 'roi' && (
          <div className={styles.roiContainer}>
            <div className={styles.roiRow}>
              <span className={styles.roiVehicle}>MH-12-GQ-4567</span>
              <div className={styles.roiBarBg}><div className={styles.roiBarFill} style={{ width: '84%', backgroundColor: 'var(--color-success)' }} /></div>
              <span className={styles.roiPercentage}>84%</span>
            </div>
            <div className={styles.roiRow}>
              <span className={styles.roiVehicle}>DL-01-AP-9012</span>
              <div className={styles.roiBarBg}><div className={styles.roiBarFill} style={{ width: '62%', backgroundColor: 'var(--color-primary)' }} /></div>
              <span className={styles.roiPercentage}>62%</span>
            </div>
            <div className={styles.roiRow}>
              <span className={styles.roiVehicle}>KA-51-MB-3456</span>
              <div className={styles.roiBarBg}><div className={styles.roiBarFill} style={{ width: '91%', backgroundColor: 'var(--color-success)' }} /></div>
              <span className={styles.roiPercentage}>91%</span>
            </div>
            <div className={styles.roiRow}>
              <span className={styles.roiVehicle}>TS-09-UB-8877</span>
              <div className={styles.roiBarBg}><div className={styles.roiBarFill} style={{ width: '45%', backgroundColor: 'var(--color-accent)' }} /></div>
              <span className={styles.roiPercentage}>45%</span>
            </div>
            <div className={styles.roiRow}>
              <span className={styles.roiVehicle}>TN-07-CS-1122</span>
              <div className={styles.roiBarBg}><div className={styles.roiBarFill} style={{ width: '70%', backgroundColor: 'var(--color-primary)' }} /></div>
              <span className={styles.roiPercentage}>70%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsChartPlaceholder;
