/**
 * pages/Users/UsersPage.jsx
 *
 * User Management page — Fleet Manager only.
 * Full CRUD with search, role/status filters, modals, driver linking.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { userApi } from '../../services/userApi.js';
import api from '../../services/api.js';
import styles from './UsersPage.module.css';

// ── Utility: format date ──────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`${styles.toast} ${styles[`toast_${type}`]}`}>
      {type === 'success' ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      )}
      <span>{message}</span>
    </div>
  );
}

// ── Confirm Dialog ─────────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.confirmBox}>
        <div className={styles.confirmIcon}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <p className={styles.confirmMsg}>{message}</p>
        <div className={styles.confirmActions}>
          <button className={styles.formBtnSecondary} onClick={onCancel}>Cancel</button>
          <button className={styles.btnDanger} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Reset Password Modal ───────────────────────────────────────────────────────
function ResetPasswordModal({ user, onClose, onSuccess }) {
  const [pass, setPass]       = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    if (pass.length < 6)     { setErr('Password must be at least 6 characters.'); return; }
    if (pass !== confirm)    { setErr('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await userApi.resetPassword(user.id, pass);
      onSuccess(`Password for ${user.name} reset successfully.`);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Reset Password</h3>
          <button className={styles.modalCloseBtn} onClick={onClose}>✕</button>
        </div>
        <p className={styles.modalSubtext}>Setting new password for <strong>{user.name}</strong></p>
        {err && <div className={styles.errorMessage}>{err}</div>}
        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>New Password</label>
            <input type="password" className={styles.formInput} value={pass} onChange={e => setPass(e.target.value)} placeholder="Min. 6 characters" required/>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Confirm Password</label>
            <input type="password" className={styles.formInput} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" required/>
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.formBtnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.formBtnPrimary} disabled={loading}>
              {loading ? <span className={styles.spinner}/> : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Add / Edit User Modal ──────────────────────────────────────────────────────
const FLEET_MGR_ROLE_NAME = 'Fleet Manager';
const DRIVER_ROLE_NAME = 'Driver';

function UserModal({ mode, editData, roles, drivers, onClose, onSuccess }) {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    name:    editData?.name    || '',
    email:   editData?.email   || '',
    password: '',
    confirmPassword: '',
    role_id: editData?.role_id || '',
    status:  editData?.status  || 'Active',
  });
  const [driverAction, setDriverAction]  = useState('none');   // none | create | link
  const [existingDriverId, setExistingDriverId] = useState('');
  const [driverForm, setDriverForm] = useState({
    license_number: '', license_category: 'LMV', license_expiry_date: '',
    contact_number: '', safety_score: 100, driverStatus: 'Available',
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState('');

  const selectedRole = roles.find(r => String(r.id) === String(form.role_id));
  const isDriverRole = selectedRole?.name === DRIVER_ROLE_NAME;
  const isFleetMgr   = selectedRole?.name === FLEET_MGR_ROLE_NAME;

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const setDf = (key, val) => setDriverForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');

    if (!form.name.trim() || !form.email.trim() || !form.role_id) {
      setErr('Name, email, and role are required.');
      return;
    }
    if (!isEdit) {
      if (!form.password) { setErr('Password is required.'); return; }
      if (form.password.length < 6) { setErr('Password must be at least 6 characters.'); return; }
      if (form.password !== form.confirmPassword) { setErr('Passwords do not match.'); return; }
    }

    setLoading(true);
    try {
      const payload = {
        name:    form.name.trim(),
        email:   form.email.trim(),
        role_id: form.role_id,
        status:  form.status,
      };

      if (!isEdit) payload.password = form.password;

      // Attach driver info if creating Driver role user
      if (!isEdit && isDriverRole) {
        if (driverAction === 'create') {
          if (!driverForm.license_number || !driverForm.license_expiry_date) {
            setErr('License number and expiry date are required for driver profile.');
            setLoading(false);
            return;
          }
          payload.driver = { action: 'create', ...driverForm };
        } else if (driverAction === 'link') {
          if (!existingDriverId) { setErr('Please select an existing driver.'); setLoading(false); return; }
          payload.driver = { action: 'link', driver_id: existingDriverId };
        }
      }

      if (isEdit) {
        await userApi.update(editData.id, payload);
        onSuccess('User updated successfully.');
      } else {
        await userApi.create(payload);
        onSuccess('User created successfully.');
      }
    } catch (e) {
      setErr(e.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const availableRoles = isEdit
    ? roles
    : roles.filter(r => r.name !== FLEET_MGR_ROLE_NAME);

  return (
    <div className={styles.modalOverlay}>
      <div className={`${styles.modalContent} ${styles.modalLarge}`}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>{isEdit ? 'Edit User' : 'Add New User'}</h3>
          <button className={styles.modalCloseBtn} onClick={onClose}>✕</button>
        </div>

        {err && <div className={styles.errorMessage}>{err}</div>}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formGrid}>
            {/* Full Name */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Full Name *</label>
              <input className={styles.formInput} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Enter full name" required/>
            </div>

            {/* Email */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Email Address *</label>
              <input type="email" className={styles.formInput} value={form.email} onChange={e => set('email', e.target.value)} placeholder="user@transitops.com" required/>
            </div>

            {/* Password (create only) */}
            {!isEdit && (
              <>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Password *</label>
                  <input type="password" className={styles.formInput} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min. 6 characters" required/>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Confirm Password *</label>
                  <input type="password" className={styles.formInput} value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} placeholder="Repeat password" required/>
                </div>
              </>
            )}

            {/* Role */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Role *</label>
              <select className={styles.formSelect} value={form.role_id} onChange={e => set('role_id', e.target.value)} required>
                <option value="">Select role...</option>
                {availableRoles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Status</label>
              <select className={styles.formSelect} value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Driver profile section */}
          {!isEdit && isDriverRole && (
            <div className={styles.driverSection}>
              <div className={styles.driverSectionTitle}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                Driver Profile
              </div>

              <div className={styles.driverActions}>
                <label className={`${styles.radioOption} ${driverAction === 'none'   ? styles.radioActive : ''}`}>
                  <input type="radio" name="driverAction" value="none"   checked={driverAction === 'none'}   onChange={() => setDriverAction('none')}   /> Skip (Link later)
                </label>
                <label className={`${styles.radioOption} ${driverAction === 'create' ? styles.radioActive : ''}`}>
                  <input type="radio" name="driverAction" value="create" checked={driverAction === 'create'} onChange={() => setDriverAction('create')} /> Create New Driver
                </label>
                <label className={`${styles.radioOption} ${driverAction === 'link'   ? styles.radioActive : ''}`}>
                  <input type="radio" name="driverAction" value="link"   checked={driverAction === 'link'}   onChange={() => setDriverAction('link')}   /> Select Existing Driver
                </label>
              </div>

              {driverAction === 'create' && (
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>License Number *</label>
                    <input className={styles.formInput} value={driverForm.license_number} onChange={e => setDf('license_number', e.target.value)} placeholder="DL-KA-2024-001"/>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>License Category</label>
                    <select className={styles.formSelect} value={driverForm.license_category} onChange={e => setDf('license_category', e.target.value)}>
                      {['LMV','HMV','EC','C','B'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>License Expiry *</label>
                    <input type="date" className={styles.formInput} value={driverForm.license_expiry_date} onChange={e => setDf('license_expiry_date', e.target.value)}/>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Contact Number</label>
                    <input className={styles.formInput} value={driverForm.contact_number} onChange={e => setDf('contact_number', e.target.value)} placeholder="+91-9900001111"/>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Safety Score</label>
                    <input type="number" className={styles.formInput} min="0" max="100" value={driverForm.safety_score} onChange={e => setDf('safety_score', Number(e.target.value))}/>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Driver Status</label>
                    <select className={styles.formSelect} value={driverForm.driverStatus} onChange={e => setDf('driverStatus', e.target.value)}>
                      {['Available','On Trip','Off Duty','Suspended'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {driverAction === 'link' && (
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Select Driver</label>
                  <select className={styles.formSelect} value={existingDriverId} onChange={e => setExistingDriverId(e.target.value)}>
                    <option value="">Choose existing driver...</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.license_number})</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className={styles.formActions}>
            <button type="button" className={styles.formBtnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.formBtnPrimary} disabled={loading}>
              {loading ? <span className={styles.spinner}/> : (isEdit ? 'Save Changes' : 'Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Status Badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    'Active':   { bg: 'rgba(34,197,94,0.12)',  color: '#16a34a', dot: '#22c55e' },
    'Inactive': { bg: 'rgba(239,68,68,0.12)',   color: '#dc2626', dot: '#ef4444' },
  };
  const s = map[status] || map['Active'];
  return (
    <span className={styles.badge} style={{ background: s.bg, color: s.color }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, display:'inline-block', marginRight: 5 }}/>
      {status}
    </span>
  );
}

function RoleBadge({ role }) {
  const map = {
    'Fleet Manager':     { bg: 'rgba(255,138,0,0.12)',  color: '#c45f00' },
    'Driver':            { bg: 'rgba(34,197,94,0.12)',  color: '#15803d' },
    'Safety Officer':    { bg: 'rgba(14,165,233,0.12)', color: '#0369a1' },
    'Financial Analyst': { bg: 'rgba(168,85,247,0.12)', color: '#7e22ce' },
  };
  const s = map[role] || { bg: '#f1f5f9', color: '#475569' };
  return <span className={styles.badge} style={{ background: s.bg, color: s.color }}>{role}</span>;
}

// ── Skeleton loader row ────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className={styles.skeletonRow}>
      {[180,220,140,90,110,160].map((w,i) => (
        <td key={i}><div className={styles.skeleton} style={{width: w}}/></td>
      ))}
    </tr>
  );
}

// ── Main UsersPage ─────────────────────────────────────────────────────────────
function UsersPage() {
  const [users,   setUsers]   = useState([]);
  const [roles,   setRoles]   = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch]     = useState('');
  const [roleFilter, setRoleF]  = useState('');
  const [statusFilter, setStatF]= useState('');

  const [modal,   setModal]   = useState(null);  // null | 'add' | 'edit' | 'reset'
  const [selUser, setSelUser] = useState(null);

  const [confirm, setConfirm]   = useState(null);  // { userId, userName }
  const [toast,   setToast]     = useState(null);   // { message, type }

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes, driversRes] = await Promise.all([
        userApi.getAll({ search, role: roleFilter, status: statusFilter }),
        userApi.getRoles(),
        api.get('/drivers'),
      ]);
      setUsers(usersRes.data || []);
      setRoles(rolesRes.data || []);
      setDrivers(driversRes.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, showToast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = (user) => {
    setConfirm({ userId: user.id, userName: user.name });
  };

  const confirmDelete = async () => {
    try {
      await userApi.delete(confirm.userId);
      showToast(`${confirm.userName} deleted.`);
      setConfirm(null);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
      setConfirm(null);
    }
  };

  const handleSuccess = (msg) => {
    showToast(msg);
    setModal(null);
    setSelUser(null);
    fetchData();
  };

  return (
    <div className={styles.page}>
      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Confirm dialog */}
      {confirm && (
        <ConfirmDialog
          message={`Delete user "${confirm.userName}"? This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* Modals */}
      {(modal === 'add' || modal === 'edit') && (
        <UserModal
          mode={modal}
          editData={modal === 'edit' ? selUser : null}
          roles={roles}
          drivers={drivers}
          onClose={() => { setModal(null); setSelUser(null); }}
          onSuccess={handleSuccess}
        />
      )}
      {modal === 'reset' && selUser && (
        <ResetPasswordModal
          user={selUser}
          onClose={() => { setModal(null); setSelUser(null); }}
          onSuccess={handleSuccess}
        />
      )}

      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>User Management</h1>
          <p className={styles.pageSubtitle}>Manage team accounts and access roles</p>
        </div>
        <button
          id="add-user-btn"
          className={styles.btnPrimary}
          onClick={() => setModal('add')}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add User
        </button>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            id="users-search"
            className={styles.searchInput}
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select id="role-filter" className={styles.filterSelect} value={roleFilter} onChange={e => setRoleF(e.target.value)}>
          <option value="">All Roles</option>
          {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
        </select>

        <select id="status-filter" className={styles.filterSelect} value={statusFilter} onChange={e => setStatF(e.target.value)}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <span className={styles.countChip}>{users.length} user{users.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <div className={styles.empty}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                    <p>No users found</p>
                    <span>Try adjusting your filters or add a new user</span>
                  </div>
                </td>
              </tr>
            ) : (
              users.map(u => (
                <tr key={u.id} className={styles.tableRow}>
                  <td>
                    <div className={styles.nameCell}>
                      <div className={styles.tableAvatar}>
                        {u.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)}
                      </div>
                      <span className={styles.nameText}>{u.name}</span>
                    </div>
                  </td>
                  <td className={styles.emailCell}>{u.email}</td>
                  <td><RoleBadge role={u.role} /></td>
                  <td><StatusBadge status={u.status || 'Active'} /></td>
                  <td className={styles.dateCell}>{fmtDate(u.created_at)}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.actionBtn}
                        title="Edit"
                        onClick={() => { setSelUser(u); setModal('edit'); }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button
                        className={`${styles.actionBtn} ${styles.actionBtnKey}`}
                        title="Reset Password"
                        onClick={() => { setSelUser(u); setModal('reset'); }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0110 0v4"/>
                        </svg>
                      </button>
                      <button
                        className={`${styles.actionBtn} ${styles.actionBtnDel}`}
                        title="Delete"
                        onClick={() => handleDelete(u)}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                          <path d="M10 11v6"/><path d="M14 11v6"/>
                          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersPage;
