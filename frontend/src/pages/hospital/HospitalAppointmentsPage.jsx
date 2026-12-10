import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import { CalendarCheck, Search, CheckCircle2, XCircle, Video } from 'lucide-react';

export default function HospitalAppointmentsPage() {
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const loadHospitalAppointments = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getHospitalAppointments();
      setAppointments(Array.isArray(res) ? res : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load hospital appointments.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHospitalAppointments(false);
  }, [loadHospitalAppointments]);

  useRealtimeRefresh('APPOINTMENT_UPDATED', () => {
    loadHospitalAppointments(true);
  });

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    setError('');
    setNotice('');
    try {
      const updated = await api.updateHospitalAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      setNotice(`Appointment #${id} updated to ${status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const filtered = appointments.filter((a) => {
    const matchesTab =
      filter === 'ALL' ? true :
      filter === 'UPCOMING' ? (a.status === 'CONFIRMED' || a.status === 'PENDING') :
      a.status === filter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = !q ||
      (a.patientName || '').toLowerCase().includes(q) ||
      (a.doctorName || '').toLowerCase().includes(q) ||
      (a.specialty || '').toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Workspace', to: '/hospital/dashboard' }, { label: 'Appointments' }]}
        title="Hospital Appointments"
        subtitle="Monitor all patient consultations scheduled across your hospital's specialists and departments."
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
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`hs-tab${filter === t.key ? ' active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="input-icon-wrap" style={{ minWidth: '240px', maxWidth: '340px', flex: 1 }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search patient, doctor, specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.84rem' }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No hospital appointments found"
          description="Appointments booked at your facility will appear here."
        />
      ) : (
        <div className="table-wrap">
          <table className="hs-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Physician</th>
                <th>Schedule</th>
                <th>Mode</th>
                <th>Fee</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.patientName || 'Patient'}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{a.specialty || 'General'}</div>
                  </td>
                  <td>{a.doctorName || 'Hospital Queue'}</td>
                  <td className="tabular-nums" style={{ fontSize: '0.84rem' }}>
                    {a.appointmentDate} • {a.appointmentTime}
                  </td>
                  <td>
                    <span className={`badge ${a.consultationType === 'VIDEO' ? 'badge-indigo' : 'badge-neutral'}`}>
                      {a.consultationType === 'VIDEO' ? <><Video size={11} /> Video</> : 'In-Clinic'}
                    </span>
                  </td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>${a.fee ?? 0}</td>
                  <td>
                    <span className={`badge ${a.status === 'COMPLETED' ? 'badge-success' : a.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {(a.status === 'CONFIRMED' || a.status === 'PENDING') && (
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          disabled={updatingId === a.id}
                          onClick={() => handleStatusChange(a.id, 'COMPLETED')}
                          className="btn btn-emerald btn-sm"
                        >
                          <CheckCircle2 size={13} /> Complete
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === a.id}
                          onClick={() => handleStatusChange(a.id, 'CANCELLED')}
                          className="btn btn-danger btn-sm"
                        >
                          <XCircle size={13} /> Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
