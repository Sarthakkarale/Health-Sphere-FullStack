import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState } from '../../components/common/UiPrimitives';
import { Bell, CheckCheck, Check, Calendar, ShieldAlert, MessageSquare } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await api.getNotifications();
      const unique = [];
      const seen = new Set();
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item?.id != null && !seen.has(item.id)) {
            seen.add(item.id);
            unique.push(item);
          }
        }
      }
      setNotifications(unique);
    } catch (err) {
      if (!silent) setError('Failed to fetch notifications.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(false);
  }, [fetchNotifications]);

  useRealtimeRefresh(['NOTIFICATION_CREATED', 'APPOINTMENT_UPDATED', 'TOURISM_UPDATED'], () => {
    fetchNotifications(true);
  });

  const handleMarkAsRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      setError('Failed to mark all notifications as read.');
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const visible = filter === 'UNREAD' ? notifications.filter(n => !n.isRead) : notifications;

  const getTypeIcon = (type) => {
    if (type === 'APPOINTMENT') return { Icon: Calendar, bg: 'var(--primary-50)', color: 'var(--color-primary)' };
    if (type === 'EMERGENCY') return { Icon: ShieldAlert, bg: '#FEF2F2', color: 'var(--color-danger)' };
    return { Icon: MessageSquare, bg: '#EEF2FF', color: 'var(--color-secondary)' };
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '920px' }}>
      <PageHeader
        breadcrumbs={[{ label: 'Account' }, { label: 'Notifications' }]}
        title="Notifications & Clinical Alerts"
        subtitle="Real-time updates for appointment confirmations, medical records, and system advisories."
        actions={
          unreadCount > 0 && (
            <button type="button" onClick={handleMarkAllRead} className="btn btn-secondary">
              <CheckCheck size={16} />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          )
        }
      />

      <div className="hs-pill-group" style={{ marginBottom: '1.25rem' }}>
        <button type="button" onClick={() => setFilter('ALL')} className={`hs-pill${filter === 'ALL' ? ' active' : ''}`}>
          All ({notifications.length})
        </button>
        <button type="button" onClick={() => setFilter('UNREAD')} className={`hs-pill${filter === 'UNREAD' ? ' active' : ''}`}>
          Unread ({unreadCount})
        </button>
      </div>

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton-loading" style={{ height: '86px' }} />)}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'UNREAD' ? 'No unread notifications' : 'No notifications'}
          description="You are completely caught up. New appointment and clinical alerts will appear here."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {visible.map((notif) => {
            const { Icon, bg, color } = getTypeIcon(notif.type);
            return (
              <div
                key={notif.id}
                className="card"
                style={{
                  padding: '1.15rem 1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  background: notif.isRead ? 'var(--bg-surface)' : 'var(--primary-50)',
                  borderLeft: `4px solid ${notif.isRead ? 'var(--border-color)' : 'var(--color-primary)'}`
                }}
              >
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start', flex: 1, minWidth: '240px' }}>
                  <div className="kpi-icon-box" style={{ background: bg, color }}>
                    <Icon size={18} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <h3 style={{ fontSize: '0.96rem', fontWeight: notif.isRead ? 600 : 700 }}>{notif.title || 'Notification'}</h3>
                      {!notif.isRead && <span className="badge badge-primary">New</span>}
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {notif.description || notif.message}
                    </p>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                      {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : 'Recent'}
                    </div>
                  </div>
                </div>

                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Check size={14} /> Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
