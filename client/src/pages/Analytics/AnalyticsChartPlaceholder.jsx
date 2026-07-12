import React from 'react';
import styles from './Analytics.module.css';

function AnalyticsChartPlaceholder({ type, title, data, kpis }) {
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
            {data && data.map((item, index) => {
              const rectWidth = 24;
              const spacing = 50;
              const x = 50 + index * spacing;
              const height = (item.value / 100) * 110;
              const y = 130 - height;
              const fill = index === 2 ? "var(--color-secondary)" : "var(--color-primary)";
              return (
                <g key={item.label}>
                  <rect x={x} y={y} width={rectWidth} height={height} fill={fill} rx="3" />
                  <text x={x - 2} y="145" className={styles.chartText}>{item.label}</text>
                </g>
              );
            })}

            <text x="8" y="24" className={styles.chartText}>100%</text>
            <text x="12" y="64" className={styles.chartText}>50%</text>
            <text x="16" y="104" className={styles.chartText}>25%</text>
            <text x="20" y="134" className={styles.chartText}>0%</text>
          </svg>
        )}

        {type === 'efficiency' && (() => {
          // Math helper for coordinates
          const getCoords = () => {
            if (!data || data.length === 0) return [];
            return data.map((item, index) => {
              const x = 50 + index * 48;
              const val = Number(item.value || 0);
              const y = 130 - (val / 12) * 110;
              return { x, y, month: item.month };
            });
          };

          const coords = getCoords();
          const pathD = coords.length > 0 
            ? `M ${coords.map(c => `${c.x} ${c.y}`).join(' L ')}`
            : '';

          return (
            <svg viewBox="0 0 320 160" className={styles.svgChart}>
              {/* Gridlines */}
              <line x1="30" y1="20" x2="300" y2="20" stroke="#f1f5f9" />
              <line x1="30" y1="60" x2="300" y2="60" stroke="#f1f5f9" />
              <line x1="30" y1="100" x2="300" y2="100" stroke="#f1f5f9" />
              <line x1="30" y1="130" x2="300" y2="130" stroke="#cbd5e1" strokeWidth="1.5" />
              
              {/* Line Path */}
              {pathD && (
                <path d={pathD} fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
              )}
              
              {/* Points */}
              {coords.map((c, idx) => (
                <circle 
                  key={c.month} 
                  cx={c.x} 
                  cy={c.y} 
                  r="4" 
                  fill="white" 
                  stroke={idx === 2 ? "var(--color-secondary)" : "var(--color-primary)"} 
                  strokeWidth="2.5" 
                />
              ))}

              {/* Y Axis labels */}
              <text x="8" y="24" className={styles.chartText}>12 km/L</text>
              <text x="12" y="64" className={styles.chartText}>8 km/L</text>
              <text x="12" y="104" className={styles.chartText}>4 km/L</text>
              <text x="16" y="134" className={styles.chartText}>0 km/L</text>
              
              {/* X Axis labels */}
              {coords.map(c => (
                <text key={c.month} x={c.x - 5} y="145" className={styles.chartText}>{c.month}</text>
              ))}
            </svg>
          );
        })()}

        {type === 'cost' && (() => {
          const fuel = Number(data?.Fuel || 0);
          const maint = Number(data?.Maintenance || 0);
          const misc = Number(data?.TollsMisc || 0);
          const total = fuel + maint + misc || 1;

          const shareFuel = fuel / total;
          const shareMaint = maint / total;
          const shareMisc = misc / total;

          const lenFuel = Math.round(shareFuel * 314);
          const lenMaint = Math.round(shareMaint * 314);
          const lenMisc = 314 - lenFuel - lenMaint;

          const offsetFuel = 0;
          const offsetMaint = -lenFuel;
          const offsetMisc = -(lenFuel + lenMaint);

          const formattedTotal = kpis?.operationalCost 
            ? `₹${Number(kpis.operationalCost).toLocaleString('en-IN')}`
            : '₹0';

          return (
            <svg viewBox="0 0 320 160" className={styles.svgChart}>
              <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-primary)" strokeWidth="20" strokeDasharray={`${lenFuel} 314`} strokeDashoffset={offsetFuel} />
              <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-secondary)" strokeWidth="20" strokeDasharray={`${lenMaint} 314`} strokeDashoffset={offsetMaint} />
              <circle cx="160" cy="80" r="50" fill="transparent" stroke="var(--color-accent)" strokeWidth="20" strokeDasharray={`${lenMisc} 314`} strokeDashoffset={offsetMisc} />
              <circle cx="160" cy="80" r="38" fill="var(--color-surface)" />

              <text x="160" y="84" textAnchor="middle" fontWeight="bold" fontSize="10" fill="var(--color-text)">{formattedTotal}</text>
              
              {/* Legend */}
              <text x="15" y="130" className={styles.chartText}>🔵 Fuel (₹{Number(fuel).toLocaleString('en-IN')})</text>
              <text x="15" y="145" className={styles.chartText}>🟡 Maint. (₹{Number(maint).toLocaleString('en-IN')})</text>
              <text x="170" y="130" className={styles.chartText}>🟢 Tolls/Misc (₹{Number(misc).toLocaleString('en-IN')})</text>
            </svg>
          );
        })()}

        {type === 'roi' && (
          <div className={styles.roiContainer}>
            {data && data.map((item, index) => {
              const colors = ['var(--color-success)', 'var(--color-primary)', 'var(--color-success)', 'var(--color-accent)', 'var(--color-primary)'];
              const barColor = colors[index % colors.length];
              return (
                <div key={item.vehicle} className={styles.roiRow}>
                  <span className={styles.roiVehicle}>{item.vehicle}</span>
                  <div className={styles.roiBarBg}>
                    <div 
                      className={styles.roiBarFill} 
                      style={{ width: `${Math.min(100, Math.max(0, item.roi))}%`, backgroundColor: barColor }} 
                    />
                  </div>
                  <span className={styles.roiPercentage}>{item.roi}%</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsChartPlaceholder;
