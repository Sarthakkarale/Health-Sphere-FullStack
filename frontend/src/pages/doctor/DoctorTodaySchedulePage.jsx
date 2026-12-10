import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  CalendarClock,
  Clock,
  Video,
  CheckCircle2,
  XCircle,
  FilePlus2,
  RefreshCw,
  User
} from 'lucide-react';

export default function DoctorTodaySchedulePage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSchedule = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await api.getDoctorTodaySchedule();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!silent) setError(err.message || "Unable to load today's schedule.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule(false);
  }, [loadSchedule]);

  useRealtimeRefresh('APPOINTMENT_UPDATED', () => {
    loadSchedule(true);
  });

  const handleStatusUpdate = async (id, status) => {
    setUpdatingId(id);
    setError('');
    setNotice('');
    try {
      const updated = await api.updateDoctorAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setNotice(`Consultation #${id} marked as ${status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update consultation status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace', to: '/doctor/dashboard' }, { label: "Today's Schedule" }]}
        title="Today's Clinical Schedule"
        subtitle={`Consultations scheduled for ${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}.`}
        actions={
          <>
            <button type="button" onClick={loadSchedule} className="btn btn-secondary">
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            <Link to="/doctor/schedule" className="btn btn-primary">
              <Clock size={15} />
              <span>Availability Rules</span>
            </Link>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No appointments scheduled for today"
          description="Your calendar is currently open today. Review upcoming consultations or adjust weekly availability."
          action={
            <Link to="/doctor/appointments" className="btn btn-primary">
              View All Appointments
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {appointments.map((appt) => (
            <div key={appt.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '240px' }}>
                <div style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--primary-50)',
                  color: 'var(--color-primary)',
                  textAlign: 'center',
                  minWidth: '88px'
                }}>
                  <div className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.02rem' }}>{appt.appointmentTime}</div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    {appt.consultationType === 'VIDEO' ? 'Video' : 'In-Clinic'}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <User size={15} color="var(--color-primary)" />
                      {appt.patientName || 'Patient'}
                    </strong>
                    <span className={`badge ${appt.status === 'COMPLETED' ? 'badge-success' : appt.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'}`}>
                      {appt.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {appt.patientEmail || ''} {appt.patientPhone ? `• ${appt.patientPhone}` : ''}
                  </div>
                  {appt.reason && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', marginTop: '0.3rem' }}>
                      Reason: {appt.reason}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link to={`/doctor/clinical-records?patientId=${appt.patientId}&appointmentId=${appt.id}`} className="btn btn-secondary btn-sm">
                  <FilePlus2 size={14} /> Add Report / Rx
                </Link>
                {appt.consultationType === 'VIDEO' && appt.status !== 'CANCELLED' && (
                  <Link to="/doctor/sessions" className="btn btn-secondary btn-sm">
                    <Video size={14} /> Session
                  </Link>
                )}
                {(appt.status === 'CONFIRMED' || appt.status === 'PENDING') && (
                  <>
                    <button
                      type="button"
                      disabled={updatingId === appt.id}
                      onClick={() => handleStatusUpdate(appt.id, 'COMPLETED')}
                      className="btn btn-emerald btn-sm"
                    >
                      <CheckCircle2 size={14} /> Complete
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === appt.id}
                      onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')}
                      className="btn btn-danger btn-sm"
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
