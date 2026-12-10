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
  Plane,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  UserPlus,
  FileText,
  Lock,
  Activity,
  AlertCircle
} from 'lucide-react';

const INCOMING_STATUSES = ['PENDING', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED', 'DOCTOR_ACCEPTED'];
const ACCEPTED_STATUSES = ['HOSPITAL_ACCEPTED', 'ACCEPTED', 'CONSULTATION_SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'TREATMENT_COMPLETED'];

export default function HospitalMedicalTourismPage() {
  const [requests, setRequests] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [hospitalDoctors, setHospitalDoctors] = useState([]);
  const [activeTab, setActiveTab] = useState('incoming');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Action Modals / Inputs
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoQuestion, setInfoQuestion] = useState('');
  const [prelimInfo, setPrelimInfo] = useState('');
  const [assignDoctorId, setAssignDoctorId] = useState('');
  const [coordStatus, setCoordStatus] = useState('CONSULTATION_SCHEDULED');
  const [coordNotes, setCoordNotes] = useState('');
  const [internalNote, setInternalNote] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [reqList, stats, docs] = await Promise.all([
        api.getHospitalTourism(),
        api.getHospitalTourismAnalytics(),
        api.getHospitalTourismDoctors().catch(() => [])
      ]);
      const list = Array.isArray(reqList) ? reqList : [];
      setRequests(list);
      setAnalytics(stats);
      setHospitalDoctors(Array.isArray(docs) ? docs : []);
    } catch (err) {
      setError(err.message || 'Failed to load hospital medical tourism queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const refreshLive = useCallback(async () => {
    try {
      const [reqList, stats] = await Promise.all([
        api.getHospitalTourism().catch(() => null),
        api.getHospitalTourismAnalytics().catch(() => null)
      ]);
      if (Array.isArray(reqList)) setRequests(reqList);
      if (stats) setAnalytics(stats);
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
      setAssignDoctorId(detail.assignedDoctorId ? String(detail.assignedDoctorId) : '');
      setPrelimInfo(detail.preliminaryConsultationInfo || '');
      setCoordNotes(detail.coordinationNotes || '');
    } catch (err) {
      setError(err.message || 'Failed to load request details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const refreshAfterAction = async (updated) => {
    setSelected(updated);
    const [reqList, stats] = await Promise.all([
      api.getHospitalTourism(),
      api.getHospitalTourismAnalytics()
    ]);
    setRequests(Array.isArray(reqList) ? reqList : []);
    setAnalytics(stats);
  };

  const handleAccept = async () => {
    if (!selected) return;
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.acceptHospitalTourism(selected.id, {
        preliminaryConsultationInfo: prelimInfo.trim() || undefined,
        doctorId: assignDoctorId ? parseInt(assignDoctorId, 10) : undefined
      });
      await refreshAfterAction(updated);
      setNotice(`Inquiry #${updated.id} accepted (Status: ${updated.status}).`);
    } catch (err) {
      setError(err.message || 'Failed to accept request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.rejectHospitalTourism(selected.id, { reason: rejectReason });
      await refreshAfterAction(updated);
      setRejectModalOpen(false);
      setRejectReason('');
      setNotice(`Inquiry #${updated.id} rejected.`);
    } catch (err) {
      setError(err.message || 'Rejection reason is required.');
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
      const updated = await api.requestInfoHospitalTourism(selected.id, { question: infoQuestion });
      await refreshAfterAction(updated);
      setInfoModalOpen(false);
      setInfoQuestion('');
      setNotice(`Information request sent to patient for inquiry #${updated.id}.`);
    } catch (err) {
      setError(err.message || 'Failed to send information request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignDoctor = async () => {
    if (!selected || !assignDoctorId) return;
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.assignDoctorHospitalTourism(selected.id, {
        doctorId: parseInt(assignDoctorId, 10),
        notes: coordNotes.trim() || undefined
      });
      await refreshAfterAction(updated);
      setNotice(`Specialist assigned to inquiry #${updated.id}.`);
    } catch (err) {
      setError(err.message || 'Failed to assign specialist.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCoordinationStatus = async () => {
    if (!selected) return;
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.updateTourismStatus(selected.id, coordStatus, coordNotes);
      await refreshAfterAction(updated);
      setNotice(`Inquiry #${updated.id} updated to ${updated.status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update coordination status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveInternalNote = async (e) => {
    e.preventDefault();
    if (!selected || !internalNote.trim()) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.addInternalHospitalTourismNote(selected.id, internalNote);
      await refreshAfterAction(updated);
      setInternalNote('');
      setNotice('Internal hospital note saved (not visible to patient).');
    } catch (err) {
      setError(err.message || 'Failed to save internal note.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const incomingList = requests.filter(r => INCOMING_STATUSES.includes(r.status));
  const acceptedList = requests.filter(r => ACCEPTED_STATUSES.includes(r.status));
  const closedList = requests.filter(r => ['REJECTED', 'CANCELLED'].includes(r.status));

  const visibleList = activeTab === 'incoming' ? incomingList : activeTab === 'accepted' ? acceptedList : closedList;
  const isTerminal = selected && ['REJECTED', 'CANCELLED', 'COMPLETED'].includes(selected.status);

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Operations', to: '/hospital/dashboard' }, { label: 'Medical Tourism' }]}
        title="Hospital Medical Tourism Command"
        subtitle="Review incoming international inquiries, assign specialists, coordinate consultations, and manage case progress."
      />

      {error && (
        <div className="hs-alert hs-alert-error">
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {notice && <div className="hs-alert hs-alert-success">{notice}</div>}

      {/* Real Database Analytics KPIs */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Total Incoming" value={analytics?.totalRequests ?? requests.length} helper="All hospital inquiries" icon={Plane} tone="primary" />
        <StatCard label="Pending Review" value={analytics?.pendingRequests ?? 0} helper={`${analytics?.awaitingInfoRequests ?? 0} awaiting patient info`} icon={Clock} tone="warning" />
        <StatCard label="Accepted / Coordinating" value={analytics?.acceptedRequests ?? 0} helper={`${analytics?.inProgressRequests ?? 0} in progress`} icon={CheckCircle2} tone="success" />
        <StatCard label="Completed / Rejected" value={`${analytics?.completedRequests ?? 0} / ${analytics?.rejectedRequests ?? 0}`} helper="Completed vs. rejected" icon={Activity} tone="indigo" />
      </div>

      {/* Tabs */}
      <div className="hs-tabs">
        <button type="button" className={`hs-tab${activeTab === 'incoming' ? ' active' : ''}`} onClick={() => setActiveTab('incoming')}>
          Incoming Queue ({incomingList.length})
        </button>
        <button type="button" className={`hs-tab${activeTab === 'accepted' ? ' active' : ''}`} onClick={() => setActiveTab('accepted')}>
          Accepted & Coordination ({acceptedList.length})
        </button>
        <button type="button" className={`hs-tab${activeTab === 'closed' ? ' active' : ''}`} onClick={() => setActiveTab('closed')}>
          Rejected / Cancelled ({closedList.length})
        </button>
      </div>

      {/* Split Table & Detail Panel */}
      <div className="split-grid">
        {/* Left: Queue Table */}
        <div>
          {visibleList.length === 0 ? (
            <EmptyState
              icon={Plane}
              title="No inquiries in this queue"
              description="Incoming medical tourism inquiries addressed to your hospital will appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="hs-table">
                <thead>
                  <tr>
                    <th>Inquiry</th>
                    <th>Patient</th>
                    <th>Travel / Dates</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleList.map((r) => {
                    const isSel = selected?.id === r.id;
                    return (
                      <tr
                        key={r.id}
                        onClick={() => openDetails(r.id)}
                        style={{
                          cursor: 'pointer',
                          background: isSel ? 'var(--primary-50)' : undefined
                        }}
                      >
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>#{r.id} • {r.treatmentName}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            Doctor: {r.assignedDoctorName || r.doctorName || 'Unassigned'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.patientName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.originCountry || r.patientType}</div>
                        </td>
                        <td className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          <div>Sub: {formatTourismDate(r.createdAt)}</div>
                          {r.preferredDate && <div>Pref: {r.preferredDate}</div>}
                        </td>
                        <td>
                          <span className={`badge ${getTourismStatusBadge(r.status)}`}>{r.status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Request Management & Coordination Panel */}
        <div className="card">
          {loadingDetail ? (
            <div className="skeleton-loading" style={{ height: '320px' }} />
          ) : !selected ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Select an inquiry row from the table to review clinical context, assign a specialist, accept/reject, or update coordination status.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>HOSPITAL CASE #{selected.id}</div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selected.treatmentName}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {selected.patientName} • {selected.patientEmail} {selected.patientPhone ? `• ${selected.patientPhone}` : ''}
                  </div>
                </div>
                <span className={`badge ${getTourismStatusBadge(selected.status)}`}>{selected.status}</span>
              </div>

              {/* Clinical & Travel Context */}
              <div style={{ padding: '0.85rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.83rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {selected.medicalCondition && <div><strong>Condition:</strong> {selected.medicalCondition}</div>}
                <div><strong>Origin / Arrival:</strong> {selected.originCountry || 'Not specified'} • Arrival: {selected.expectedArrivalDate || 'Flexible'} • Treatment: {selected.preferredDate || 'Flexible'}</div>
                <div>
                  <strong>Logistics:</strong>{' '}
                  {[
                    selected.airportAssistanceRequired && 'Airport Pickup',
                    selected.accommodationRequired && 'Accommodation',
                    selected.localTransportRequired && 'Local Transit',
                    selected.languageAssistanceRequired && 'Interpreter'
                  ].filter(Boolean).join(', ') || 'Standard'}
                </div>
                {selected.additionalRequirements && <div><strong>Notes:</strong> {selected.additionalRequirements}</div>}
                {selected.patientInfoResponse && (
                  <div style={{ padding: '0.5rem', background: '#ECFDF5', borderRadius: '6px', color: '#065F46' }}>
                    <strong>Patient Info Response:</strong> {selected.patientInfoResponse}
                  </div>
                )}
              </div>

              {/* Attachments */}
              {selected.attachments?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Medical Documents</div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {selected.attachments.map(att => (
                      <a key={att.id} href={att.fileData} download={att.fileName} className="badge badge-primary" style={{ padding: '0.35rem 0.65rem' }}>
                        <FileText size={12} /> {att.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Doctor Assignment */}
              {!isTerminal && (
                <div style={{ padding: '0.9rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
                    Assign Specialist Doctor (Decision: {selected.doctorDecision})
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <select className="form-select" style={{ flex: 1 }} value={assignDoctorId} onChange={(e) => setAssignDoctorId(e.target.value)}>
                      <option value="">-- Select Affiliated Doctor --</option>
                      {hospitalDoctors.map(d => (
                        <option key={d.id} value={d.id}>{d.fullName} ({d.specialization})</option>
                      ))}
                    </select>
                    <button type="button" onClick={handleAssignDoctor} disabled={!assignDoctorId || actionLoading} className="btn btn-secondary btn-sm">
                      <UserPlus size={14} /> Assign
                    </button>
                  </div>
                </div>
              )}

              {/* Hospital Decision Actions (when hospital hasn't rejected/completed) */}
              {!isTerminal && selected.hospitalDecision !== 'ACCEPTED' && (
                <div style={{ padding: '0.95rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-200)', background: 'var(--primary-50)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.55rem' }}>Hospital Decision</div>
                  <div className="form-group" style={{ marginBottom: '0.65rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Preliminary consultation guidance (visible to patient)..."
                      value={prelimInfo}
                      onChange={(e) => setPrelimInfo(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" onClick={handleAccept} disabled={actionLoading} className="btn btn-emerald btn-sm">
                      <CheckCircle2 size={14} /> Accept Request
                    </button>
                    <button type="button" onClick={() => setInfoModalOpen(true)} disabled={actionLoading} className="btn btn-secondary btn-sm">
                      <HelpCircle size={14} /> Request Info
                    </button>
                    <button type="button" onClick={() => setRejectModalOpen(true)} disabled={actionLoading} className="btn btn-danger btn-sm">
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              )}

              {/* Coordination Status Updates (Accepted Cases) */}
              {!isTerminal && selected.hospitalDecision === 'ACCEPTED' && (
                <div style={{ padding: '0.95rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.55rem' }}>Case Coordination</div>
                  <div className="grid-cols-2" style={{ gap: '0.55rem', marginBottom: '0.6rem' }}>
                    <select className="form-select" value={coordStatus} onChange={(e) => setCoordStatus(e.target.value)}>
                      <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                      <option value="CONSULTATION_SCHEDULED">CONSULTATION_SCHEDULED</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Coordination progress note..."
                      value={coordNotes}
                      onChange={(e) => setCoordNotes(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" onClick={handleUpdateCoordinationStatus} disabled={actionLoading} className="btn btn-primary btn-sm">
                      Update Coordination Status
                    </button>
                    <button type="button" onClick={() => setInfoModalOpen(true)} disabled={actionLoading} className="btn btn-secondary btn-sm">
                      <HelpCircle size={14} /> Request Info
                    </button>
                  </div>
                </div>
              )}

              {/* Internal Hospital-Only Notes */}
              <form onSubmit={handleSaveInternalNote} style={{ padding: '0.9rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.45rem' }}>
                  <Lock size={13} /> Internal Hospital Notes (Hidden from Patients)
                </div>
                {selected.internalHospitalNotes && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Latest: {selected.internalHospitalNotes}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Add internal coordination note..."
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary btn-sm" disabled={actionLoading}>Save</button>
                </div>
              </form>

              {/* History */}
              {selected.history?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Coordination Timeline
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', borderLeft: '2px solid var(--border-strong)', paddingLeft: '0.85rem' }}>
                    {selected.history.map(h => (
                      <div key={h.id} style={{ fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <strong>{h.action.replace(/_/g, ' ')} {!h.patientVisible && <span className="badge badge-neutral">Internal</span>}</strong>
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

      {/* Reject Modal */}
      <Modal open={rejectModalOpen} onClose={() => setRejectModalOpen(false)} title="Reject Medical Tourism Request" subtitle="A clear rejection reason is mandatory and will be shared with the patient.">
        <form onSubmit={handleReject}>
          <div className="form-group">
            <label className="form-label">Rejection Reason *</label>
            <textarea rows={3} className="form-textarea" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} required placeholder="Explain why this facility cannot accommodate the request..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={actionLoading}>Confirm Rejection</button>
          </div>
        </form>
      </Modal>

      {/* Request Additional Info Modal */}
      <Modal open={infoModalOpen} onClose={() => setInfoModalOpen(false)} title="Request Additional Information" subtitle="Ask the patient for missing clinical reports, imaging, or travel details.">
        <form onSubmit={handleRequestInfo}>
          <div className="form-group">
            <label className="form-label">Information Needed *</label>
            <textarea rows={3} className="form-textarea" value={infoQuestion} onChange={(e) => setInfoQuestion(e.target.value)} required placeholder="e.g. Please upload your recent echocardiogram and blood panel..." />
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

