import React, { useState, useEffect, useCallback } from 'react';
import styles from './Settings.module.css';
import { useAuth } from '../../context/AuthContext.jsx';
import { 
  getProfile, 
  updateProfile, 
  getSettings, 
  updateSettings, 
  changePassword 
} from '../../services/settingsApi';

const DEFAULT_PREFERENCES = {
  notifications: {
    email: true,
    maintenance: true,
    trip: true,
    fuel: false,
    expense: true
  },
  appPreferences: {
    currency: 'INR',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'IST',
    autoRefresh: true,
    refreshInterval: 30
  }
};

function Settings() {
  const { user, role, logout } = useAuth();

  // Theme State
  const [theme, setTheme] = useState('light'); // light, dark, system

  // Profile Form state
  const [profileData, setProfileData] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 99000 01111');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notifications State
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [maintAlerts, setMaintAlerts] = useState(true);
  const [tripAlerts, setTripAlerts] = useState(true);
  const [fuelAlerts, setFuelAlerts] = useState(false);
  const [expenseAlerts, setExpenseAlerts] = useState(true);

  // App Preferences State
  const [currency, setCurrency] = useState('INR');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [timezone, setTimezone] = useState('IST');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('30');

  // UI feedback states
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch all profile and settings from backend
  const loadSettingsData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const [profileRes, settingsRes] = await Promise.all([
        getProfile(),
        getSettings()
      ]);

      if (profileRes.success && settingsRes.success) {
        const prof = profileRes.data;
        setProfileData(prof);
        setName(prof.name || '');
        setEmail(prof.email || '');

        const pref = settingsRes.data;
        const notif = pref.notifications || DEFAULT_PREFERENCES.notifications;
        const appPref = pref.appPreferences || DEFAULT_PREFERENCES.appPreferences;

        setEmailNotifications(!!notif.email);
        setMaintAlerts(!!notif.maintenance);
        setTripAlerts(!!notif.trip);
        setFuelAlerts(!!notif.fuel);
        setExpenseAlerts(!!notif.expense);

        setCurrency(appPref.currency || 'INR');
        setDateFormat(appPref.dateFormat || 'DD/MM/YYYY');
        setTimezone(appPref.timezone || 'IST');
        setAutoRefresh(appPref.autoRefresh !== false);
        setRefreshInterval(String(appPref.refreshInterval || '30'));
      } else {
        setErrorMessage('Failed to retrieve system settings from server.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error occurred while communicating with settings APIs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettingsData();
  }, [loadSettingsData]);

  // Form validations & updates submit
  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaveStatus('Saving settings changes...');
    setErrorMessage('');

    if (!name.trim() || !email.trim()) {
      setErrorMessage('Profile name and email cannot be blank.');
      setSaveStatus('');
      return;
    }

    try {
      // 1. Update Profile (Name, Email)
      const profUpdate = await updateProfile({ name: name.trim(), email: email.trim() });
      if (!profUpdate.success) {
        throw new Error(profUpdate.message || 'Failed to update profile.');
      }

      // 2. Update Preferences
      const prefPayload = {
        notifications: {
          email: emailNotifications,
          maintenance: maintAlerts,
          trip: tripAlerts,
          fuel: fuelAlerts,
          expense: expenseAlerts
        },
        appPreferences: {
          currency,
          dateFormat,
          timezone,
          autoRefresh,
          refreshInterval: parseInt(refreshInterval, 10)
        }
      };
      const prefUpdate = await updateSettings(prefPayload);
      if (!prefUpdate.success) {
        throw new Error(prefUpdate.message || 'Failed to update settings preferences.');
      }

      // 3. Update Password if modified
      if (currentPassword || newPassword || confirmPassword) {
        if (!currentPassword || !newPassword || !confirmPassword) {
          throw new Error('To change password, you must fill current, new, and confirm password fields.');
        }
        if (newPassword.length < 6) {
          throw new Error('New password must be at least 6 characters long.');
        }
        if (newPassword !== confirmPassword) {
          throw new Error('New password does not match confirmation password.');
        }

        const pwdUpdate = await changePassword({ currentPassword, newPassword });
        if (!pwdUpdate.success) {
          throw new Error(pwdUpdate.message || 'Password update failed.');
        }

        // Clear password inputs on success
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }

      setSaveStatus('✅ Settings and profile updated successfully!');
      setTimeout(() => setSaveStatus(''), 5000);
      
      // Reload profile data (updates last_login timestamp display, user role, status)
      await loadSettingsData();
    } catch (err) {
      setErrorMessage(err.message || 'An error occurred while saving.');
      setSaveStatus('');
    }
  };

  // Re-load fresh data from backend
  const handleCancelChanges = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    loadSettingsData();
  };

  // Revert UI fields back to hardcoded system defaults
  const handleResetDefaults = () => {
    setEmailNotifications(DEFAULT_PREFERENCES.notifications.email);
    setMaintAlerts(DEFAULT_PREFERENCES.notifications.maintenance);
    setTripAlerts(DEFAULT_PREFERENCES.notifications.trip);
    setFuelAlerts(DEFAULT_PREFERENCES.notifications.fuel);
    setExpenseAlerts(DEFAULT_PREFERENCES.notifications.expense);

    setCurrency(DEFAULT_PREFERENCES.appPreferences.currency);
    setDateFormat(DEFAULT_PREFERENCES.appPreferences.dateFormat);
    setTimezone(DEFAULT_PREFERENCES.appPreferences.timezone);
    setAutoRefresh(DEFAULT_PREFERENCES.appPreferences.autoRefresh);
    setRefreshInterval(String(DEFAULT_PREFERENCES.appPreferences.refreshInterval));
    setTheme('light');
    
    setSaveStatus('Defaults restored. Click Save Settings to persist.');
    setTimeout(() => setSaveStatus(''), 4000);
  };

  const handleLogoutClick = () => {
    logout();
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>System Settings</h1>
          <p className={styles.subtitle}>Configure user profile, role permissions, notification preferences, and global application states</p>
        </div>
        <div className={styles.loadingSpinner}>Loading settings dashboard...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>System Settings</h1>
          <p className={styles.subtitle}>Configure user profile, role permissions, notification preferences, and global application states</p>
        </div>
      </div>

      {errorMessage && <div className={styles.errorAlert} style={{ marginBottom: '1.5rem' }}>{errorMessage}</div>}
      {saveStatus && <div className={styles.successAlert} style={{ marginBottom: '1.5rem' }}>{saveStatus}</div>}

      <form onSubmit={handleSaveAll} className={styles.settingsForm}>
        {/* ── First Grid Row: Profile & Change Password ── */}
        <div className={styles.rowGrid}>
          {/* Card 1: User Profile */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>User Profile</h3>
            <div className={styles.avatarSection}>
              <div className={styles.avatarPlaceholder}>
                {name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'US'}
              </div>
              <div>
                <h4 className={styles.avatarName}>{name || 'Username'}</h4>
                <p className={styles.avatarRole}>{role || 'Platform Operator'}</p>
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
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.formInput}
                  required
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

              {/* Status and Last Login Read-Only Details */}
              <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                <span>Status: <b style={{ color: 'var(--color-success)' }}>{profileData?.status || 'Active'}</b></span>
                <span>Last login: <b>{profileData?.last_login ? new Date(profileData.last_login).toLocaleString() : 'Never'}</b></span>
              </div>
            </div>
          </div>

          {/* Card 2: Change Password */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Change Password</h3>
            <p className={styles.cardSubtitle} style={{ marginBottom: '1rem' }}>Maintain account security by changing your credentials periodically.</p>
            
            <div className={styles.cardForm}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>New Password</label>
                <input
                  type="password"
                  placeholder="Min. 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={styles.formInput}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Second Grid Row: Preferences & App Config ── */}
        <div className={styles.rowGrid}>
          {/* Card 3: Notification preferences */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Notification Preferences</h3>
            <p className={styles.cardSubtitle}>Choose what operational digests and warning flags are pushed to you.</p>

            <div className={styles.togglesList}>
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Email Notifications</span>
                  <span className={styles.toggleDesc}>Receive security digests, exports, and profile activity logs</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={maintAlerts}
                  onChange={(e) => setMaintAlerts(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Maintenance Alerts</span>
                  <span className={styles.toggleDesc}>Notify when a vehicle enters, exits, or falls behind service limits</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={tripAlerts}
                  onChange={(e) => setTripAlerts(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Trip Alerts</span>
                  <span className={styles.toggleDesc}>Notify on trip dispatch, delay flags, cancellations or completions</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={fuelAlerts}
                  onChange={(e) => setFuelAlerts(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Fuel Alerts</span>
                  <span className={styles.toggleDesc}>Notify if mileage drops, or refuel quantities exceed capacity</span>
                </div>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={expenseAlerts}
                  onChange={(e) => setExpenseAlerts(e.target.checked)}
                />
                <div className={styles.checkboxInfo}>
                  <span className={styles.toggleTitle}>Expense Alerts</span>
                  <span className={styles.toggleDesc}>Notify if logged expenses exceed trip operational thresholds</span>
                </div>
              </label>
            </div>
          </div>

          {/* Card 4: App Preferences */}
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
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Date Format</label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                  className={styles.formSelect}
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 12/07/2026)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-07-12)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 07/12/2026)</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.checkboxRow} style={{ marginTop: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                  />
                  <div className={styles.checkboxInfo}>
                    <span className={styles.toggleTitle}>Auto-Refresh Dashboard</span>
                    <span className={styles.toggleDesc}>Refresh metric tables and status gauges automatically</span>
                  </div>
                </label>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Dashboard Refresh Interval</label>
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(e.target.value)}
                  className={styles.formSelect}
                  disabled={!autoRefresh}
                >
                  <option value="15">Every 15 seconds</option>
                  <option value="30">Every 30 seconds</option>
                  <option value="60">Every 1 minute</option>
                </select>
              </div>
            </div>

            {/* Theme Preferences */}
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

        {/* ── Third Grid Row: Role & System Permissions (Read-Only) ── */}
        <div className={styles.rowGrid}>
          <div className={styles.card} style={{ flex: 1 }}>
            <h3 className={styles.cardTitle}>System & Role Permissions</h3>
            <div className={styles.roleHeader} style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
              <span className={styles.roleBadge}>{(role || 'OPERATOR').toUpperCase()} ACCESS</span>
            </div>
            
            <div className={styles.permissionsList}>
              <div className={styles.permissionItem}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Read-Only view of Dashboard KPIs, map coordinates, and fleet status</span>
              </div>
              
              {role === 'Fleet Manager' ? (
                <>
                  <div className={styles.permissionItem}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span>Full CRUD management on Drivers, Vehicles, Fuel logs, Expenses, and Maintenance</span>
                  </div>
                  <div className={styles.permissionItem}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span>Full administrative access to user logins, database status checks, and password updates</span>
                  </div>
                </>
              ) : (
                <div className={styles.permissionItem}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#cbd5e1" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  <span className={styles.mutedText}>Administrative actions (CRUD logs, creating/deleting users and assets) are restricted</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Actions Footer ── */}
        <div className={styles.footerRow} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <button
              type="button"
              onClick={handleLogoutClick}
              className={styles.logoutFooterBtn}
            >
              Logout Session
            </button>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleResetDefaults}
              className={styles.resetBtn}
              style={{ background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleCancelChanges}
              className={styles.cancelBtn}
            >
              Cancel Changes
            </button>
            <button type="submit" className={styles.saveBtn}>
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Settings;
