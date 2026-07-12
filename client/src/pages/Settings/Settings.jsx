import React, { useState } from 'react';
import styles from './Settings.module.css';

function Settings() {
  // Theme State
  const [theme, setTheme] = useState('light'); // light, dark, system

  // Profile Form state
  const [name, setName] = useState('Rounak Singh');
  const [email, setEmail] = useState('rounak@transitops.org');
  const [phone, setPhone] = useState('+91 98765 43210');

  // Notifications State
  const [notifyDispatch, setNotifyDispatch] = useState(true);
  const [notifyMaintenance, setNotifyMaintenance] = useState(true);
  const [notifyFuelLimit, setNotifyFuelLimit] = useState(false);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(true);

  // App Preferences State
  const [currency, setCurrency] = useState('INR');
  const [timezone, setTimezone] = useState('IST');
  const [refreshInterval, setRefreshInterval] = useState('30');

  // Feedback State
  const [saveStatus, setSaveStatus] = useState('');

  const handleSaveAll = (e) => {
    e.preventDefault();
    setSaveStatus('Saving settings...');
    setTimeout(() => {
      setSaveStatus('✅ Settings updated successfully!');
      setTimeout(() => setSaveStatus(''), 3000);
    }, 1000);
  };

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>System Settings</h1>
          <p className={styles.subtitle}>Configure user profile, role permissions, notification preferences, and global application states</p>
        </div>
      </div>

      <form onSubmit={handleSaveAll} className={styles.settingsForm}>
        {/* ── First Grid Row: Profile & Role Card ── */}
        <div className={styles.rowGrid}>
          {/* Card 1: User Profile */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>User Profile</h3>
            <div className={styles.avatarSection}>
              <div className={styles.avatarPlaceholder}>RS</div>
              <div>
                <h4 className={styles.avatarName}>{name}</h4>
                <p className={styles.avatarRole}>Platform Operator</p>
              </div>
            </div>
            
            <div className={styles.cardForm}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Mobile Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={styles.formInput}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Role Information */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Role Information</h3>
            <div className={styles.roleHeader}>
              <span className={styles.roleBadge}>OPERATOR ROLE</span>
              <p className={styles.roleDesc}>Logged in with administrative access. Below are your modular permissions:</p>
            </div>
            
            <div className={styles.permissionsList}>
              <div className={styles.permissionItem}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Dispatch & Schedule Trips (Modify & Cancel)</span>
              </div>
              <div className={styles.permissionItem}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Log and Update Fleet Maintenance logs</span>
              </div>
              <div className={styles.permissionItem}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Record Fuel Refuels and operational spends</span>
              </div>
              <div className={styles.permissionItem}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#cbd5e1" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                <span className={styles.mutedText}>Access Developer API settings & webhooks (Read-Only)</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Second Grid Row: Preferences & Theme ── */}
        <div className={styles.rowGrid}>
          {/* Card 3: Notifications preferences */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Notification Preferences</h3>
            <p className={styles.cardSubtitle}>Choose what operational digests and warning flags are pushed to you.</p>

            <div className={styles.togglesList}>
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={notifyDispatch}
                  onChange={(e) => setNotifyDispatch(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Dispatch alerts</span>
                  <span className={styles.toggleDesc}>Notify when a trip starts, completes or gets cancelled</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={notifyMaintenance}
                  onChange={(e) => setNotifyMaintenance(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Maintenance schedule updates</span>
                  <span className={styles.toggleDesc}>Notify when a vehicle enters or exits repair service</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={notifyFuelLimit}
                  onChange={(e) => setNotifyFuelLimit(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Low efficiency warnings</span>
                  <span className={styles.toggleDesc}>Flag alerts if fuel efficiency falls below safety boundaries</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={notifyWeeklyDigest}
                  onChange={(e) => setNotifyWeeklyDigest(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Weekly operational email reports</span>
                  <span className={styles.toggleDesc}>Summary of total spends and fleet utilization analytics</span>
                </div>
              </label>
            </div>
          </div>

          {/* Card 4: App Preferences & Theme */}
          <div className={styles.card} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <h3 className={styles.cardTitle}>Application Preferences</h3>
              <p className={styles.cardSubtitle}>Configure local units, currencies, and UI layout settings.</p>
            </div>

            <div className={styles.cardForm}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Operations Timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className={styles.formSelect}
                >
                  <option value="IST">Asia/Kolkata (IST - UTC+5:30)</option>
                  <option value="UTC">Coordinated Universal Time (UTC)</option>
                  <option value="EST">US Eastern Time (EST - UTC-5:00)</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Default Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className={styles.formSelect}
                >
                  <option value="INR">Indian Rupee (₹ - INR)</option>
                  <option value="USD">US Dollar ($ - USD)</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Auto-Refresh Interval</label>
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(e.target.value)}
                  className={styles.formSelect}
                >
                  <option value="15">Every 15 seconds</option>
                  <option value="30">Every 30 seconds</option>
                  <option value="60">Every 1 minute</option>
                </select>
              </div>
            </div>

            {/* Theme preferences */}
            <div className={styles.themeSection}>
              <label className={styles.formLabel}>Theme Selection</label>
              <div className={styles.themeRow}>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`${styles.themeBtn} ${theme === 'light' ? styles.themeBtnActive : ''}`}
                >
                  ☀️ Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`${styles.themeBtn} ${theme === 'dark' ? styles.themeBtnActive : ''}`}
                >
                  🌙 Dark
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className={`${styles.themeBtn} ${theme === 'system' ? styles.themeBtnActive : ''}`}
                >
                  💻 System
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Actions Footer ── */}
        <div className={styles.footerRow}>
          {saveStatus && <span className={styles.saveStatus}>{saveStatus}</span>}
          <button type="submit" className={styles.saveBtn}>
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
