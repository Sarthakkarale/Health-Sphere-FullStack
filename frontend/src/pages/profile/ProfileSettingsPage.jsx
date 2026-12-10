import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/UiPrimitives';
import {
  User,
  Wallet,
  Lock,
  Bell,
  LogOut,
  Plus,
  ShieldCheck
} from 'lucide-react';

export default function ProfileSettingsPage() {
  const { user, refreshUser, logout, isPatient, isHospital, isAdmin } = useAuth();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [walletBalance, setWalletBalance] = useState(
    user?.accountBalance !== undefined ? Number(user.accountBalance) : 0
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityErr, setSecurityErr] = useState('');

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsEmergency, setSmsEmergency] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    if (user?.name) setFullName(user.name);
    if (user?.phone) setPhoneNumber(user.phone);
    if (user?.address !== undefined) setAddress(user.address || '');
    if (user?.accountBalance !== undefined) setWalletBalance(Number(user.accountBalance));
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileErr('');
    setProfileMsg('');
    try {
      await api.updateCurrentUser({ name: fullName, phone: phoneNumber, address });
      await refreshUser();
      setProfileMsg('Profile saved to database successfully.');
      setTimeout(() => setProfileMsg(''), 3500);
    } catch (err) {
      setProfileErr(err.message || 'Failed to save profile changes.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTopup = (amount) => {
    setWalletBalance(prev => prev + amount);
    setProfileMsg(`Added $${amount.toFixed(2)} credit preview to wallet display.`);
    setTimeout(() => setProfileMsg(''), 3500);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setSecurityErr('');
    setSecurityMsg('');
    if (newPassword !== confirmPassword) {
      setSecurityErr('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setSecurityErr('Password must be at least 6 characters.');
      return;
    }
    setSecurityMsg('Password validation passed. Contact your administrator or re-authenticate if credentials were rotated.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const initials = (user?.name || user?.email || 'HS')
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const pageLabel = isPatient
    ? 'Settings & Wallet'
    : isHospital
    ? 'Hospital Profile & Settings'
    : isAdmin
    ? 'Platform Settings'
    : 'Account Settings';

  const pageTitle = isPatient
    ? 'Account Settings & Medical Wallet'
    : pageLabel;

  const pageSubtitle = isPatient
    ? 'Manage your personal identity, notification preferences, security, and consultation wallet balance.'
    : 'Manage your account identity, notification preferences, and security settings.';

  return (
    <div className="page-wrapper" style={{ maxWidth: '1040px' }}>
      <PageHeader
        breadcrumbs={[{ label: 'Account' }, { label: pageLabel }]}
        title={pageTitle}
        subtitle={pageSubtitle}
      />

      {profileMsg && <div className="hs-alert hs-alert-success">{profileMsg}</div>}
      {profileErr && <div className="hs-alert hs-alert-error">{profileErr}</div>}

      <div className="split-grid">
        {/* Left: Profile & Security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.35rem', paddingBottom: '1.15rem', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: 800
              }}>
                {initials}
              </div>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{user?.name || 'Health-Sphere User'}</h2>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-primary">{user?.role || 'PATIENT'}</span>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{user?.email}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Registered Email Address</label>
                <input type="email" className="form-input" value={user?.email || ''} disabled />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 ..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, State"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <User size={15} />
                <span>{savingProfile ? 'Saving...' : 'Save Preferences'}</span>
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Lock size={17} color="var(--color-primary)" />
              <span>Security & Password</span>
            </h3>

            {securityErr && <div className="hs-alert hs-alert-error">{securityErr}</div>}
            {securityMsg && <div className="hs-alert hs-alert-info">{securityMsg}</div>}

            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="grid-cols-2" style={{ gap: '0.9rem' }}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-secondary">
                <ShieldCheck size={15} />
                <span>Update Password</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Medical Wallet (Patient Only) & Notification Toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {isPatient && (
            <div className="card" style={{ borderColor: 'var(--primary-200)', background: 'linear-gradient(155deg, #EFF6FF 0%, #FFFFFF 65%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-primary)' }}>
                <Wallet size={15} />
                <span>Health-Sphere Medical Wallet</span>
              </div>
              <div className="tabular-nums" style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.45rem 0 0.35rem' }}>
                ${walletBalance.toFixed(2)}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.15rem' }}>
                Used for cashless appointment bookings and automatic cancellation refunds.
              </p>

              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                Quick Credit Preview
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[50, 100, 250].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleTopup(amt)}
                    className="btn btn-secondary btn-sm tabular-nums"
                    style={{ flex: 1 }}
                  >
                    <Plus size={13} /> ${amt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bell size={17} color="var(--color-primary)" />
              <span>Notification Preferences</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {[
                { title: 'Email Consultation Summaries', desc: 'Receive clinical notes and receipts via email', checked: emailAlerts, setter: setEmailAlerts },
                { title: 'Emergency SMS Alerts', desc: 'Critical care dispatch notifications', checked: smsEmergency, setter: setSmsEmergency },
                { title: 'Two-Factor Authentication', desc: 'Enhanced account sign-in verification', checked: twoFactor, setter: setTwoFactor }
              ].map((pref, idx) => (
                <label key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{pref.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{pref.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={pref.checked}
                    onChange={(e) => pref.setter(e.target.checked)}
                    style={{ accentColor: 'var(--color-primary)', width: '17px', height: '17px' }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <button
              type="button"
              onClick={logout}
              className="btn btn-danger"
              style={{ width: '100%' }}
            >
              <LogOut size={16} />
              <span>Sign Out of Health-Sphere</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
