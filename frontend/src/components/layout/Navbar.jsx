import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';
import {
  HeartPulse,
  PhoneCall,
  LogOut,
  User,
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
  { match: '/patient/dashboard', title: 'Patient Health Dashboard', parent: 'Workspace' },
  { match: '/dashboard', title: 'Patient Health Dashboard', parent: 'Workspace' },
  { match: '/doctor/dashboard', title: 'Doctor Clinical Console', parent: 'Workspace' },
  { match: '/doctor/schedule', title: 'Availability & Schedule', parent: 'Doctor' },
  { match: '/hospital/dashboard', title: 'Hospital Operations', parent: 'Workspace' },
  { match: '/hospital/beds', title: 'Bed Inventory Management', parent: 'Hospital' },
  { match: '/hospital/departments', title: 'Department Directory', parent: 'Hospital' },
  { match: '/admin/dashboard', title: 'Platform Governance', parent: 'Admin' },
  { match: '/admin/users', title: 'User Directory', parent: 'Admin' },
  { match: '/admin/verifications', title: 'Verifications & Approvals', parent: 'Admin' },
  { match: '/admin/reports', title: 'Platform Analytics', parent: 'Admin' },
  { match: '/hospitals/compare', title: 'Hospital Comparison', parent: 'Hospitals' },
  { match: '/hospitals/', title: 'Hospital Details', parent: 'Hospitals' },
  { match: '/hospitals', title: 'Certified Hospitals', parent: 'Directory' },
  { match: '/doctors/', title: 'Doctor Profile', parent: 'Doctors' },
  { match: '/doctors', title: 'Specialist Doctors', parent: 'Directory' },
  { match: '/appointments/book', title: 'Book Appointment', parent: 'Appointments' },
  { match: '/appointments/history', title: 'Appointment History', parent: 'Appointments' },
  { match: '/health-passport', title: 'Digital Health Passport', parent: 'Clinical' },
  { match: '/ai-assistant', title: 'AI Symptom Triage', parent: 'Clinical' },
  { match: '/medical-tourism', title: 'Medical Tourism Concierge', parent: 'Global Care' },
  { match: '/emergency', title: 'Emergency SOS & Trauma', parent: 'Urgent Care' },
  { match: '/notifications', title: 'Notifications Center', parent: 'Account' },
  { match: '/profile', title: 'Settings & Medical Wallet', parent: 'Account' },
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

  const handleSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (location.pathname.startsWith('/doctors')) {
      navigate(`/doctors?query=${encodeURIComponent(q)}`);
    } else {
      navigate(`/hospitals?query=${encodeURIComponent(q)}`);
    }
    setQuickSearch('');
  };

  const roleLabel = (user?.role || '').replace('ROLE_', '');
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
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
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
                {meta.title}
              </span>
            </div>
          </div>
        ) : (
          <nav className="hs-public-nav" aria-label="Primary navigation">
            <NavLink to="/hospitals" end>Hospitals</NavLink>
            <NavLink to="/doctors">Doctors</NavLink>
            <NavLink to="/ai-assistant">AI Triage</NavLink>
            <NavLink to="/medical-tourism">Medical Tourism</NavLink>
          </nav>
        )}
      </div>

      {/* Right: Quick Search, Emergency SOS, Wallet, Notifications, Profile Dropdown */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        {user && (
          <form onSubmit={handleSearch} className="hs-public-nav" style={{ position: 'relative' }}>
            <div className="input-icon-wrap" style={{ width: '220px' }}>
              <Search size={15} className="input-icon" />
              <input
                type="text"
                className="form-input"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search hospitals or doctors..."
                style={{ paddingTop: '0.42rem', paddingBottom: '0.42rem', fontSize: '0.8rem', borderRadius: 'var(--radius-full)' }}
              />
            </div>
          </form>
        )}

        <Link
          to="/emergency"
          className="btn btn-danger btn-sm pulse-emergency"
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          <PhoneCall size={14} />
          <span>Emergency SOS</span>
        </Link>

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
                <span className="hs-public-nav" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name || user.email}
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
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="hs-nav-link"
                    >
                      <Settings size={16} />
                      <span>Profile & Settings</span>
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
