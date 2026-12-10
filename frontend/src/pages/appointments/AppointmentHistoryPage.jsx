import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, Modal } from '../../components/common/UiPrimitives';
import {
  Calendar,
  CalendarPlus,
  Video,
  Building2,
  Search,
  Star,
  XCircle,
  ShieldCheck
} from 'lucide-react';

export default function AppointmentHistoryPage() {
  const { isDoctor, isHospital } = useAuth();
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmCancelAppt, setConfirmCancelAppt] = useState(null);
  const [videoAppt, setVideoAppt] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  const fetchAppointments = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = isDoctor
        ? await api.getDoctorAppointments()
        : isHospital
        ? await api.getHospitalAppointments()
        : await api.getMyAppointments();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!silent) setError('Unable to load appointment history.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isDoctor, isHospital]);

  useEffect(() => {
    fetchAppointments(false);
  }, [fetchAppointments]);

  useRealtimeRefresh('APPOINTMENT_UPDATED', () => {
    fetchAppointments(true);
  });

  const handleConfirmCancel = async () => {
    if (!confirmCancelAppt) return;
    setCancellingId(confirmCancelAppt.id);
    try {
      await api.cancelAppointment(confirmCancelAppt.id);
      setConfirmCancelAppt(null);
      setNotice('Appointment cancelled and consultation fee refunded to wallet.');
      await fetchAppointments();
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment.');
      setConfirmCancelAppt(null);
    } finally {
      setCancellingId(null);
    }
  };

  const filteredAppointments = appointments.filter((app) => {
    const matchesTab =
      filter === 'ALL' ? true :
      filter === 'UPCOMING' ? (app.status === 'SCHEDULED' || app.status === 'CONFIRMED') :
      filter === 'COMPLETED' ? app.status === 'COMPLETED' :
      filter === 'CANCELLED' ? app.status === 'CANCELLED' : true;

    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = !q ||
      (app.doctorName || '').toLowerCase().includes(q) ||
      (app.patientName || '').toLowerCase().includes(q) ||
      (app.hospitalName || '').toLowerCase().includes(q) ||
      (app.specialty || app.specialization || '').toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Appointments' }, { label: 'History' }]}
        title="Appointment History"
        subtitle="Track scheduled consultations, launch video telehealth rooms, and review past clinical visits."
        actions={
          !isDoctor && !isHospital && (
            <Link to="/appointments/book" className="btn btn-primary">
              <CalendarPlus size={16} />
              <span>Book Consultation</span>
            </Link>
          )
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      {/* Tabs + Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div className="hs-tabs" style={{ marginBottom: 0 }}>
          {[
            { key: 'ALL', label: `All (${appointments.length})` },
            { key: 'UPCOMING', label: 'Upcoming' },
            { key: 'COMPLETED', label: 'Completed' },
            { key: 'CANCELLED', label: 'Cancelled' }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`hs-tab${filter === tab.key ? ' active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="input-icon-wrap" style={{ minWidth: '240px' }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Filter by doctor, patient, specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingTop: '0.45rem', paddingBottom: '0.45rem', fontSize: '0.84rem' }}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-loading" style={{ height: '110px' }} />
          ))}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description={filter === 'ALL' ? "You haven't scheduled any clinical consultations yet." : `No ${filter.toLowerCase()} appointments match your filter.`}
          action={!isDoctor && !isHospital ? <Link to="/appointments/book" className="btn btn-primary">Schedule Appointment</Link> : null}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredAppointments.map((app) => {
            const isUpcoming = app.status === 'SCHEDULED' || app.status === 'CONFIRMED';
            const isCancelled = app.status === 'CANCELLED';
            const isCompleted = app.status === 'COMPLETED';
            const badgeClass = isCompleted ? 'badge-success' : isCancelled ? 'badge-danger' : 'badge-primary';
            const parsedDate = app.appointmentDate ? new Date(`${app.appointmentDate}T00:00:00`) : null;

            return (
              <div
                key={app.id}
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  borderLeft: `4px solid ${isCompleted ? 'var(--color-success)' : isCancelled ? 'var(--color-danger)' : 'var(--color-primary)'}`
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', flex: 1, minWidth: '250px' }}>
                  {/* Date Badge */}
                  <div style={{
                    padding: '0.7rem 0.9rem',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center',
                    minWidth: '88px'
                  }}>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>
                      {parsedDate ? parsedDate.toLocaleString('default', { month: 'short' }) : 'DATE'}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.15 }}>
                      {parsedDate ? parsedDate.getDate() : '--'}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: '0.72rem', color: 'var(--color-primary)', fontWeight: 600, marginTop: '2px' }}>
                      {app.appointmentTime || '09:00 AM'}
                    </div>
                  </div>

                  {/* Main Details */}
                  <div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span className={`badge ${badgeClass}`}>{app.status}</span>
                      <span className="badge badge-neutral">
                        {app.consultationType === 'VIDEO' ? <><Video size={11} /> Telehealth</> : <><Building2 size={11} /> In-Clinic</>}
                      </span>
                      <span className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>#{app.id}</span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                      {isDoctor ? (app.patientName || 'Patient') : (app.doctorName || app.hospitalName || 'Clinical Consultation')}
                    </h3>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      {app.hospitalName || 'Health-Sphere Network'} • {app.specialty || app.specialization || 'Consultant'}
                    </div>

                    {app.reason && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <strong>Reason:</strong> {app.reason}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions & Fee */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.6rem' }}>
                  <div className="tabular-nums" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    ${app.fee ?? 0}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {isUpcoming && app.consultationType === 'VIDEO' && (
                      <button
                        type="button"
                        onClick={() => setVideoAppt(app)}
                        className="btn btn-primary btn-sm"
                      >
                        <Video size={14} /> Join Room
                      </button>
                    )}

                    {isUpcoming && !isDoctor && !isHospital && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelAppt(app)}
                        disabled={cancellingId === app.id}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--color-danger)', borderColor: '#FECACA' }}
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    )}

                    {isCompleted && app.doctorId && (
                      <Link to={`/doctors/${app.doctorId}`} className="btn btn-secondary btn-sm">
                        <Star size={14} /> Leave Review
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(confirmCancelAppt)}
        onClose={() => setConfirmCancelAppt(null)}
        title="Cancel Appointment"
        subtitle="Are you sure you want to cancel this scheduled consultation?"
      >
        {confirmCancelAppt && (
          <div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Cancelling consultation <strong>#{confirmCancelAppt.id}</strong> with{' '}
              <strong>{confirmCancelAppt.doctorName || confirmCancelAppt.hospitalName}</strong> on{' '}
              <strong>{confirmCancelAppt.appointmentDate} at {confirmCancelAppt.appointmentTime}</strong> will release the slot and refund the consultation fee to your wallet.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmCancelAppt(null)}>
                Keep Appointment
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={cancellingId === confirmCancelAppt.id}
                onClick={handleConfirmCancel}
              >
                {cancellingId === confirmCancelAppt.id ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Video Consultation Room Modal */}
      <Modal
        open={Boolean(videoAppt)}
        onClose={() => setVideoAppt(null)}
        title="Encrypted Telehealth Room"
        subtitle={videoAppt ? `Appointment #${videoAppt.id} • ${videoAppt.appointmentDate} at ${videoAppt.appointmentTime}` : ''}
      >
        {videoAppt && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ padding: '1.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
              <ShieldCheck size={34} color="var(--color-success)" style={{ margin: '0 auto 0.65rem' }} />
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>
                Room Ready: {videoAppt.videoCallRoom || `HS-ROOM-${videoAppt.id}`}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Participant: {isDoctor ? videoAppt.patientName : (videoAppt.doctorName || 'Clinician')}
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setVideoAppt(null)}>
              Close Room Preview
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
