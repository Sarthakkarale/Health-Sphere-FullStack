import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  FileText,
  Pill,
  Search,
  Printer,
  Calendar,
  Stethoscope,
  Building2,
  Activity
} from 'lucide-react';

export default function MedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [activeTab, setActiveTab] = useState('records');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClinicalRecords = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [recData, rxData] = await Promise.all([
        api.getPatientRecords().catch((err) => {
          if (!silent) setError(err.message || 'Unable to load medical records.');
          return [];
        }),
        api.getPatientPrescriptions().catch(() => [])
      ]);
      setRecords(Array.isArray(recData) ? recData : []);
      setPrescriptions(Array.isArray(rxData) ? rxData : []);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClinicalRecords(false);
  }, [loadClinicalRecords]);

  useRealtimeRefresh(['MEDICAL_RECORD_CREATED', 'PRESCRIPTION_CREATED'], () => {
    loadClinicalRecords(true);
  });

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const q = searchTerm.trim().toLowerCase();
  const filteredRecords = records.filter((r) => {
    if (!q) return true;
    return (
      (r.title || '').toLowerCase().includes(q) ||
      (r.diagnosis || '').toLowerCase().includes(q) ||
      (r.doctorName || '').toLowerCase().includes(q) ||
      (r.hospitalName || '').toLowerCase().includes(q) ||
      (r.symptoms || '').toLowerCase().includes(q)
    );
  });

  const filteredRx = prescriptions.filter((rx) => {
    if (!q) return true;
    return (
      (rx.medication || '').toLowerCase().includes(q) ||
      (rx.doctorName || '').toLowerCase().includes(q) ||
      (rx.notes || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-wrapper">
      <div className="no-print">
        <PageHeader
          breadcrumbs={[{ label: 'Healthcare Services' }, { label: 'Medical Records' }]}
          title="Medical Records & Prescriptions"
          subtitle="Authenticated clinical consultation records, diagnostic evaluations, and issued prescriptions."
          actions={
            <button type="button" onClick={() => window.print()} className="btn btn-secondary">
              <Printer size={15} />
              <span>Print Records</span>
            </button>
          }
        />
      </div>

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {/* Filter Tabs + Search */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="hs-tabs" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`hs-tab${activeTab === 'records' ? ' active' : ''}`}
            onClick={() => setActiveTab('records')}
          >
            <FileText size={15} /> Clinical Records ({records.length})
          </button>
          <button
            type="button"
            className={`hs-tab${activeTab === 'prescriptions' ? ' active' : ''}`}
            onClick={() => setActiveTab('prescriptions')}
          >
            <Pill size={15} /> Prescriptions ({prescriptions.length})
          </button>
        </div>

        <div className="input-icon-wrap" style={{ minWidth: '240px', maxWidth: '340px', flex: 1 }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search diagnosis, medication, doctor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.84rem' }}
          />
        </div>
      </div>

      {activeTab === 'records' ? (
        filteredRecords.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No clinical records found"
            description="Records logged by your physicians during consultations will appear here automatically."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredRecords.map((rec) => (
              <div key={rec.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-primary">{rec.recordType || 'Consultation'}</span>
                      <span className="badge badge-success">{rec.status || 'ACTIVE'}</span>
                    </div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{rec.title}</h3>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} /> {rec.recordDate || 'Recent'}
                    </div>
                  </div>
                </div>

                <div className="grid-cols-2" style={{ gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      Diagnosis & Symptoms
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {rec.diagnosis || 'General clinical evaluation'}
                    </div>
                    {rec.symptoms && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Symptoms: {rec.symptoms}
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      Attending Physician & Facility
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Stethoscope size={14} color="var(--color-primary)" />
                      <span>{rec.doctorName || 'Consulting Physician'}</span>
                    </div>
                    {rec.hospitalName && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Building2 size={13} />
                        <span>{rec.hospitalName}</span>
                      </div>
                    )}
                  </div>
                </div>

                {(rec.heartRate || rec.bloodPressure || rec.temperature || rec.spo2) && (
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
                    {rec.heartRate && <span className="badge badge-neutral"><Activity size={12} /> HR: {rec.heartRate}</span>}
                    {rec.bloodPressure && <span className="badge badge-neutral">BP: {rec.bloodPressure}</span>}
                    {rec.temperature && <span className="badge badge-neutral">Temp: {rec.temperature}</span>}
                    {rec.spo2 && <span className="badge badge-neutral">SpO2: {rec.spo2}</span>}
                  </div>
                )}

                {rec.clinicalNotes && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: rec.prescriptionSummary ? '0.5rem' : 0 }}>
                    <strong>Clinical Notes:</strong> {rec.clinicalNotes}
                  </p>
                )}
                {rec.prescriptionSummary && (
                  <p style={{ fontSize: '0.84rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                    <strong>Prescription Summary:</strong> {rec.prescriptionSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : filteredRx.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No prescriptions found"
          description="Active medications prescribed by your doctors will be displayed here."
        />
      ) : (
        <div className="grid-cols-2">
          {filteredRx.map((rx) => (
            <div key={rx.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.65rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{rx.medication}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {rx.strength} • {rx.dosage}
                  </div>
                </div>
                <span className="badge badge-success">{rx.status || 'ACTIVE'}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Frequency:</span> <strong>{rx.frequency}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Duration:</span> <strong>{rx.duration}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Timing:</span> <strong>{rx.timing}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Prescriber:</span> <strong>{rx.doctorName || 'Doctor'}</strong></div>
              </div>

              {rx.notes && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{rx.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
