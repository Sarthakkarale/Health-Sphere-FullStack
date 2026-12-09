import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  FileHeart,
  Printer,
  Edit3,
  Heart,
  Activity,
  Droplet,
  ShieldCheck,
  AlertTriangle,
  Pill,
  FileText,
  Phone
} from 'lucide-react';

export default function HealthPassportPage() {
  const { user } = useAuth();

  const [vitals, setVitals] = useState({
    bloodPressure: '120/80 mmHg',
    heartRate: '72 bpm',
    oxygenLevel: '98%',
    bloodGroup: 'O+',
    emergencyContact: '',
    allergies: '',
    chronicConditions: '',
    lastHealthCheck: ''
  });

  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.getPatientVitals().catch(() => null),
      api.getPatientPrescriptions().catch(() => []),
      api.getPatientRecords().catch(() => [])
    ])
      .then(([vitalData, rxData, recordData]) => {
        if (vitalData) setVitals(prev => ({ ...prev, ...vitalData }));
        setPrescriptions(Array.isArray(rxData) ? rxData : []);
        setMedicalRecords(Array.isArray(recordData) ? recordData : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleVitalsUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await api.updatePatientVitals(vitals);
      if (updated) setVitals(prev => ({ ...prev, ...updated }));
      setSaveSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update clinical vitals.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  return (
    <div className="page-wrapper">
      <div className="no-print">
        <PageHeader
          breadcrumbs={[{ label: 'Clinical' }, { label: 'Health Passport' }]}
          title="Digital Health Passport"
          subtitle="Portable biometric vitals, verified allergies, active prescriptions, and diagnostic records."
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="btn btn-secondary"
              >
                <Edit3 size={15} />
                <span>{isEditing ? 'Cancel Edit' : 'Update Vitals'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-primary"
              >
                <Printer size={15} />
                <span>Print / Export</span>
              </button>
            </>
          }
        />
      </div>

      {saveSuccess && (
        <div className="hs-alert hs-alert-success">
          Clinical vitals updated and synchronized to your Health Passport.
        </div>
      )}
      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {/* Edit Form */}
      {isEditing && (
        <form onSubmit={handleVitalsUpdate} className="card no-print" style={{ marginBottom: '1.5rem', borderColor: 'var(--color-primary)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Update Clinical Vitals</h3>
          <div className="grid-cols-3" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Blood Pressure</label>
              <input
                type="text"
                className="form-input"
                placeholder="120/80 mmHg"
                value={vitals.bloodPressure || ''}
                onChange={(e) => setVitals({ ...vitals, bloodPressure: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Heart Rate</label>
              <input
                type="text"
                className="form-input"
                placeholder="72 bpm"
                value={vitals.heartRate || ''}
                onChange={(e) => setVitals({ ...vitals, heartRate: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Oxygen Level (SpO2)</label>
              <input
                type="text"
                className="form-input"
                placeholder="98%"
                value={vitals.oxygenLevel || ''}
                onChange={(e) => setVitals({ ...vitals, oxygenLevel: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Blood Group</label>
              <select
                className="form-select"
                value={vitals.bloodGroup || 'O+'}
                onChange={(e) => setVitals({ ...vitals, bloodGroup: e.target.value })}
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Emergency Contact</label>
              <input
                type="text"
                className="form-input"
                placeholder="+91 98..."
                value={vitals.emergencyContact || ''}
                onChange={(e) => setVitals({ ...vitals, emergencyContact: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Last Health Check</label>
              <input
                type="text"
                className="form-input"
                placeholder="YYYY-MM-DD"
                value={vitals.lastHealthCheck || ''}
                onChange={(e) => setVitals({ ...vitals, lastHealthCheck: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-cols-2" style={{ gap: '1rem', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Known Allergies</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Penicillin, Dust mites"
                value={vitals.allergies || ''}
                onChange={(e) => setVitals({ ...vitals, allergies: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Chronic Conditions</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Mild Seasonal Asthma"
                value={vitals.chronicConditions || ''}
                onChange={(e) => setVitals({ ...vitals, chronicConditions: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Vitals...' : 'Save Updated Vitals'}
          </button>
        </form>
      )}

      {/* Passport Card */}
      <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem', borderColor: 'var(--primary-200)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <FileHeart size={30} />
            </div>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.35rem' }}>
                <ShieldCheck size={11} /> Verified Digital Health Passport
              </span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                {user?.name || 'Registered Patient'}
              </h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {user?.email} {vitals.emergencyContact ? `• Emergency: ${vitals.emergencyContact}` : ''}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Passport ID
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              {user?.uid || 'HS-PASSPORT'}
            </div>
            <span className="badge badge-success" style={{ marginTop: '0.35rem' }}>Active Registry</span>
          </div>
        </div>

        {/* Vitals Grid */}
        <div className="grid-cols-4" style={{ marginBottom: '1.25rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Activity size={14} color="var(--color-primary)" /> Blood Pressure
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem' }}>
              {vitals.bloodPressure || '120/80'}
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Heart size={14} color="var(--color-danger)" /> Heart Rate
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-danger)' }}>
              {vitals.heartRate || '72 bpm'}
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Droplet size={14} color="var(--color-success)" /> Blood Oxygen (SpO2)
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-success)' }}>
              {vitals.oxygenLevel || '98%'}
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Blood Group</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-primary)' }}>
              {vitals.bloodGroup || 'O+'}
            </div>
          </div>
        </div>

        {/* Medical Flags */}
        <div className="grid-cols-3" style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <div>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
              <AlertTriangle size={13} color="var(--color-danger)" /> Verified Allergies
            </div>
            <div style={{ fontWeight: 600, color: 'var(--color-danger)', fontSize: '0.9rem' }}>
              {vitals.allergies || 'No known drug allergies (NKDA)'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Chronic Conditions
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
              {vitals.chronicConditions || 'None reported'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
              <Phone size={13} color="var(--color-primary)" /> Emergency Contact
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
              {vitals.emergencyContact || user?.phone || 'Not configured'}
            </div>
          </div>
        </div>
      </div>

      {/* Prescriptions & Diagnostic Records */}
      <div className="grid-cols-2">
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Pill size={18} color="var(--color-primary)" />
            <span>Prescribed Medications ({prescriptions.length})</span>
          </h3>
          {prescriptions.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No active prescriptions on file.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {prescriptions.map((rx, idx) => (
                <div key={rx.id || idx} style={{ padding: '0.85rem 1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--color-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{rx.medication} {rx.strength ? `(${rx.strength})` : ''}</strong>
                    <span className="badge badge-primary">{rx.dosage}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {[rx.frequency, rx.timing, rx.duration].filter(Boolean).join(' • ')}
                  </div>
                  {rx.notes && <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{rx.notes}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <FileText size={18} color="var(--color-secondary)" />
            <span>Diagnostic Records ({medicalRecords.length})</span>
          </h3>
          {medicalRecords.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No diagnostic records published yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {medicalRecords.map((rec, idx) => (
                <div key={rec.id || idx} style={{ padding: '0.85rem 1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{rec.diagnosis || rec.title || 'Clinical Consultation'}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {rec.recordDate || 'Recent'}
                    </span>
                  </div>
                  {rec.doctorName && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-primary)', marginTop: '0.15rem' }}>
                      {rec.doctorName}
                    </div>
                  )}
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                    {rec.clinicalNotes || rec.symptoms || 'Routine clinical assessment completed.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
