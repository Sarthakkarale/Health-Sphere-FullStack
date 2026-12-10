import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, Modal } from '../../components/common/UiPrimitives';
import {
  getTourismStatusBadge,
  formatTourismDate,
  formatTourismDateTime,
  readFileAsAttachment
} from './tourismHelpers';
import {
  Plane,
  Building2,
  Stethoscope,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Scale,
  MapPin,
  Bed,
  AlertCircle,
  Search,
  Paperclip,
  Send,
  XCircle,
  Clock,
  Eye,
  FileText
} from 'lucide-react';

export default function PatientMedicalTourismPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Discovery search filter
  const [discoverySearch, setDiscoverySearch] = useState('');

  // Request Form State
  const [recipientMode, setRecipientMode] = useState('BOTH'); // HOSPITAL, DOCTOR, BOTH
  const [hospitalId, setHospitalId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [treatmentName, setTreatmentName] = useState('');
  const [medicalCondition, setMedicalCondition] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [originCountry, setOriginCountry] = useState('');
  const [expectedArrivalDate, setExpectedArrivalDate] = useState('');
  const [minimumBudget, setMinimumBudget] = useState('');
  const [maximumBudget, setMaximumBudget] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [airportAssistanceRequired, setAirportAssistanceRequired] = useState(true);
  const [accommodationRequired, setAccommodationRequired] = useState(true);
  const [localTransportRequired, setLocalTransportRequired] = useState(true);
  const [languageAssistanceRequired, setLanguageAssistanceRequired] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  // Request Details & Actions Modal
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [infoResponseText, setInfoResponseText] = useState('');
  const [infoAttachment, setInfoAttachment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [hospData, docData] = await Promise.all([
        api.searchHospitals().catch(() => []),
        api.searchDoctors().catch(() => [])
      ]);
      setHospitals(Array.isArray(hospData) ? hospData : []);
      setDoctors(Array.isArray(docData) ? docData : []);

      if (user) {
        const reqData = await api.getMyTourismRequests().catch(() => []);
        setMyRequests(Array.isArray(reqData) ? reqData : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const refreshLive = useCallback(async () => {
    if (!user) return;
    try {
      const reqData = await api.getMyTourismRequests().catch(() => null);
      if (Array.isArray(reqData)) {
        setMyRequests(reqData);
      }
      if (selectedRequest?.id) {
        const detail = await api.getTourismRequestDetails(selectedRequest.id).catch(() => null);
        if (detail) setSelectedRequest(detail);
      }
    } catch {}
  }, [user, selectedRequest?.id]);

  useRealtimeRefresh('TOURISM_UPDATED', refreshLive, Boolean(user));

  const filteredDoctorsForSelect = recipientMode === 'BOTH' && hospitalId
    ? doctors.filter(d => String(d.hospitalId) === String(hospitalId))
    : doctors;

  const openDetails = async (id) => {
    setLoadingDetails(true);
    setError('');
    try {
      const full = await api.getTourismRequestDetails(id);
      setSelectedRequest(full);
      setInfoResponseText('');
      setInfoAttachment(null);
    } catch (err) {
      setError(err.message || 'Unable to load request details.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleFileAttach = async (e, isResponse = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const att = await readFileAsAttachment(file);
      if (isResponse) {
        setInfoAttachment(att);
      } else {
        setPendingAttachments(prev => [...prev, att]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in as a Patient to submit a medical tourism request.');
      return;
    }

    const resolvedHospId = recipientMode === 'DOCTOR' ? null : (hospitalId ? parseInt(hospitalId, 10) : null);
    const resolvedDocId = recipientMode === 'HOSPITAL' ? null : (doctorId ? parseInt(doctorId, 10) : null);

    if (!resolvedHospId && !resolvedDocId) {
      setError('Please select a target hospital, specialist doctor, or both.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      const created = await api.createTourismRequest({
        hospitalId: resolvedHospId,
        doctorId: resolvedDocId,
        treatmentName: treatmentName.trim(),
        medicalCondition: medicalCondition.trim(),
        preferredLocation: preferredLocation.trim(),
        originCountry: originCountry.trim(),
        preferredDate: preferredDate || null,
        expectedArrivalDate: expectedArrivalDate || null,
        minimumBudget: minimumBudget ? parseFloat(minimumBudget) : null,
        maximumBudget: maximumBudget ? parseFloat(maximumBudget) : null,
        patientType: 'International',
        additionalRequirements: additionalRequirements.trim(),
        accommodationRequired,
        airportAssistanceRequired,
        localTransportRequired,
        languageAssistanceRequired,
        initialAttachments: pendingAttachments
      });

      setSuccessMsg(`Medical tourism request #${created.id} submitted successfully.`);
      setTreatmentName('');
      setMedicalCondition('');
      setPreferredLocation('');
      setOriginCountry('');
      setPreferredDate('');
      setExpectedArrivalDate('');
      setMinimumBudget('');
      setMaximumBudget('');
      setAdditionalRequirements('');
      setPendingAttachments([]);

      const updated = await api.getMyTourismRequests().catch(() => []);
      setMyRequests(Array.isArray(updated) ? updated : []);
      setActiveTab('requests');
    } catch (err) {
      setError(err.message || 'Failed to submit medical tourism request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespondToInfo = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.respondTourismInfoRequest(selectedRequest.id, {
        response: infoResponseText.trim(),
        attachment: infoAttachment
      });
      setSelectedRequest(updated);
      setInfoResponseText('');
      setInfoAttachment(null);
      setSuccessMsg('Additional information submitted to care team.');
      const list = await api.getMyTourismRequests().catch(() => []);
      setMyRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || 'Failed to submit response.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    if (!selectedRequest) return;
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.cancelTourismRequest(selectedRequest.id, cancelReason);
      setSelectedRequest(updated);
      setShowCancelModal(false);
      setCancelReason('');
      setSuccessMsg(`Request #${updated.id} has been cancelled.`);
      const list = await api.getMyTourismRequests().catch(() => []);
      setMyRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || 'Failed to cancel request.');
      setShowCancelModal(false);
    } finally {
      setActionLoading(false);
    }
  };

  const startRequestWithSelection = (hId, dId) => {
    if (hId && dId) {
      setRecipientMode('BOTH');
      setHospitalId(String(hId));
      setDoctorId(String(dId));
    } else if (hId) {
      setRecipientMode('HOSPITAL');
      setHospitalId(String(hId));
      setDoctorId('');
    } else if (dId) {
      setRecipientMode('DOCTOR');
      setHospitalId('');
      setDoctorId(String(dId));
    }
    setActiveTab('submit');
  };

  const q = discoverySearch.trim().toLowerCase();
  const visibleHospitals = hospitals.filter(h =>
    !q ||
    (h.hospitalName || '').toLowerCase().includes(q) ||
    (h.city || '').toLowerCase().includes(q) ||
    (h.hospitalType || '').toLowerCase().includes(q)
  );
  const visibleDoctors = doctors.filter(d =>
    !q ||
    (d.fullName || '').toLowerCase().includes(q) ||
    (d.specialization || '').toLowerCase().includes(q) ||
    (d.hospitalName || '').toLowerCase().includes(q)
  );

  const canCancel = selectedRequest && ['PENDING', 'UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(selectedRequest.status);

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Patient Workspace' }, { label: 'Medical Tourism' }]}
        title="International Medical Tourism"
        subtitle="Discover accredited hospitals & specialists, submit care inquiries, and track approvals end-to-end."
        actions={
          user ? (
            <>
              <Link to="/hospitals/compare" className="btn btn-secondary">
                <Scale size={16} />
                <span>Compare Hospitals</span>
              </Link>
              <button type="button" onClick={() => setActiveTab('submit')} className="btn btn-primary">
                <Plane size={16} />
                <span>New Request</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Sign In to Request Care</Link>
          )
        }
      />

      {successMsg && <div className="hs-alert hs-alert-success">{successMsg}</div>}
      {error && (
        <div className="hs-alert hs-alert-error">
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="hs-tabs">
        <button type="button" className={`hs-tab${activeTab === 'overview' ? ' active' : ''}`} onClick={() => setActiveTab('overview')}>
          <Globe size={15} /> Overview & Discovery
        </button>
        <button type="button" className={`hs-tab${activeTab === 'submit' ? ' active' : ''}`} onClick={() => setActiveTab('submit')}>
          <Send size={15} /> Submit Request
        </button>
        <button type="button" className={`hs-tab${activeTab === 'requests' ? ' active' : ''}`} onClick={() => setActiveTab('requests')}>
          <Clock size={15} /> My Requests ({myRequests.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & DISCOVERY */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="hero-gradient">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
              <div style={{ maxWidth: '640px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.15)', padding: '0.28rem 0.72rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                  <Globe size={13} /> Global Healthcare Concierge
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.45rem' }}>
                  Plan International Treatment with Direct Hospital & Specialist Review
                </h2>
                <p style={{ opacity: 0.9, fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Address inquiries directly to an accredited hospital, a specialist physician, or both. Track real-time medical review decisions, upload diagnostic records, and coordinate travel logistics.
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button type="button" onClick={() => setActiveTab('submit')} className="btn" style={{ background: '#FFFFFF', color: 'var(--primary-800)' }}>
                  <Plane size={15} /> Start Care Inquiry
                </button>
                {user && (
                  <Link to="/hospitals/compare" className="btn" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.28)' }}>
                    <Scale size={15} /> Compare Hospitals
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div className="input-icon-wrap" style={{ flex: 1, minWidth: '240px' }}>
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Search partner hospitals, cities, or specialist doctors..."
                value={discoverySearch}
                onChange={(e) => setDiscoverySearch(e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {visibleHospitals.length} Hospitals • {visibleDoctors.length} Specialists
            </div>
          </div>

          {/* Hospitals */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Building2 size={18} color="var(--color-primary)" /> Accredited Partner Hospitals
              </h3>
              <Link to="/hospitals" className="btn btn-ghost btn-sm">Full Directory</Link>
            </div>
            {loading ? (
              <div className="skeleton-loading" style={{ height: '140px' }} />
            ) : (
              <div className="grid-cols-3">
                {visibleHospitals.map((h) => (
                  <div key={h.id} style={{ padding: '1.1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.4rem' }}>
                        <span className="badge badge-primary">{h.hospitalType}</span>
                        {h.verificationStatus === 'VERIFIED' && (
                          <span className="badge badge-success"><ShieldCheck size={11} /> Verified</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.25rem' }}>{h.hospitalName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={13} color="var(--color-primary)" /> {h.city}, {h.state}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-success)', fontWeight: 600, marginTop: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Bed size={13} /> {h.availableBeds ?? 0} available beds ({h.icuBeds ?? 0} ICU)
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <Link to={`/hospitals/${h.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Details</Link>
                      <button type="button" onClick={() => startRequestWithSelection(h.id, null)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                        Request Care
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Specialists */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Stethoscope size={18} color="var(--color-success)" /> Specialist Physicians
              </h3>
              <Link to="/doctors" className="btn btn-ghost btn-sm">All Doctors</Link>
            </div>
            <div className="grid-cols-3">
              {visibleDoctors.map((d) => (
                <div key={d.id} style={{ padding: '1.1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.4rem' }}>
                      <span className="badge badge-indigo">{d.specialization}</span>
                      <span className="tabular-nums" style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-primary)' }}>
                        ${d.consultationFee ?? 0}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{d.fullName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {d.qualification} • {d.experienceYears ?? 8} yrs exp
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                      {d.hospitalName || 'Partner Center'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/doctors/${d.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Profile</Link>
                    <button type="button" onClick={() => startRequestWithSelection(d.hospitalId, d.id)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      Consult
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBMIT REQUEST */}
      {activeTab === 'submit' && (
        <div className="card" style={{ maxWidth: '860px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.3rem' }}>Submit Medical Tourism Inquiry</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Choose whether to address your inquiry to a hospital, an individual specialist, or both together.
          </p>

          {/* Recipient Mode Toggle */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.45rem' }}>Inquiry Recipient</label>
            <div className="hs-pill-group">
              {[
                { id: 'BOTH', label: 'Hospital + Preferred Doctor' },
                { id: 'HOSPITAL', label: 'Specific Hospital Only' },
                { id: 'DOCTOR', label: 'Specific Doctor Only' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRecipientMode(m.id)}
                  className={`hs-pill${recipientMode === m.id ? ' active' : ''}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitRequest}>
            <div className="grid-cols-2" style={{ gap: '1rem' }}>
              {recipientMode !== 'DOCTOR' && (
                <div className="form-group">
                  <label className="form-label">Preferred Hospital *</label>
                  <select
                    className="form-select"
                    value={hospitalId}
                    onChange={(e) => {
                      setHospitalId(e.target.value);
                      setDoctorId('');
                    }}
                    required={recipientMode !== 'DOCTOR'}
                  >
                    <option value="">-- Select Partner Hospital --</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>{h.hospitalName} ({h.city})</option>
                    ))}
                  </select>
                </div>
              )}

              {recipientMode !== 'HOSPITAL' && (
                <div className="form-group">
                  <label className="form-label">
                    Preferred Doctor {recipientMode === 'DOCTOR' ? '*' : '(Optional)'}
                  </label>
                  <select
                    className="form-select"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required={recipientMode === 'DOCTOR'}
                  >
                    <option value="">-- Select Specialist --</option>
                    {filteredDoctorsForSelect.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.fullName} — {d.specialization} ({d.hospitalName || 'Independent'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid-cols-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Treatment Required *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Minimally Invasive Cardiac Valve Repair"
                  value={treatmentName}
                  onChange={(e) => setTreatmentName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Destination / City</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Pune, Mumbai"
                  value={preferredLocation}
                  onChange={(e) => setPreferredLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Medical Condition / Reason for Consultation *</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Describe symptoms, diagnosis history, or clinical questions..."
                value={medicalCondition}
                onChange={(e) => setMedicalCondition(e.target.value)}
                required
              />
            </div>

            <div className="grid-cols-3" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Travel Origin Country *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. UAE, UK, Kenya"
                  value={originCountry}
                  onChange={(e) => setOriginCountry(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Arrival Date</label>
                <input
                  type="date"
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                  value={expectedArrivalDate}
                  onChange={(e) => setExpectedArrivalDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Treatment Date</label>
                <input
                  type="date"
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-cols-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Min Budget (USD)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="5000"
                  value={minimumBudget}
                  onChange={(e) => setMinimumBudget(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max Budget (USD)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="25000"
                  value={maximumBudget}
                  onChange={(e) => setMaximumBudget(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Medical Information & Notes</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Medications, allergies, prior imaging, or visa letter requirements..."
                value={additionalRequirements}
                onChange={(e) => setAdditionalRequirements(e.target.value)}
              />
            </div>

            {/* Document Attachment */}
            <div className="form-group">
              <label className="form-label">Medical Document Attachments (Optional, max 2 MB per file)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Paperclip size={14} /> Attach Report / Scan
                  <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={(e) => handleFileAttach(e, false)} style={{ display: 'none' }} />
                </label>
                {pendingAttachments.map((att, idx) => (
                  <span key={idx} className="badge badge-primary">
                    {att.fileName}
                    <button
                      type="button"
                      onClick={() => setPendingAttachments(prev => prev.filter((_, i) => i !== idx))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', marginLeft: '4px' }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Logistics Checkboxes */}
            <div style={{ padding: '0.95rem 1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.6rem' }}>
              {[
                { label: 'Airport Pickup Assistance', state: airportAssistanceRequired, setter: setAirportAssistanceRequired },
                { label: 'Accommodation Coordination', state: accommodationRequired, setter: setAccommodationRequired },
                { label: 'Local Medical Transit', state: localTransportRequired, setter: setLocalTransportRequired },
                { label: 'Language Interpreter', state: languageAssistanceRequired, setter: setLanguageAssistanceRequired }
              ].map((opt, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={opt.state} onChange={(e) => opt.setter(e.target.checked)} style={{ accentColor: 'var(--color-primary)' }} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
              <Send size={16} />
              <span>{submitting ? 'Submitting Inquiry...' : 'Submit Medical Tourism Request'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MY REQUESTS */}
      {activeTab === 'requests' && (
        <div>
          {!user ? (
            <EmptyState
              icon={Plane}
              title="Sign in to view your inquiries"
              description="Track hospital and specialist decisions, respond to information requests, and monitor status history."
              action={<Link to="/login" className="btn btn-primary">Sign In</Link>}
            />
          ) : myRequests.length === 0 ? (
            <EmptyState
              icon={Plane}
              title="No medical tourism requests yet"
              description="Submit an international care inquiry to connect with accredited hospitals and specialists."
              action={<button type="button" onClick={() => setActiveTab('submit')} className="btn btn-primary">Submit Request</button>}
            />
          ) : (
            <div className="split-grid">
              {/* Left: Request Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {myRequests.map((req) => {
                  const isSelected = selectedRequest?.id === req.id;
                  return (
                    <div
                      key={req.id}
                      onClick={() => openDetails(req.id)}
                      className="card card-interactive"
                      style={{
                        cursor: 'pointer',
                        border: isSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--border-color)',
                        background: isSelected ? 'var(--primary-50)' : 'var(--bg-surface)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <div>
                          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>REQUEST #{req.id}</div>
                          <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{req.treatmentName}</h4>
                        </div>
                        <span className={`badge ${getTourismStatusBadge(req.status)}`}>{req.status}</span>
                      </div>

                      <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem', marginBottom: '0.75rem' }}>
                        {req.hospitalName && <span>Hospital: <strong style={{ color: 'var(--text-primary)' }}>{req.hospitalName}</strong></span>}
                        {(req.assignedDoctorName || req.doctorName) && (
                          <span>Specialist: <strong style={{ color: 'var(--text-primary)' }}>{req.assignedDoctorName || req.doctorName}</strong></span>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '0.65rem', borderTop: '1px solid var(--border-color)' }}>
                        <span>Submitted: {formatTourismDate(req.createdAt)}</span>
                        <span>Updated: {formatTourismDate(req.updatedAt || req.createdAt)}</span>
                        <span style={{ color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Eye size={13} /> View Timeline
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Detail & Timeline Panel */}
              <div className="card" style={{ position: 'sticky', top: 'calc(var(--header-height) + 18px)' }}>
                {loadingDetails ? (
                  <div className="skeleton-loading" style={{ height: '280px' }} />
                ) : !selectedRequest ? (
                  <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    Select a request card on the left to inspect its full lifecycle timeline, hospital/doctor decisions, and respond to inquiries.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>INQUIRY #{selectedRequest.id}</div>
                        <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{selectedRequest.treatmentName}</h3>
                      </div>
                      <span className={`badge ${getTourismStatusBadge(selectedRequest.status)}`}>{selectedRequest.status}</span>
                    </div>

                    {/* Decision Matrix */}
                    <div className="grid-cols-2" style={{ gap: '0.65rem' }}>
                      {selectedRequest.requiresHospitalApproval && (
                        <div style={{ padding: '0.7rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Hospital Decision</div>
                          <div style={{ fontWeight: 700, fontSize: '0.86rem', marginTop: '2px' }}>{selectedRequest.hospitalDecision}</div>
                          {selectedRequest.hospitalName && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{selectedRequest.hospitalName}</div>}
                        </div>
                      )}
                      {selectedRequest.requiresDoctorApproval && (
                        <div style={{ padding: '0.7rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Doctor Decision</div>
                          <div style={{ fontWeight: 700, fontSize: '0.86rem', marginTop: '2px' }}>{selectedRequest.doctorDecision}</div>
                          {(selectedRequest.assignedDoctorName || selectedRequest.doctorName) && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {selectedRequest.assignedDoctorName || selectedRequest.doctorName}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Acceptance / Rejection / Info Reasons */}
                    {selectedRequest.hospitalRejectionReason && (
                      <div className="hs-alert hs-alert-error" style={{ marginBottom: 0 }}>
                        <div><strong>Hospital Rejection Reason:</strong> {selectedRequest.hospitalRejectionReason}</div>
                      </div>
                    )}
                    {selectedRequest.doctorDeclineReason && (
                      <div className="hs-alert hs-alert-error" style={{ marginBottom: 0 }}>
                        <div><strong>Doctor Decline Reason:</strong> {selectedRequest.doctorDeclineReason}</div>
                      </div>
                    )}
                    {selectedRequest.preliminaryConsultationInfo && (
                      <div className="hs-alert hs-alert-success" style={{ marginBottom: 0 }}>
                        <div><strong>Hospital Consultation Info:</strong> {selectedRequest.preliminaryConsultationInfo}</div>
                      </div>
                    )}
                    {(selectedRequest.proposedConsultationDate || selectedRequest.doctorAvailabilityNotes) && (
                      <div className="hs-alert hs-alert-info" style={{ marginBottom: 0 }}>
                        <div>
                          <strong>Doctor Availability Proposal:</strong>{' '}
                          {selectedRequest.proposedConsultationDate || ''} {selectedRequest.proposedConsultationTime || ''}{' '}
                          {selectedRequest.doctorAvailabilityNotes ? `— ${selectedRequest.doctorAvailabilityNotes}` : ''}
                        </div>
                      </div>
                    )}

                    {/* Additional Information Request & Patient Response Form */}
                    {selectedRequest.status === 'ADDITIONAL_INFORMATION_REQUIRED' && (
                      <form onSubmit={handleRespondToInfo} style={{ padding: '1rem', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#92400E', marginBottom: '0.35rem' }}>
                          Information Requested
                        </div>
                        <p style={{ fontSize: '0.84rem', color: '#78350F', marginBottom: '0.75rem' }}>
                          {selectedRequest.additionalInfoRequest}
                        </p>
                        <textarea
                          rows={2}
                          className="form-textarea"
                          placeholder="Provide the requested clinical details..."
                          value={infoResponseText}
                          onChange={(e) => setInfoResponseText(e.target.value)}
                          style={{ marginBottom: '0.65rem' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                            <Paperclip size={13} /> {infoAttachment ? infoAttachment.fileName : 'Attach Document'}
                            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={(e) => handleFileAttach(e, true)} style={{ display: 'none' }} />
                          </label>
                          <button type="submit" className="btn btn-primary btn-sm" disabled={actionLoading}>
                            {actionLoading ? 'Sending...' : 'Submit Information'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Attachments */}
                    {selectedRequest.attachments?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                          Attached Documents
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                          {selectedRequest.attachments.map((att) => (
                            <a
                              key={att.id}
                              href={att.fileData}
                              download={att.fileName}
                              className="badge badge-neutral"
                              style={{ padding: '0.35rem 0.65rem' }}
                            >
                              <FileText size={12} /> {att.fileName}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Timeline */}
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
                        Request Lifecycle Timeline
                      </div>
                      {selectedRequest.history?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', borderLeft: '2px solid var(--primary-200)', paddingLeft: '0.9rem' }}>
                          {selectedRequest.history.map((h) => (
                            <div key={h.id} style={{ fontSize: '0.82rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                                <strong style={{ color: 'var(--text-primary)' }}>{h.action.replace(/_/g, ' ')}</strong>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatTourismDateTime(h.createdAt)}</span>
                              </div>
                              <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                                {h.actorName} ({h.actorRole}) {h.toStatus ? `→ ${h.toStatus}` : ''}
                              </div>
                              {h.note && <div style={{ color: 'var(--text-primary)', marginTop: '2px' }}>{h.note}</div>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No transition logs recorded yet.</p>
                      )}
                    </div>

                    {/* Cancel Action */}
                    {canCancel && (
                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                        <button
                          type="button"
                          onClick={() => setShowCancelModal(true)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--color-danger)', borderColor: '#FECACA' }}
                        >
                          <XCircle size={14} /> Cancel Pending Request
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Medical Tourism Request"
        subtitle={selectedRequest ? `Inquiry #${selectedRequest.id} — ${selectedRequest.treatmentName}` : ''}
      >
        <div className="form-group">
          <label className="form-label">Reason for Cancellation (Optional)</label>
          <textarea
            rows={3}
            className="form-textarea"
            placeholder="Optional note for the hospital or doctor..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => setShowCancelModal(false)}>Keep Request</button>
          <button type="button" className="btn btn-danger" disabled={actionLoading} onClick={handleCancelRequest}>
            {actionLoading ? 'Cancelling...' : 'Confirm Cancel'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

