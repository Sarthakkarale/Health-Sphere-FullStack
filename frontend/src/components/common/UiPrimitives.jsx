import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';

/**
 * Consistent Page Header with optional breadcrumb trail, title, subtitle, and right-aligned actions.
 */
export function PageHeader({ breadcrumbs = [], title, subtitle, actions }) {
  return (
    <div className="hs-page-header">
      <div>
        {breadcrumbs.length > 0 && (
          <nav className="hs-breadcrumbs" aria-label="Breadcrumb" style={{ marginBottom: '0.4rem' }}>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <ChevronRight size={13} style={{ color: 'var(--text-muted)' }} />}
                {crumb.to ? (
                  <Link to={crumb.to}>{crumb.label}</Link>
                ) : (
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="hs-page-title">{title}</h1>
        {subtitle && <p className="hs-page-subtitle">{subtitle}</p>}
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * Standardized KPI Metric Card
 */
export function StatCard({ label, value, helper, icon: Icon, tone = 'primary', badge, footer }) {
  const tones = {
    primary: { bg: 'var(--primary-50)', color: 'var(--color-primary)' },
    indigo: { bg: '#EEF2FF', color: 'var(--color-secondary)' },
    cyan: { bg: '#ECFEFF', color: 'var(--color-accent)' },
    success: { bg: '#ECFDF5', color: 'var(--color-success)' },
    warning: { bg: '#FFFBEB', color: 'var(--color-warning)' },
    danger: { bg: '#FEF2F2', color: 'var(--color-danger)' },
  };
  const t = tones[tone] || tones.primary;

  return (
    <div className="kpi-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</div>
          <div className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.35rem', lineHeight: 1.15 }}>
            {value}
          </div>
        </div>
        {Icon && (
          <div className="kpi-icon-box" style={{ background: t.bg, color: t.color }}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {(helper || badge) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          {helper && <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{helper}</span>}
          {badge}
        </div>
      )}
      {footer}
    </div>
  );
}

/**
 * Reusable Empty State
 */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div className="empty-state-icon">
          <Icon size={26} />
        </div>
      )}
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
        {title}
      </h3>
      {description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '420px', margin: '0 auto 1.25rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

/**
 * Accessible Reusable Modal Dialog
 */
export function Modal({ open, onClose, title, subtitle, children, footer, maxWidth = '520px' }) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="hs-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="hs-modal" style={{ maxWidth }} onClick={(e) => e.stopPropagation()}>
        <div className="hs-modal-header">
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
            {subtitle && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="hs-modal-body">{children}</div>
        {footer && <div className="hs-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/**
 * Lightweight SVG Bar Chart with interactive tooltip (takes real data array: [{ label, value, color }])
 */
export function MiniBarChart({ data = [], height = 180, emptyText = 'No activity data available yet' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        {emptyText}
      </div>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: `${height}px`, paddingTop: '1.75rem', paddingBottom: '0.5rem' }}>
        {data.map((item, idx) => {
          const val = Number(item.value) || 0;
          const pct = Math.max(6, Math.round((val / maxVal) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                flex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                position: 'relative',
                cursor: 'default'
              }}
            >
              {isHovered && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  background: 'var(--slate-900)',
                  color: '#FFFFFF',
                  padding: '0.25rem 0.55rem',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'var(--shadow-md)',
                  zIndex: 5
                }}>
                  {item.label}: {val}
                </div>
              )}
              <div className="tabular-nums" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                {val}
              </div>
              <div style={{
                width: '100%',
                maxWidth: '44px',
                height: `${pct}%`,
                borderRadius: '8px 8px 4px 4px',
                background: item.color || 'linear-gradient(180deg, #2563EB 0%, #6366F1 100%)',
                opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                transition: 'height 300ms ease, opacity 150ms ease, transform 150ms ease',
                transform: isHovered ? 'scaleY(1.03)' : 'scaleY(1)',
                transformOrigin: 'bottom'
              }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
        {data.map((item, idx) => (
          <div key={idx} style={{ flex: 1, textAlign: 'center', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight SVG Donut Chart with Legend (takes [{ label, value, color }])
 */
export function DonutChart({ segments = [], centerLabel = 'Total', size = 140 }) {
  const total = segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-muted)"
            strokeWidth={strokeWidth}
          />
          {total > 0 && segments.map((seg, idx) => {
            const val = Number(seg.value) || 0;
            if (val <= 0) return null;
            const dash = (val / total) * circumference;
            const dashArray = `${dash} ${circumference - dash}`;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += dash;
            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center'
        }}>
          <span className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
            {total}
          </span>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '2px' }}>
            {centerLabel}
          </span>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        {segments.map((seg, idx) => {
          const val = Number(seg.value) || 0;
          const pct = total > 0 ? Math.round((val / total) * 100) : 0;
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: seg.color, flexShrink: 0 }} />
                <span>{seg.label}</span>
              </div>
              <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {val} <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Lightweight SVG Area/Line Trend Chart (takes [{ label, value }])
 */
export function TrendLineChart({ data = [], height = 150, color = '#2563EB', emptyText = 'No trend data available yet' }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        {emptyText}
      </div>
    );
  }

  const width = 420;
  const padX = 20;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  const points = data.map((d, idx) => {
    const x = data.length === 1 ? padX + plotW / 2 : padX + (idx / (data.length - 1)) * plotW;
    const y = padY + plotH - ((Number(d.value) || 0) / maxVal) * plotH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`;

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: `${height}px`, display: 'block' }}>
        <defs>
          <linearGradient id="hsTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <line x1={padX} y1={padY + plotH} x2={width - padX} y2={padY + plotH} stroke="var(--border-color)" strokeWidth="1" />
        <path d={areaPath} fill="url(#hsTrendFill)" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke={color} strokeWidth="2.2" />
            <title>{`${p.label}: ${p.value}`}</title>
          </g>
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0.5rem 0', fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
        {data.map((d, idx) => (
          <span key={idx} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton Page Loader
 */
export function PageSkeleton({ cards = 4, blocks = 2 }) {
  return (
    <div className="page-wrapper">
      <div className="skeleton-loading" style={{ height: '148px', marginBottom: '1.5rem', borderRadius: 'var(--radius-xl)' }} />
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="skeleton-loading" style={{ height: '106px' }} />
        ))}
      </div>
      <div className="grid-cols-2">
        {Array.from({ length: blocks }).map((_, i) => (
          <div key={i} className="skeleton-loading" style={{ height: '240px' }} />
        ))}
      </div>
    </div>
  );
}

