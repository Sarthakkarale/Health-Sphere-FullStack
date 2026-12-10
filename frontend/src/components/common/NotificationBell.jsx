import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Check, Inbox } from 'lucide-react';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { useNavigate } from 'react-router-dom';

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    try {
      const [count, list] = await Promise.all([
        api.getUnreadCount().catch(() => 0),
        api.getNotifications().catch(() => [])
      ]);
      setUnreadCount(typeof count === 'number' ? count : 0);
      const unique = [];
      const seenIds = new Set();
      if (Array.isArray(list)) {
        for (const item of list) {
          if (item?.id != null && !seenIds.has(item.id)) {
            seenIds.add(item.id);
            unique.push(item);
          }
        }
      }
      setNotifications(unique.slice(0, 5));
    } catch (e) {
      console.warn('Failed to load notifications', e);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  useRealtimeRefresh(['NOTIFICATION_CREATED', 'APPOINTMENT_UPDATED', 'TOURISM_UPDATED', 'VERIFICATION_UPDATED'], loadNotifications);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary btn-icon"
        style={{ position: 'relative', borderRadius: 'var(--radius-md)' }}
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            background: 'var(--color-danger)',
            color: '#FFFFFF',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.68rem',
            fontWeight: 700,
            minWidth: '18px',
            height: '18px',
            padding: '0 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid var(--bg-surface)'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="hs-dropdown" style={{ width: '340px' }}>
          <div style={{
            padding: '0.85rem 1rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '0.875rem', margin: 0 }}>Notifications</h4>
              {unreadCount > 0 && (
                <span className="badge badge-primary">{unreadCount} new</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => { setIsOpen(false); navigate('/notifications'); }}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
            >
              View all
            </button>
          </div>

          <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Inbox size={26} style={{ margin: '0 auto 0.5rem', opacity: 0.6 }} />
                <div>You're all caught up</div>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => { setIsOpen(false); navigate('/notifications'); }}
                  style={{
                    padding: '0.8rem 1rem',
                    borderBottom: '1px solid var(--border-color)',
                    background: n.isRead ? 'transparent' : 'var(--primary-50)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.65rem',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: n.isRead ? 500 : 600, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                      {n.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.4 }}>
                      {n.description || n.message}
                    </div>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={(e) => handleMarkRead(n.id, e)}
                      title="Mark as read"
                      className="btn btn-ghost btn-icon"
                      style={{ width: '26px', height: '26px', flexShrink: 0 }}
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
