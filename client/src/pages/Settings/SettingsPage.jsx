import React, { useState } from 'react';
import styles from './SettingsPage.module.css';

function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general'); // general, fleet, notifications, profile, developer

  // Save states feedback
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // 1. General Settings state
  const [systemName, setSystemName] = useState('TransitOps Platform');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [currency, setCurrency] = useState('INR');
  const [language, setLanguage] = useState('en-US');
  const [refreshInterval, setRefreshInterval] = useState('30');

  // 2. Fleet Config state
  const [speedLimit, setSpeedLimit] = useState('80');
  const [fuelThreshold, setFuelThreshold] = useState('15');
  const [odoUnit, setOdoUnit] = useState('km');
  const [gpsPing, setGpsPing] = useState('10');

  // 3. Notifications state
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  // 4. Admin Profile state
  const [adminName, setAdminName] = useState('Administrator');
  const [adminEmail, setAdminEmail] = useState('admin@transitops.com');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 5. Developer state
  const [webhookUrl, setWebhookUrl] = useState('https://api.mycompany.com/transit-webhooks');
  const [apiKey, setApiKey] = useState('tok_dev_TransitOps_7x9aB28cDFgHjKlMnOpQr');
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Simulated Save Form
  const handleSaveSettings = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage('');
    
    // Simulate API request latency
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage('✅ Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 1200);
  };

  // Generate simulated API Token
  const handleGenerateToken = (e) => {
    e.preventDefault();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = 'tok_dev_TransitOps_';
    for (let i = 0; i < 20; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setApiKey(token);
    alert('New API token generated successfully!');
  };

  // Copy API Token to Clipboard
  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className={styles.container}>
      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>System Settings</h1>
          <p className={styles.subtitle}>Configure application values, thresholds, admin details, and developer integrations</p>
        </div>
      </div>

      {/* ── Layout Panels Grid ── */}
      <div className={styles.layoutGrid}>
        {/* Left Side: Tabs Navigation Links */}
        <div className={styles.sidebarPanel}>
          <nav className={styles.tabsNav} role="tablist">
            <button
              role="tab"
              aria-selected={activeTab === 'general'}
              onClick={() => { setActiveTab('general'); setSaveMessage(''); }}
              className={`${styles.tabLink} ${activeTab === 'general' ? styles.tabLinkActive : ''}`}
            >
              ⚙️ General Configuration
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'fleet'}
              onClick={() => { setActiveTab('fleet'); setSaveMessage(''); }}
              className={`${styles.tabLink} ${activeTab === 'fleet' ? styles.tabLinkActive : ''}`}
            >
              🚌 Fleet & Safety Config
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'notifications'}
              onClick={() => { setActiveTab('notifications'); setSaveMessage(''); }}
              className={`${styles.tabLink} ${activeTab === 'notifications' ? styles.tabLinkActive : ''}`}
            >
              🔔 Notifications Settings
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => { setActiveTab('profile'); setSaveMessage(''); }}
              className={`${styles.tabLink} ${activeTab === 'profile' ? styles.tabLinkActive : ''}`}
            >
              👤 Profile & Security
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'developer'}
              onClick={() => { setActiveTab('developer'); setSaveMessage(''); }}
              className={`${styles.tabLink} ${activeTab === 'developer' ? styles.tabLinkActive : ''}`}
            >
              💻 Developer & Webhooks
            </button>
          </nav>
        </div>

        {/* Right Side: Active Settings Panel Form */}
        <div className={styles.contentPanel}>
          <form onSubmit={handleSaveSettings} className={styles.settingsForm}>
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className={styles.tabSection}>
                <h3 className={styles.sectionTitle}>General Configuration</h3>
                <p className={styles.sectionDesc}>Customize naming conventions, localization parameters, and data refresh cycles.</p>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Platform / System Name</label>
                    <input
                      type="text"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Timezone Settings</label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+5:30)</option>
                      <option value="UTC">Coordinated Universal Time (UTC)</option>
                      <option value="America/New_York">Eastern Time (EST/EDT)</option>
                      <option value="Europe/London">London (GMT/BST)</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Base Currency Units</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="INR">Indian Rupee (₹ - INR)</option>
                      <option value="USD">US Dollar ($ - USD)</option>
                      <option value="EUR">Euro (€ - EUR)</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Locale / Display Language</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="en-US">English (US)</option>
                      <option value="en-GB">English (UK)</option>
                      <option value="hi-IN">Hindi (India)</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Automatic Page Refresh Cycle</label>
                    <select
                      value={refreshInterval}
                      onChange={(e) => setRefreshInterval(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="15">Every 15 seconds</option>
                      <option value="30">Every 30 seconds</option>
                      <option value="60">Every 1 minute</option>
                      <option value="0">Disabled / Manual refresh</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Fleet Settings Tab */}
            {activeTab === 'fleet' && (
              <div className={styles.tabSection}>
                <h3 className={styles.sectionTitle}>Fleet & Safety Config</h3>
                <p className={styles.sectionDesc}>Set global telemetry variables, odometer options, and system safety alert boundaries.</p>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Speed Limit Warning Threshold (km/h)</label>
                    <input
                      type="number"
                      value={speedLimit}
                      onChange={(e) => setSpeedLimit(e.target.value)}
                      min="40"
                      max="140"
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Low Fuel Alert Threshold (%)</label>
                    <input
                      type="number"
                      value={fuelThreshold}
                      onChange={(e) => setFuelThreshold(e.target.value)}
                      min="5"
                      max="40"
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Odometer Display Units</label>
                    <select
                      value={odoUnit}
                      onChange={(e) => setOdoUnit(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="km">Kilometers (km)</option>
                      <option value="mi">Miles (mi)</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>GPS Telemetry Ping Cycle</label>
                    <select
                      value={gpsPing}
                      onChange={(e) => setGpsPing(e.target.value)}
                      className={styles.formSelect}
                    >
                      <option value="5">Every 5 seconds</option>
                      <option value="10">Every 10 seconds</option>
                      <option value="30">Every 30 seconds</option>
                      <option value="60">Every 60 seconds</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className={styles.tabSection}>
                <h3 className={styles.sectionTitle}>Notifications Settings</h3>
                <p className={styles.sectionDesc}>Toggle how and when you want to receive operational alerts.</p>

                <div className={styles.togglesList}>
                  <div className={styles.toggleRow}>
                    <div className={styles.toggleInfo}>
                      <span className={styles.toggleTitle}>Email Incident Digests</span>
                      <span className={styles.toggleDesc}>Send daily/weekly summaries of vehicle maintenance status and expenses</span>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={emailAlerts}
                        onChange={(e) => setEmailAlerts(e.target.checked)}
                      />
                      <span className={styles.slider} />
                    </label>
                  </div>

                  <div className={styles.toggleRow}>
                    <div className={styles.toggleInfo}>
                      <span className={styles.toggleTitle}>Browser Push Notifications</span>
                      <span className={styles.toggleDesc}>Instant push alerts on dispatch approvals and emergency service logs</span>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={pushAlerts}
                        onChange={(e) => setPushAlerts(e.target.checked)}
                      />
                      <span className={styles.slider} />
                    </label>
                  </div>

                  <div className={styles.toggleRow}>
                    <div className={styles.toggleInfo}>
                      <span className={styles.toggleTitle}>SMS Dispatch Alerts</span>
                      <span className={styles.toggleDesc}>Send SMS to drivers and admins upon route changes</span>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={smsAlerts}
                        onChange={(e) => setSmsAlerts(e.target.checked)}
                      />
                      <span className={styles.slider} />
                    </label>
                  </div>

                  <div className={styles.toggleRow}>
                    <div className={styles.toggleInfo}>
                      <span className={styles.toggleTitle}>Weekly Operations Summary</span>
                      <span className={styles.toggleDesc}>Auto-generate and email analytics reports every Monday morning</span>
                    </div>
                    <label className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={weeklyDigest}
                        onChange={(e) => setWeeklyDigest(e.target.checked)}
                      />
                      <span className={styles.slider} />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className={styles.tabSection}>
                <h3 className={styles.sectionTitle}>Profile & Security</h3>
                <p className={styles.sectionDesc}>Update administrator identity information and change login credentials.</p>

                <div className={styles.avatarRow}>
                  <div className={styles.avatarPlaceholder}>
                    <span>ADM</span>
                  </div>
                  <div>
                    <h4 className={styles.avatarTitle}>{adminName}</h4>
                    <span className={styles.avatarSub}>Super Administrator Role</span>
                  </div>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Admin User Name</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Notification Email address</label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Confirm Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Developer Tab */}
            {activeTab === 'developer' && (
              <div className={styles.tabSection}>
                <h3 className={styles.sectionTitle}>Developer & Webhooks</h3>
                <p className={styles.sectionDesc}>Register webhook end-points and inspect API authorization client tokens.</p>

                <div className={styles.devCard}>
                  <div className={styles.formGroup} style={{ marginBottom: '1.25rem' }}>
                    <label className={styles.formLabel}>Active Webhook URL</label>
                    <input
                      type="url"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>API Client Secret Key</label>
                    <div className={styles.tokenGroup}>
                      <input
                        type="text"
                        readOnly
                        value={apiKey}
                        className={`${styles.formInput} ${styles.tokenInput}`}
                      />
                      <button
                        type="button"
                        onClick={handleCopyToClipboard}
                        className={styles.copyBtn}
                      >
                        {copyFeedback ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={handleGenerateToken}
                        className={styles.regenBtn}
                      >
                        Regen
                      </button>
                    </div>
                    <span className={styles.formHint}>Include this token in all HTTP Authorization headers for webhook callbacks.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions Row */}
            <div className={styles.actionsFooter}>
              {saveMessage && (
                <span className={styles.saveAlert}>{saveMessage}</span>
              )}
              <button
                type="submit"
                disabled={isSaving}
                className={styles.submitBtn}
              >
                {isSaving ? 'Saving Changes...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
