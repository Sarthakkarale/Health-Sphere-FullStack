import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, PageSkeleton, Modal } from '../../components/common/UiPrimitives';
import {
  CalendarCheck,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Video,
  FilePlus2
} from 'lucide-react';

export default function DoctorAppointmentsPage() {
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [updatingId, setUpdatingId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('10:00');
  const [rescheduling, setRescheduling] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const loadAppointments = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await api.getDoctorAppointments();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load doctor appointments.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments(false);
  }, [loadAppointments]);

  useRealtimeRefresh('APPOINTMENT_UPDATED', () => {
    loadAppointments(true);
  });

  const openReschedule = (appt) => {
    setRescheduleTarget(appt);
    setRescheduleDate(appt.appointmentDate || new Date().toISOString().split('T')[0]);
    setRescheduleTime(appt.appointmentTime || '10:00');
    setError('');
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setRescheduling(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.rescheduleDoctorAppointment(rescheduleTarget.id, rescheduleDate, rescheduleTime);
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setNotice(`Appointment #${updated.id} rescheduled to ${updated.appointmentDate} at ${updated.appointmentTime}.`);
      setRescheduleTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to reschedule appointment.');
    } finally {
      setRescheduling(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    setError('');
    setNotice('');
    try {
      const updated = await api.updateDoctorAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setNotice(`Appointment #${id} status updated to ${status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const filtered = appointments.filter((app) => {
    const matchesTab =
      filter === 'ALL' ? true :
      filter === 'UPCOMING' ? (app.status === 'CONFIRMED' || app.status === 'PENDING') :
      app.status === filter;

    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = !q ||
      (app.patientName || '').toLowerCase().includes(q) ||
      (app.patientEmail || '').toLowerCase().includes(q) ||
      (app.reason || '').toLowerCase().includes(q) ||
      (app.specialty || '').toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace', to: '/doctor/dashboard' }, { label: 'Appointments' }]}
        title="Doctor Appointments"
        subtitle="Manage scheduled patient consultations, update clinical visit statuses, and launch charting."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div className="hs-tabs" style={{ marginBottom: 0 }}>
          {[
            { key: 'ALL', label: `All (${appointments.length})` },
            { key: 'UPCOMING', label: 'Upcoming' },
            { key: 'COMPLETED', label: 'Completed' },
            { key: 'CANCELLED', label: 'Cancelled' },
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

        <div className="input-icon-wrap" style={{ minWidth: '240px', maxWidth: '340px', flex: 1 }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search patient name, reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.84rem' }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description="No consultations match the selected status tab or search term."
        />
      ) : (
        <div className="table-wrap">
          <table className="hs-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Schedule</th>
                <th>Mode</th>
                <th>Fee</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.patientName || 'Patient'}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {app.reason || app.patientEmail || 'Clinical consultation'}
                    </div>
                  </td>
                  <td className="tabular-nums" style={{ fontSize: '0.84rem' }}>
                    <div>{app.appointmentDate}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>{app.appointmentTime}</div>
                  </td>
                  <td>
                    <span className={`badge ${app.consultationType === 'VIDEO' ? 'badge-indigo' : 'badge-neutral'}`}>
                      {app.consultationType === 'VIDEO' ? <><Video size={11} /> Video</> : 'In-Clinic'}
                    </span>
                  </td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>${app.fee ?? 0}</td>
                  <td>
                    <span className={`badge ${app.status === 'COMPLETED' ? 'badge-success' : app.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <Link
                        to={`/doctor/clinical-records?patientId=${app.patientId}&appointmentId=${app.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <FilePlus2 size={13} /> Chart
                      </Link>
                      {app.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={updatingId === app.id}
                          onClick={() => handleStatusChange(app.id, 'CONFIRMED')}
                          className="btn btn-primary btn-sm"
                        >
                          <CheckCircle2 size={13} /> Accept
                        </button>
                      )}
                      {(app.status === 'CONFIRMED' || app.status === 'PENDING') && (
                        <>
                          <button
                            type="button"
                            disabled={updatingId === app.id}
                            onClick={() => openReschedule(app)}
                            className="btn btn-secondary btn-sm"
                          >
                            <Clock size={13} /> Reschedule
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === app.id}
                            onClick={() => handleStatusChange(app.id, 'COMPLETED')}
                            className="btn btn-emerald btn-sm"
                          >
                            <CheckCircle2 size={13} /> Complete
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === app.id}
                            onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                            className="btn btn-danger btn-sm"
                          >
                            <XCircle size={13} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule Appointment #${rescheduleTarget?.id || ''}`}
        subtitle={rescheduleTarget ? `Patient: ${rescheduleTarget.patientName}` : ''}
      >
        <form onSubmit={handleRescheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="form-label">New Consultation Date</label>
            <input
              type="date"
              className="form-input"
              min={new Date().toISOString().split('T')[0]}
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label">New Time Slot</label>
            <select
              className="form-select"
              value={rescheduleTime}
              onChange={(e) => setRescheduleTime(e.target.value)}
              required
            >
              {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'].map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRescheduleTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={rescheduling}>
              {rescheduling ? 'Saving...' : 'Confirm Reschedule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
