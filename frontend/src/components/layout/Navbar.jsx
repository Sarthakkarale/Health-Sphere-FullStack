import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';
import { getEmergencyNavAction, getGlobalSearchConfig, normalizeRole, ROLES } from '../../config/navigation';
import {
  HeartPulse,
  PhoneCall,
  LogOut,
  Wallet,
  Menu,
  Search,
  ChevronDown,
  ChevronRight,
  Settings,
  Bell,
  LayoutDashboard
} from 'lucide-react';

const ROUTE_META = [
  { match: '/patient/dashboard', title: 'Patient Health Dashboard', parent: 'Dashboard' },
  { match: '/dashboard', title: 'Patient Health Dashboard', parent: 'Dashboard' },
  { match: '/doctor/dashboard', title: 'Doctor Clinical Console', parent: 'Doctor Workspace' },
  { match: '/doctor/today-schedule', title: "Today's Schedule", parent: 'Doctor Workspace' },
  { match: '/doctor/appointments', title: 'Consultations & Appointments', parent: 'Doctor Workspace' },
  { match: '/doctor/sessions', title: 'Clinical Sessions', parent: 'Doctor Workspace' },
  { match: '/doctor/patients', title: 'Authorized Patient Details', parent: 'Doctor Workspace' },
  { match: '/doctor/clinical-records', title: 'Medical Reports & Prescription', parent: 'Clinical Management' },
  { match: '/doctor/schedule', title: 'Availability & Schedule', parent: 'Clinical Management' },
  { match: '/doctor/profile', title: 'Doctor Profile', parent: 'Professional Account' },
  { match: '/doctor/payments', title: 'Consultation Payment History', parent: 'Professional Account' },
  { match: '/hospital/dashboard', title: 'Hospital Operations', parent: 'Hospital Workspace' },
  { match: '/hospital/doctors', title: 'Hospital Doctors', parent: 'Hospital Workspace' },
  { match: '/hospital/departments', title: 'Departments', parent: 'Hospital Workspace' },
  { match: '/hospital/beds', title: 'Bed Inventory', parent: 'Hospital Workspace' },
  { match: '/hospital/appointments', title: 'Hospital Appointments', parent: 'Hospital Workspace' },
  { match: '/hospital/payments', title: 'Hospital Payment History', parent: 'Hospital Management' },
  { match: '/hospital/reviews', title: 'Patient Reviews', parent: 'Hospital Management' },
  { match: '/hospital/settings', title: 'Hospital Settings', parent: 'Hospital Management' },
  { match: '/hospital/help', title: 'Help Center', parent: 'Support' },
  { match: '/admin/dashboard', title: 'Platform Overview', parent: 'Platform Governance' },
  { match: '/admin/users', title: 'User Directory', parent: 'Platform Governance' },
  { match: '/admin/verifications', title: 'Verifications & Approvals', parent: 'Platform Governance' },
  { match: '/admin/reports', title: 'Platform Analytics', parent: 'Platform Governance' },
  { match: '/hospitals/compare', title: 'Compare Hospitals', parent: 'Healthcare Services' },
  { match: '/hospitals/', title: 'Hospital Details', parent: 'Healthcare Services' },
  { match: '/hospitals', title: 'Search Hospitals', parent: 'Healthcare Services' },
  { match: '/doctors/', title: 'Doctor Profile', parent: 'Directory' },
  { match: '/doctors', title: 'Doctors Directory', parent: 'Directory' },
  { match: '/appointments/book', title: 'Book Appointment', parent: 'Appointments' },
  { match: '/appointments/history', title: 'Appointments', parent: 'Healthcare Services' },
  { match: '/health-passport', title: 'Health Passport', parent: 'Healthcare Services' },
  { match: '/medical-records', title: 'Medical Records', parent: 'Healthcare Services' },
  { match: '/ai-assistant', title: 'AI Health Assistant', parent: 'Healthcare Services' },
  { match: '/medical-tourism', title: 'Medical Tourism', parent: 'Global Care' },
  { match: '/emergency', title: 'Emergency Assistance', parent: 'Urgent Care' },
  { match: '/notifications', title: 'Notifications Center', parent: 'Account' },
  { match: '/profile', title: 'Profile & Settings', parent: 'Account' },
  { match: '/login', title: 'Sign In', parent: 'Account' },
  { match: '/register', title: 'Create Account', parent: 'Account' },
];

export default function Navbar({ onOpenMobileMenu }) {
  const { user, logout, isPatient } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [quickSearch, setQuickSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const meta = ROUTE_META.find((r) => location.pathname.startsWith(r.match)) || {
    title: 'Health-Sphere',
    parent: 'Platform'
  };

  const emergencyAction = user ? getEmergencyNavAction(user.role) : null;
  const searchConfig = user ? getGlobalSearchConfig(user.role, location.pathname) : null;

  const roleLabel = normalizeRole(user?.role);

  const profileMenuPath =
    roleLabel === ROLES.DOCTOR ? '/doctor/profile' :
    roleLabel === ROLES.HOSPITAL ? '/hospital/settings' : '/profile';

  const profileMenuLabel =
    isPatient ? 'Profile & Settings' :
    roleLabel === ROLES.DOCTOR ? 'Doctor Profile' :
    roleLabel === ROLES.HOSPITAL ? 'Hospital Settings' : 'Platform Settings';

  const resolvedTitle =
    location.pathname.startsWith('/profile') ? profileMenuLabel : meta.title;

  const handleSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q || !searchConfig) return;
    navigate(searchConfig.resolveTarget(q));
    setQuickSearch('');
  };

  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="top-header">
      {/* Left: Mobile Drawer Trigger / Public Brand + Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
        {user ? (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="btn btn-secondary btn-icon hs-mobile-menu-btn"
            aria-label="Open navigation drawer"
          >
            <Menu size={18} />
          </button>
        ) : (
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <div className="hs-brand-mark">
              <HeartPulse size={20} />
            </div>
            <div>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                Health<span style={{ color: 'var(--color-primary)' }}>Sphere</span>
              </span>
            </div>
          </Link>
        )}

        {user ? (
          <div style={{ minWidth: 0 }}>
            <div className="hs-breadcrumbs">
              <span>{meta.parent}</span>
              <ChevronRight size={12} />
              <span style={{ color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {resolvedTitle}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Right: Quick Search, Emergency SOS, Wallet, Notifications, Profile Dropdown */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        {user && searchConfig && (
          <form onSubmit={handleSearch} className="hs-public-nav" style={{ position: 'relative' }}>
            <div className="input-icon-wrap" style={{ width: '220px' }}>
              <Search size={15} className="input-icon" />
              <input
                type="text"
                className="form-input"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder={searchConfig.placeholder}
                style={{ paddingTop: '0.42rem', paddingBottom: '0.42rem', fontSize: '0.8rem', borderRadius: 'var(--radius-full)' }}
              />
            </div>
          </form>
        )}

        {emergencyAction && (
          <Link
            to={emergencyAction.to}
            className="btn btn-danger btn-sm pulse-emergency"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            <PhoneCall size={14} />
            <span>{emergencyAction.label}</span>
          </Link>
        )}

        {user ? (
          <>
            {isPatient && user.accountBalance !== undefined && (
              <Link
                to="/profile"
                className="tabular-nums"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'var(--primary-50)',
                  color: 'var(--primary-700)',
                  border: '1px solid var(--primary-100)',
                  padding: '0.38rem 0.72rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
                title="Medical Wallet Balance"
              >
                <Wallet size={14} />
                <span>${Number(user.accountBalance).toFixed(2)}</span>
              </Link>
            )}

            <NotificationBell />

            {/* User Profile Dropdown */}
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.28rem 0.55rem 0.28rem 0.3rem',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer'
                }}
                aria-expanded={menuOpen}
                aria-label="User menu"
              >
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700
                }}>
                  {initials}
                </div>
                <span className="hs-public-nav" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name || user.email}
                </span>
                <span className="badge badge-primary hs-public-nav" style={{ fontSize: '0.66rem', padding: '0.15rem 0.45rem' }}>
                  {roleLabel}
                </span>
                <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              {menuOpen && (
                <div className="hs-dropdown" style={{ width: '230px' }}>
                  <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.name || 'Health-Sphere User'}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.email}
                    </div>
                    <span className="badge badge-primary" style={{ marginTop: '0.4rem' }}>{roleLabel}</span>
                  </div>

                  <div style={{ padding: '0.4rem' }}>
                    <Link
                      to="/"
                      onClick={() => setMenuOpen(false)}
                      className="hs-nav-link"
                    >
                      <LayoutDashboard size={16} />
                      <span>Workspace Home</span>
                    </Link>
                    <Link
                      to="/notifications"
                      onClick={() => setMenuOpen(false)}
                      className="hs-nav-link"
                    >
                      <Bell size={16} />
                      <span>Notifications</span>
                    </Link>
                    <Link
                      to={profileMenuPath}
                      onClick={() => setMenuOpen(false)}
                      className="hs-nav-link"
                    >
                      <Settings size={16} />
                      <span>{profileMenuLabel}</span>
                    </Link>
                    <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.35rem 0' }} />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="hs-nav-link"
                      style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-danger)' }}
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary btn-sm">
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
