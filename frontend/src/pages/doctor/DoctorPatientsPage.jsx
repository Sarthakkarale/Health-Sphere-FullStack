import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  Users,
  Search,
  HeartPulse,
  AlertTriangle,
  FilePlus2,
  Phone,
  Mail
} from 'lucide-react';

export default function DoctorPatientsPage() {
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  useEffect(() => {
    api.getDoctorPatients()
      .then((res) => {
        const list = Array.isArray(res) ? res : [];
        setPatients(list);
        if (list.length > 0) setSelectedPatient(list[0]);
      })
      .catch((err) => setError(err.message || 'Unable to load authorized patients.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const q = searchTerm.trim().toLowerCase();
  const filtered = patients.filter((p) => {
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.bloodGroup || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace', to: '/doctor/dashboard' }, { label: 'Patient Details' }]}
        title="Authorized Patient Roster"
        subtitle="Clinical summaries and vitals restricted strictly to patients under your care."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div className="input-icon-wrap" style={{ maxWidth: '420px' }}>
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search authorized patients by name, email, or blood group..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No authorized patients found"
          description="Only patients who have booked consultations or medical tourism inquiries with you appear here."
        />
      ) : (
        <div className="split-grid-aside">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPatient(p)}
                className="card card-interactive"
                style={{
                  textAlign: 'left',
                  borderColor: selectedPatient?.id === p.id ? 'var(--color-primary)' : undefined,
                  background: selectedPatient?.id === p.id ? 'var(--primary-50)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '0.98rem' }}>{p.name}</strong>
                  <span className="badge badge-danger">{p.bloodGroup || 'O+'}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {p.totalAppointments ?? 0} visits • Last visit: {p.lastVisitDate || 'Tourism inquiry'}
                </div>
              </button>
            ))}
          </div>

          {selectedPatient && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{selectedPatient.name}</h2>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                    {selectedPatient.email && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Mail size={13} /> {selectedPatient.email}
                      </span>
                    )}
                    {selectedPatient.phone && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Phone size={13} /> {selectedPatient.phone}
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  to={`/doctor/clinical-records?patientId=${selectedPatient.id}`}
                  className="btn btn-primary btn-sm"
                >
                  <FilePlus2 size={14} /> Add Report / Rx
                </Link>
              </div>

              <div className="grid-cols-3" style={{ gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Heart Rate</div>
                  <div style={{ fontWeight: 700, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <HeartPulse size={14} color="var(--color-danger)" /> {selectedPatient.heartRate || '72 bpm'}
                  </div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Blood Pressure</div>
                  <div style={{ fontWeight: 700, marginTop: '2px' }}>{selectedPatient.bloodPressure || '120/80 mmHg'}</div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Oxygen (SpO2)</div>
                  <div style={{ fontWeight: 700, marginTop: '2px' }}>{selectedPatient.oxygenLevel || '98%'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.86rem' }}>
                <div>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-warning)' }}>
                    <AlertTriangle size={14} /> Allergies:
                  </strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.allergies || 'None documented'}</span>
                </div>
                <div>
                  <strong>Chronic Conditions:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.chronicConditions || 'None documented'}</span>
                </div>
                <div>
                  <strong>Demographics:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {[selectedPatient.gender, selectedPatient.dateOfBirth ? `DOB ${selectedPatient.dateOfBirth}` : null].filter(Boolean).join(' • ') || 'Not specified'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
