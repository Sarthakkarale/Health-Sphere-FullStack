import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, EmptyState, Modal, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  Video,
  Stethoscope,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck
} from 'lucide-react';

export default function DoctorSessionsPage() {
  const [appointments, setAppointments] = useState([]);
  const [filterMode, setFilterMode] = useState('ALL');
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.getDoctorAppointments()
      .then((res) => setAppointments(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message || 'Unable to load clinical sessions.'))
      .finally(() => setLoading(false));
  }, []);

  const handleCompleteSession = async (id) => {
    setUpdatingId(id);
    setError('');
    try {
      const updated = await api.updateDoctorAppointmentStatus(id, 'COMPLETED');
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setNotice(`Session #${id} completed.`);
      if (activeSession?.id === id) setActiveSession(null);
    } catch (err) {
      setError(err.message || 'Unable to complete session.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const sessions = appointments.filter((a) => {
    if (a.status === 'CANCELLED') return false;
    if (filterMode === 'VIDEO') return a.consultationType === 'VIDEO';
    if (filterMode === 'IN_CLINIC') return a.consultationType !== 'VIDEO';
    if (filterMode === 'ACTIVE') return a.status === 'CONFIRMED' || a.status === 'PENDING';
    return true;
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace', to: '/doctor/dashboard' }, { label: 'Sessions' }]}
        title="Consultation Sessions"
        subtitle="Manage active video telehealth rooms and in-clinic consultation lifecycles."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      <div className="hs-pill-group" style={{ marginBottom: '1.5rem' }}>
        {[
          { id: 'ALL', label: 'All Sessions' },
          { id: 'ACTIVE', label: 'Active / Upcoming' },
          { id: 'VIDEO', label: 'Video Telehealth' },
          { id: 'IN_CLINIC', label: 'In-Clinic' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id)}
            className={`hs-pill${filterMode === tab.id ? ' active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No sessions match this filter"
          description="Upcoming video and in-clinic consultation sessions will appear here."
        />
      ) : (
        <div className="grid-cols-2">
          {sessions.map((s) => (
            <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <span className={`badge ${s.consultationType === 'VIDEO' ? 'badge-indigo' : 'badge-primary'}`}>
                    {s.consultationType === 'VIDEO' ? <><Video size={12} /> Telehealth Room</> : <><Stethoscope size={12} /> In-Clinic Session</>}
                  </span>
                  <span className={`badge ${s.status === 'COMPLETED' ? 'badge-success' : 'badge-warning'}`}>
                    {s.status}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{s.patientName || 'Patient'}</h3>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={13} /> {s.appointmentDate}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} /> {s.appointmentTime}
                  </span>
                </div>
                {s.videoCallRoom && (
                  <div style={{ fontSize: '0.78rem', fontFamily: 'monospace', color: 'var(--color-primary)', marginTop: '0.5rem' }}>
                    Room: {s.videoCallRoom}
                  </div>
                )}
                {s.reason && (
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    {s.reason}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                {s.consultationType === 'VIDEO' && s.status !== 'COMPLETED' && (
                  <button type="button" onClick={() => setActiveSession(s)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    <Video size={14} /> Open Session Room
                  </button>
                )}
                {s.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    disabled={updatingId === s.id}
                    onClick={() => handleCompleteSession(s.id)}
                    className="btn btn-emerald btn-sm"
                    style={{ flex: 1 }}
                  >
                    <CheckCircle2 size={14} /> Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeSession)}
        onClose={() => setActiveSession(null)}
        title={`Telehealth Session — ${activeSession?.patientName || 'Patient'}`}
        footer={
          <>
            <button type="button" onClick={() => setActiveSession(null)} className="btn btn-secondary btn-sm">
              Close Window
            </button>
            {activeSession && (
              <button
                type="button"
                disabled={updatingId === activeSession.id}
                onClick={() => handleCompleteSession(activeSession.id)}
                className="btn btn-emerald btn-sm"
              >
                <CheckCircle2 size={14} /> Complete Session
              </button>
            )}
          </>
        }
      >
        {activeSession && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', background: '#0F172A', color: '#F8FAFC', textAlign: 'center' }}>
              <ShieldCheck size={28} color="#34D399" style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontWeight: 700 }}>Encrypted Telehealth Room Ready</div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontFamily: 'monospace', marginTop: '0.25rem' }}>
                {activeSession.videoCallRoom || `session-${activeSession.id}`}
              </div>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong>Scheduled:</strong> {activeSession.appointmentDate} at {activeSession.appointmentTime}
            </div>
            {activeSession.reason && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <strong>Consultation Reason:</strong> {activeSession.reason}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
