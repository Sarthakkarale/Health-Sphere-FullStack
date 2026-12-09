import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HeartPulse,
  LayoutDashboard,
  CalendarCheck,
  CalendarPlus,
  FileHeart,
  Bot,
  Plane,
  Settings,
  Bed,
  Building2,
  Clock,
  Users,
  ShieldCheck,
  Stethoscope,
  HeartHandshake,
  Scale,
  PhoneCall,
  Bell,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  BarChart3,
  X
} from 'lucide-react';

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout, isPatient, isDoctor, isHospital, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const navClass = ({ isActive }) => `hs-nav-link${isActive ? ' active' : ''}`;
  const handleNavClick = () => {
    if (mobileOpen && onCloseMobile) onCloseMobile();
  };

  const handleLogout = () => {
    if (mobileOpen && onCloseMobile) onCloseMobile();
    logout();
    navigate('/login');
  };

  const roleLabel = (user.role || '').replace('ROLE_', '');
  const initials = (user.name || user.email || 'U')
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <div
        className={`hs-mobile-backdrop${mobileOpen ? ' open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside className={`hs-sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="hs-sidebar-brand">
          <Link to="/" onClick={handleNavClick} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
            <div className="hs-brand-mark">
              <HeartPulse size={20} />
            </div>
            <div className="hs-brand-text" style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                Health<span style={{ color: 'var(--color-primary)' }}>Sphere</span>
              </div>
              <div style={{ fontSize: '0.64rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Clinical Cloud
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="btn btn-ghost btn-icon hs-desktop-collapse-btn"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{ width: '30px', height: '30px' }}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="btn btn-ghost btn-icon hs-mobile-menu-btn"
              aria-label="Close navigation menu"
              style={{ width: '32px', height: '32px' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="hs-sidebar-nav" aria-label="Main navigation">
          <div className="hs-nav-section">{roleLabel} Workspace</div>

          {isPatient && (
            <>
              <NavLink to="/patient/dashboard" className={navClass} onClick={handleNavClick} title="Patient Dashboard">
                <LayoutDashboard size={18} />
                <span className="hs-nav-label">Dashboard</span>
              </NavLink>
              <NavLink to="/appointments/book" className={navClass} onClick={handleNavClick} title="Book Appointment">
                <CalendarPlus size={18} />
                <span className="hs-nav-label">Book Appointment</span>
              </NavLink>
              <NavLink to="/appointments/history" className={navClass} onClick={handleNavClick} title="My Appointments">
                <CalendarCheck size={18} />
                <span className="hs-nav-label">Appointments</span>
              </NavLink>
              <NavLink to="/health-passport" className={navClass} onClick={handleNavClick} title="Health Passport">
                <FileHeart size={18} />
                <span className="hs-nav-label">Health Passport</span>
              </NavLink>
              <NavLink to="/ai-assistant" className={navClass} onClick={handleNavClick} title="AI Health Assistant">
                <Bot size={18} />
                <span className="hs-nav-label">AI Symptom Triage</span>
              </NavLink>
              <NavLink to="/medical-tourism" className={navClass} onClick={handleNavClick} title="Medical Tourism">
                <Plane size={18} />
                <span className="hs-nav-label">Medical Tourism</span>
              </NavLink>
              <NavLink to="/hospitals/compare" className={navClass} onClick={handleNavClick} title="Compare Hospitals">
                <Scale size={18} />
                <span className="hs-nav-label">Compare Hospitals</span>
              </NavLink>
            </>
          )}

          {isDoctor && (
            <>
              <NavLink to="/doctor/dashboard" className={navClass} onClick={handleNavClick} title="Doctor Dashboard">
                <LayoutDashboard size={18} />
                <span className="hs-nav-label">Clinical Console</span>
              </NavLink>
              <NavLink to="/doctor/schedule" className={navClass} onClick={handleNavClick} title="Availability & Schedule">
                <Clock size={18} />
                <span className="hs-nav-label">Availability & Fees</span>
              </NavLink>
              <NavLink to="/appointments/history" className={navClass} onClick={handleNavClick} title="Consultations">
                <CalendarCheck size={18} />
                <span className="hs-nav-label">Consultations</span>
              </NavLink>
              <NavLink to="/medical-tourism" className={navClass} onClick={handleNavClick} title="Tourism Inquiries">
                <HeartHandshake size={18} />
                <span className="hs-nav-label">Tourism Inquiries</span>
              </NavLink>
            </>
          )}

          {isHospital && (
            <>
              <NavLink to="/hospital/dashboard" className={navClass} onClick={handleNavClick} title="Hospital Dashboard">
                <LayoutDashboard size={18} />
                <span className="hs-nav-label">Operations Overview</span>
              </NavLink>
              <NavLink to="/hospital/beds" className={navClass} onClick={handleNavClick} title="Bed Management">
                <Bed size={18} />
                <span className="hs-nav-label">Bed Inventory</span>
              </NavLink>
              <NavLink to="/hospital/departments" className={navClass} onClick={handleNavClick} title="Departments">
                <Building2 size={18} />
                <span className="hs-nav-label">Departments</span>
              </NavLink>
              <NavLink to="/appointments/history" className={navClass} onClick={handleNavClick} title="Patient Appointments">
                <CalendarCheck size={18} />
                <span className="hs-nav-label">Appointments</span>
              </NavLink>
              <NavLink to="/medical-tourism" className={navClass} onClick={handleNavClick} title="Tourism Inquiries">
                <Plane size={18} />
                <span className="hs-nav-label">Tourism Inquiries</span>
              </NavLink>
            </>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/dashboard" className={navClass} onClick={handleNavClick} title="Admin Dashboard">
                <LayoutDashboard size={18} />
                <span className="hs-nav-label">Platform Overview</span>
              </NavLink>
              <NavLink to="/admin/users" className={navClass} onClick={handleNavClick} title="User Management">
                <Users size={18} />
                <span className="hs-nav-label">User Directory</span>
              </NavLink>
              <NavLink to="/admin/verifications" className={navClass} onClick={handleNavClick} title="Verifications">
                <ShieldCheck size={18} />
                <span className="hs-nav-label">Verifications</span>
              </NavLink>
              <NavLink to="/admin/reports" className={navClass} onClick={handleNavClick} title="Analytics">
                <BarChart3 size={18} />
                <span className="hs-nav-label">Platform Analytics</span>
              </NavLink>
            </>
          )}

          <div className="hs-nav-section" style={{ marginTop: '0.5rem' }}>Care Network</div>

          <NavLink to="/hospitals" end className={navClass} onClick={handleNavClick} title="Hospitals Directory">
            <Building2 size={18} />
            <span className="hs-nav-label">Hospitals</span>
          </NavLink>
          <NavLink to="/doctors" className={navClass} onClick={handleNavClick} title="Doctors Directory">
            <Stethoscope size={18} />
            <span className="hs-nav-label">Doctors Directory</span>
          </NavLink>
          <NavLink to="/emergency" className={navClass} onClick={handleNavClick} title="Emergency SOS">
            <PhoneCall size={18} style={{ color: 'var(--color-danger)' }} />
            <span className="hs-nav-label" style={{ color: 'var(--color-danger)', fontWeight: 600 }}>Emergency SOS</span>
          </NavLink>

          <div className="hs-nav-section" style={{ marginTop: '0.5rem' }}>Account</div>

          <NavLink to="/notifications" className={navClass} onClick={handleNavClick} title="Notifications">
            <Bell size={18} />
            <span className="hs-nav-label">Notifications</span>
          </NavLink>
          <NavLink to="/profile" className={navClass} onClick={handleNavClick} title="Profile & Wallet">
            <Settings size={18} />
            <span className="hs-nav-label">Settings & Wallet</span>
          </NavLink>
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="hs-sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: '0.6rem' }}>
            <Link
              to="/profile"
              onClick={handleNavClick}
              style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, textDecoration: 'none' }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.78rem',
                fontWeight: 700,
                flexShrink: 0
              }}>
                {initials}
              </div>
              <div className="hs-profile-meta" style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name || user.email}
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  {roleLabel}
                </div>
              </div>
            </Link>

            {!collapsed && (
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-ghost btn-icon"
                title="Sign out"
                aria-label="Sign out"
                style={{ width: '32px', height: '32px', flexShrink: 0 }}
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
