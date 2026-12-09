import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getSidebarSections, normalizeRole, ROLES } from '../../config/navigation';
import {
  HeartPulse,
  LayoutDashboard,
  CalendarCheck,
  CalendarClock,
  FileHeart,
  ClipboardList,
  FilePlus2,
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
  Video,
  UserCog,
  Receipt,
  Star,
  LifeBuoy,
  X
} from 'lucide-react';

const ICON_MAP = {
  LayoutDashboard,
  CalendarCheck,
  CalendarClock,
  FileHeart,
  ClipboardList,
  FilePlus2,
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
  BarChart3,
  Video,
  UserCog,
  Receipt,
  Star,
  LifeBuoy,
  LogOut,
};

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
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

  const roleLabel = normalizeRole(user.role);
  const sections = getSidebarSections(user.role);
  const profileTarget =
    roleLabel === ROLES.DOCTOR ? '/doctor/profile' :
    roleLabel === ROLES.HOSPITAL ? '/hospital/settings' : '/profile';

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
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                Health<span style={{ color: '#38BDF8' }}>Sphere</span>
              </div>
              <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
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
          {sections.map((section, idx) => (
            <React.Fragment key={section.heading}>
              <div
                className="hs-nav-section"
                style={idx > 0 ? { marginTop: '0.5rem' } : undefined}
              >
                {section.heading}
              </div>

              {section.items.map((item) => {
                const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                const isDanger = item.tone === 'danger';

                if (item.action === 'logout') {
                  return (
                    <button
                      key={`${section.heading}-${item.label}`}
                      type="button"
                      onClick={handleLogout}
                      className="hs-nav-link"
                      title={item.title || item.label}
                      aria-label={item.label}
                      style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <Icon size={18} style={{ color: '#F87171' }} />
                      <span className="hs-nav-label" style={{ color: '#FCA5A5', fontWeight: 600 }}>
                        {item.label}
                      </span>
                    </button>
                  );
                }

                return (
                  <NavLink
                    key={`${section.heading}-${item.to}-${item.label}`}
                    to={item.to}
                    end={Boolean(item.end)}
                    className={navClass}
                    onClick={handleNavClick}
                    title={item.title || item.label}
                    aria-label={item.label}
                  >
                    <Icon size={18} style={isDanger ? { color: '#F87171' } : undefined} />
                    <span
                      className="hs-nav-label"
                      style={isDanger ? { color: '#FCA5A5', fontWeight: 600 } : undefined}
                    >
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="hs-sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: '0.6rem' }}>
            <Link
              to={profileTarget}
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
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#F8FAFC', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name || user.email}
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#38BDF8' }}>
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
