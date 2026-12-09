import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import { FilePlus2, Pill, FileText, CheckCircle2 } from 'lucide-react';

export default function DoctorClinicalRecordsPage() {
  const [searchParams] = useSearchParams();
  const initialPatientId = searchParams.get('patientId') || '';
  const initialAppointmentId = searchParams.get('appointmentId') || '';

  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [activeTab, setActiveTab] = useState('record');
  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId);

  const [recordForm, setRecordForm] = useState({
    title: '',
    recordType: 'Consultation',
    symptoms: '',
    diagnosis: '',
    heartRate: '',
    bloodPressure: '',
    temperature: '',
    spo2: '',
    clinicalNotes: '',
    prescriptionSummary: '',
  });

  const [rxForm, setRxForm] = useState({
    medication: '',
    strength: '500mg',
    dosage: '1 Tablet',
    frequency: 'Twice Daily',
    duration: '5 Days',
    timing: 'After Meals',
    notes: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [patList, recList, rxList] = await Promise.all([
        api.getDoctorPatients().catch(() => []),
        api.getDoctorRecords().catch(() => []),
        api.getDoctorPrescriptions().catch(() => []),
      ]);
      const pts = Array.isArray(patList) ? patList : [];
      setPatients(pts);
      setRecords(Array.isArray(recList) ? recList : []);
      setPrescriptions(Array.isArray(rxList) ? rxList : []);
      if (!selectedPatientId && pts.length > 0) {
        setSelectedPatientId(String(pts[0].id));
      }
    } catch (err) {
      setError(err.message || 'Unable to load clinical records workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setError('Select an authorized patient first.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const created = await api.createDoctorRecord({
        patientId: Number(selectedPatientId),
        appointmentId: initialAppointmentId ? Number(initialAppointmentId) : null,
        ...recordForm,
      });
      setRecords((prev) => [created, ...prev]);
      setRecordForm({
        title: '',
        recordType: 'Consultation',
        symptoms: '',
        diagnosis: '',
        heartRate: '',
        bloodPressure: '',
        temperature: '',
        spo2: '',
        clinicalNotes: '',
        prescriptionSummary: '',
      });
      setSuccess('Medical report saved to patient Health Passport & Medical Records.');
    } catch (err) {
      setError(err.message || 'Failed to save medical report.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setError('Select an authorized patient first.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const created = await api.createDoctorPrescription({
        patientId: Number(selectedPatientId),
        appointmentId: initialAppointmentId ? Number(initialAppointmentId) : null,
        ...rxForm,
      });
      setPrescriptions((prev) => [created, ...prev]);
      setRxForm({
        medication: '',
        strength: '500mg',
        dosage: '1 Tablet',
        frequency: 'Twice Daily',
        duration: '5 Days',
        timing: 'After Meals',
        notes: '',
      });
      setSuccess('Prescription issued and linked to patient records.');
    } catch (err) {
      setError(err.message || 'Failed to issue prescription.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Clinical Management', to: '/doctor/dashboard' }, { label: 'Medical Reports & Prescription' }]}
        title="Medical Reports & Prescriptions"
        subtitle="Create clinical consultation reports, record patient vitals, and issue verified digital prescriptions."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      <div className="split-grid">
        {/* Left: Authoring Form */}
        <div className="card">
          <div className="hs-tabs">
            <button
              type="button"
              className={`hs-tab${activeTab === 'record' ? ' active' : ''}`}
              onClick={() => setActiveTab('record')}
            >
              <FilePlus2 size={15} /> Create Medical Report
            </button>
            <button
              type="button"
              className={`hs-tab${activeTab === 'rx' ? ' active' : ''}`}
              onClick={() => setActiveTab('rx')}
            >
              <Pill size={15} /> Issue Prescription
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Authorized Patient *</label>
            <select
              className="form-select"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              disabled={patients.length === 0}
            >
              {patients.length === 0 ? (
                <option value="">No authorized patients available</option>
              ) : (
                patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.bloodGroup || 'Patient #' + p.id})
                  </option>
                ))
              )}
            </select>
          </div>

          {activeTab === 'record' ? (
            <form onSubmit={handleCreateRecord}>
              <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Report Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g., Cardiology Follow-up"
                    value={recordForm.title}
                    onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Record Type</label>
                  <select
                    className="form-select"
                    value={recordForm.recordType}
                    onChange={(e) => setRecordForm({ ...recordForm, recordType: e.target.value })}
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Lab Test">Lab Test</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Presenting Symptoms</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Chest tightness, dizziness..."
                  value={recordForm.symptoms}
                  onChange={(e) => setRecordForm({ ...recordForm, symptoms: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Diagnosis *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="Primary clinical assessment..."
                  value={recordForm.diagnosis}
                  onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                />
              </div>

              <div className="grid-cols-4" style={{ gap: '0.65rem' }}>
                <div className="form-group">
                  <label className="form-label">Heart Rate</label>
                  <input type="text" className="form-input" placeholder="74 bpm" value={recordForm.heartRate} onChange={(e) => setRecordForm({ ...recordForm, heartRate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">BP</label>
                  <input type="text" className="form-input" placeholder="120/80" value={recordForm.bloodPressure} onChange={(e) => setRecordForm({ ...recordForm, bloodPressure: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Temp</label>
                  <input type="text" className="form-input" placeholder="98.6 F" value={recordForm.temperature} onChange={(e) => setRecordForm({ ...recordForm, temperature: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">SpO2</label>
                  <input type="text" className="form-input" placeholder="98%" value={recordForm.spo2} onChange={(e) => setRecordForm({ ...recordForm, spo2: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Notes</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="Observations, lab recommendations, follow-up instructions..."
                  value={recordForm.clinicalNotes}
                  onChange={(e) => setRecordForm({ ...recordForm, clinicalNotes: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving || patients.length === 0}>
                <CheckCircle2 size={15} /> {saving ? 'Saving...' : 'Save Medical Report'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreatePrescription}>
              <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Medication Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g., Atorvastatin"
                    value={rxForm.medication}
                    onChange={(e) => setRxForm({ ...rxForm, medication: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Strength</label>
                  <input
                    type="text"
                    className="form-input"
                    value={rxForm.strength}
                    onChange={(e) => setRxForm({ ...rxForm, strength: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-cols-3" style={{ gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Dosage</label>
                  <input type="text" className="form-input" value={rxForm.dosage} onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Frequency</label>
                  <select className="form-select" value={rxForm.frequency} onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })}>
                    <option value="Once Daily">Once Daily</option>
                    <option value="Twice Daily">Twice Daily</option>
                    <option value="Thrice Daily">Thrice Daily</option>
                    <option value="As Needed">As Needed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <input type="text" className="form-input" value={rxForm.duration} onChange={(e) => setRxForm({ ...rxForm, duration: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes & Instructions</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="Take after dinner, avoid grapefruit..."
                  value={rxForm.notes}
                  onChange={(e) => setRxForm({ ...rxForm, notes: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving || patients.length === 0}>
                <Pill size={15} /> {saving ? 'Issuing...' : 'Issue Prescription'}
              </button>
            </form>
          )}
        </div>

        {/* Right: History of Authored Records & Prescriptions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <FileText size={17} color="var(--color-primary)" /> Authored Medical Reports ({records.length})
            </h3>
            {records.length === 0 ? (
              <EmptyState icon={FileText} title="No medical reports yet" description="Reports you author will appear here." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {records.slice(0, 8).map((r) => (
                  <div key={r.id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{r.title}</strong>
                      <span className="badge badge-primary">{r.recordType}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Patient: <strong>{r.patientName}</strong> • {r.recordDate}
                    </div>
                    {r.diagnosis && (
                      <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>Diagnosis: {r.diagnosis}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Pill size={17} color="var(--color-success)" /> Issued Prescriptions ({prescriptions.length})
            </h3>
            {prescriptions.length === 0 ? (
              <EmptyState icon={Pill} title="No prescriptions issued" description="Prescriptions issued to patients will appear here." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {prescriptions.slice(0, 8).map((rx) => (
                  <div key={rx.id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{rx.medication} ({rx.strength})</strong>
                      <span className="badge badge-success">{rx.frequency}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Patient: <strong>{rx.patientName}</strong> • {rx.dosage} • {rx.duration}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
