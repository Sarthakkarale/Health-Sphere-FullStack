import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, StatCard, EmptyState, Modal, PageSkeleton } from '../../components/common/UiPrimitives';
import {
  getTourismStatusBadge,
  formatTourismDate,
  formatTourismDateTime
} from './tourismHelpers';
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Calendar,
  FileText,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

export default function DoctorMedicalTourismPage() {
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('incoming');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Doctor action state
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('10:00 AM');
  const [availabilityNotes, setAvailabilityNotes] = useState('');

  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoQuestion, setInfoQuestion] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await api.getDoctorTourism();
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || 'Failed to load assigned medical tourism requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const refreshLive = useCallback(async () => {
    try {
      const list = await api.getDoctorTourism().catch(() => null);
      if (Array.isArray(list)) setRequests(list);
      if (selected?.id) {
        const detail = await api.getTourismRequestDetails(selected.id).catch(() => null);
        if (detail) setSelected(detail);
      }
    } catch {}
  }, [selected?.id]);

  useRealtimeRefresh('TOURISM_UPDATED', refreshLive);

  const openDetails = async (id) => {
    setLoadingDetail(true);
    setError('');
    try {
      const detail = await api.getTourismRequestDetails(id);
      setSelected(detail);
      setClinicalNotes(detail.doctorNotes || '');
      setProposedDate(detail.proposedConsultationDate || '');
      setProposedTime(detail.proposedConsultationTime || '10:00 AM');
      setAvailabilityNotes(detail.doctorAvailabilityNotes || '');
    } catch (err) {
      setError(err.message || 'Failed to load inquiry details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const refreshAfterAction = async (updated) => {
    setSelected(updated);
    const list = await api.getDoctorTourism();
    setRequests(Array.isArray(list) ? list : []);
  };

  const handleAccept = async () => {
    if (!selected) return;
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.acceptDoctorTourism(selected.id, {
        notes: clinicalNotes.trim() || undefined,
        proposedDate: proposedDate || undefined,
        proposedTime: proposedTime || undefined,
        availabilityNotes: availabilityNotes.trim() || undefined
      });
      await refreshAfterAction(updated);
      setNotice(`Consultation inquiry #${updated.id} accepted (Status: ${updated.status}).`);
    } catch (err) {
      setError(err.message || 'Failed to accept consultation request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.declineDoctorTourism(selected.id, {
        reason: declineReason,
        notes: clinicalNotes.trim() || undefined
      });
      await refreshAfterAction(updated);
      setDeclineModalOpen(false);
      setDeclineReason('');
      setNotice(`Inquiry #${updated.id} declined.`);
    } catch (err) {
      setError(err.message || 'Decline reason is mandatory.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.requestInfoDoctorTourism(selected.id, { question: infoQuestion });
      await refreshAfterAction(updated);
      setInfoModalOpen(false);
      setInfoQuestion('');
      setNotice(`Additional medical information requested for inquiry #${updated.id}.`);
    } catch (err) {
      setError(err.message || 'Failed to request additional info.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleProposeAvailability = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.proposeDoctorTourismAvailability(selected.id, {
        proposedDate: proposedDate || undefined,
        proposedTime: proposedTime || undefined,
        availabilityNotes: availabilityNotes.trim() || undefined,
        notes: clinicalNotes.trim() || undefined
      });
      await refreshAfterAction(updated);
      setNotice(`Consultation availability updated for inquiry #${updated.id}.`);
    } catch (err) {
      setError(err.message || 'Failed to update consultation availability.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const incomingList = requests.filter(r =>
    !['REJECTED', 'CANCELLED', 'COMPLETED'].includes(r.status) && r.doctorDecision !== 'ACCEPTED'
  );
  const acceptedList = requests.filter(r => r.doctorDecision === 'ACCEPTED');

  const visibleList = activeTab === 'incoming' ? incomingList : acceptedList;
  const isTerminal = selected && ['REJECTED', 'CANCELLED', 'COMPLETED'].includes(selected.status);

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace', to: '/doctor/dashboard' }, { label: 'Medical Tourism' }]}
        title="Doctor Medical Tourism Consultations"
        subtitle="Review international patient inquiries addressed or assigned to you, request medical history, and propose consultation availability."
      />

      {error && (
        <div className="hs-alert hs-alert-error">
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      {/* Doctor Stats */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Assigned Inquiries" value={requests.length} helper="Addressed or hospital-assigned" icon={Stethoscope} tone="primary" />
        <StatCard label="Pending Your Review" value={incomingList.length} helper="Awaiting consultation decision" icon={Clock} tone="warning" />
        <StatCard label="Accepted Consults" value={acceptedList.length} helper="Active cases" icon={CheckCircle2} tone="success" />
        <StatCard label="Info Requested" value={requests.filter(r => r.status === 'ADDITIONAL_INFORMATION_REQUIRED').length} helper="Awaiting patient reply" icon={HelpCircle} tone="indigo" />
      </div>

      {/* Tabs */}
      <div className="hs-tabs">
        <button type="button" className={`hs-tab${activeTab === 'incoming' ? ' active' : ''}`} onClick={() => setActiveTab('incoming')}>
          Incoming Inquiries ({incomingList.length})
        </button>
        <button type="button" className={`hs-tab${activeTab === 'accepted' ? ' active' : ''}`} onClick={() => setActiveTab('accepted')}>
          Accepted Cases & Availability ({acceptedList.length})
        </button>
      </div>

      <div className="split-grid">
        {/* Left: Assigned Patient Requests */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {visibleList.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title={activeTab === 'incoming' ? 'No pending medical tourism inquiries' : 'No accepted tourism consultations yet'}
              description="Only inquiries directly addressed to you or assigned by your affiliated hospital appear here."
            />
          ) : (
            visibleList.map((r) => {
              const isSel = selected?.id === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => openDetails(r.id)}
                  className="card card-interactive"
                  style={{
                    cursor: 'pointer',
                    border: isSel ? '1.5px solid var(--color-primary)' : '1px solid var(--border-color)',
                    background: isSel ? 'var(--primary-50)' : 'var(--bg-surface)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.45rem' }}>
                    <div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>INQUIRY #{r.id}</div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{r.treatmentName}</h4>
                    </div>
                    <span className={`badge ${getTourismStatusBadge(r.status)}`}>{r.status}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <span>Patient: <strong style={{ color: 'var(--text-primary)' }}>{r.patientName}</strong> ({r.originCountry || r.patientType})</span>
                    <span>Hospital: {r.hospitalName || 'Direct Specialist Inquiry'}</span>
                    <span>Preferred Date: {r.preferredDate || 'Flexible'} • Submitted {formatTourismDate(r.createdAt)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Clinical Inquiry Review Panel */}
        <div className="card">
          {loadingDetail ? (
            <div className="skeleton-loading" style={{ height: '300px' }} />
          ) : !selected ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Select an assigned inquiry on the left to review medical context, accept/decline consultation, or propose availability.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>CLINICAL INQUIRY #{selected.id}</div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selected.treatmentName}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Patient: {selected.patientName} {selected.hospitalName ? `• ${selected.hospitalName} (${selected.hospitalDecision})` : '• Direct Inquiry'}
                  </div>
                </div>
                <span className={`badge ${getTourismStatusBadge(selected.status)}`}>{selected.status}</span>
              </div>

              {/* Clinical Context */}
              <div style={{ padding: '0.85rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.83rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div><strong>Medical Condition / Reason:</strong> {selected.medicalCondition || 'Not specified'}</div>
                <div><strong>Preferred Dates:</strong> Treatment: {selected.preferredDate || 'Flexible'} • Arrival: {selected.expectedArrivalDate || 'Flexible'}</div>
                {selected.additionalRequirements && <div><strong>Patient History Notes:</strong> {selected.additionalRequirements}</div>}
                {selected.patientInfoResponse && (
                  <div style={{ padding: '0.5rem', background: '#ECFDF5', borderRadius: '6px', color: '#065F46' }}>
                    <strong>Patient Info Response:</strong> {selected.patientInfoResponse}
                  </div>
                )}
              </div>

              {/* Attachments */}
              {selected.attachments?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Medical Attachments</div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {selected.attachments.map(att => (
                      <a key={att.id} href={att.fileData} download={att.fileName} className="badge badge-primary" style={{ padding: '0.35rem 0.65rem' }}>
                        <FileText size={12} /> {att.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Clinical Notes & Availability Proposal */}
              {!isTerminal && (
                <form onSubmit={handleProposeAvailability} style={{ padding: '0.95rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={15} color="var(--color-primary)" /> Consultation Availability & Preliminary Notes
                  </div>
                  <div className="grid-cols-2" style={{ gap: '0.6rem', marginBottom: '0.65rem' }}>
                    <div>
                      <label className="form-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Proposed Date</label>
                      <input type="date" className="form-input" value={proposedDate} onChange={(e) => setProposedDate(e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Time Window</label>
                      <input type="text" className="form-input" value={proposedTime} onChange={(e) => setProposedTime(e.target.value)} placeholder="10:00 AM IST" />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: '0.65rem' }}>
                    <label className="form-label">Availability Notes</label>
                    <input type="text" className="form-input" value={availabilityNotes} onChange={(e) => setAvailabilityNotes(e.target.value)} placeholder="e.g. Available for initial telehealth screening Mon–Wed" />
                  </div>
                  <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                    <label className="form-label">Preliminary Clinical Notes</label>
                    <textarea rows={2} className="form-textarea" value={clinicalNotes} onChange={(e) => setClinicalNotes(e.target.value)} placeholder="Preliminary assessment notes (not a formal diagnosis)..." />
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {selected.doctorDecision !== 'ACCEPTED' && (
                      <>
                        <button type="button" onClick={handleAccept} disabled={actionLoading} className="btn btn-emerald btn-sm">
                          <CheckCircle2 size={14} /> Accept Consultation
                        </button>
                        <button type="button" onClick={() => setInfoModalOpen(true)} disabled={actionLoading} className="btn btn-secondary btn-sm">
                          <HelpCircle size={14} /> Request Info
                        </button>
                        <button type="button" onClick={() => setDeclineModalOpen(true)} disabled={actionLoading} className="btn btn-danger btn-sm">
                          <XCircle size={14} /> Decline
                        </button>
                      </>
                    )}
                    {selected.doctorDecision === 'ACCEPTED' && (
                      <>
                        <button type="submit" disabled={actionLoading} className="btn btn-primary btn-sm">
                          Update Availability & Notes
                        </button>
                        <button type="button" onClick={() => setInfoModalOpen(true)} disabled={actionLoading} className="btn btn-secondary btn-sm">
                          <HelpCircle size={14} /> Request Info
                        </button>
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.65rem' }}>
                    <ShieldCheck size={13} />
                    <span>Accepting an inquiry initiates consultation coordination only and does not confirm a medical diagnosis or outcome.</span>
                  </div>
                </form>
              )}

              {/* History */}
              {selected.history?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Case Timeline
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', borderLeft: '2px solid var(--border-strong)', paddingLeft: '0.85rem' }}>
                    {selected.history.map(h => (
                      <div key={h.id} style={{ fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <strong>{h.action.replace(/_/g, ' ')}</strong>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatTourismDateTime(h.createdAt)}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>{h.actorName} ({h.actorRole})</div>
                        {h.note && <div>{h.note}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Decline Modal */}
      <Modal open={declineModalOpen} onClose={() => setDeclineModalOpen(false)} title="Decline Consultation Inquiry" subtitle="A decline reason is mandatory and will be shared with the patient and hospital.">
        <form onSubmit={handleDecline}>
          <div className="form-group">
            <label className="form-label">Decline Reason *</label>
            <textarea rows={3} className="form-textarea" value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} required placeholder="e.g. Outside sub-specialty scope / scheduling unavailable..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setDeclineModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={actionLoading}>Confirm Decline</button>
          </div>
        </form>
      </Modal>

      {/* Request Medical Info Modal */}
      <Modal open={infoModalOpen} onClose={() => setInfoModalOpen(false)} title="Request Additional Medical Information" subtitle="Ask the patient for specific lab results, scans, or medical history.">
        <form onSubmit={handleRequestInfo}>
          <div className="form-group">
            <label className="form-label">Medical Information Needed *</label>
            <textarea rows={3} className="form-textarea" value={infoQuestion} onChange={(e) => setInfoQuestion(e.target.value)} required placeholder="e.g. Please share recent MRI scan summary and current medication list..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setInfoModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={actionLoading}>Send Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

