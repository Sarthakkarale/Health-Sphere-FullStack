import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageSkeleton } from '../../components/common/UiPrimitives';
import {
  ArrowLeft,
  MapPin,
  Star,
  Bed,
  Phone,
  Mail,
  ShieldCheck,
  Ambulance,
  Calendar,
  Building2,
  Stethoscope,
  MessageSquare,
  Plane,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function HospitalDetailsPage() {
  const { id } = useParams();
  const { isPatient } = useAuth();

  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadHospitalData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [hospData, docData, revData] = await Promise.all([
        api.getHospital(id),
        api.searchDoctors('', '', id).catch(() => []),
        api.getHospitalReviews(id).catch(() => [])
      ]);
      setHospital(hospData);
      setDoctors(Array.isArray(docData) ? docData : []);
      setReviews(Array.isArray(revData) ? revData : []);
    } catch (err) {
      if (!silent) setError('Failed to load hospital details. ' + (err.message || ''));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHospitalData(false);
  }, [loadHospitalData]);

  useRealtimeRefresh('BED_UPDATED', (evt) => {
    if (!evt?.hospitalId || String(evt.hospitalId) === String(id)) {
      loadHospitalData(true);
    }
  });

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    setReviewError('');
    try {
      await api.submitReview({
        targetType: 'HOSPITAL',
        hospitalId: parseInt(id, 10),
        rating: parseInt(rating, 10),
        comment: comment.trim()
      });
      setReviewSuccess(true);
      setComment('');
      const updatedReviews = await api.getHospitalReviews(id).catch(() => []);
      setReviews(Array.isArray(updatedReviews) ? updatedReviews : []);
      setTimeout(() => setReviewSuccess(false), 4000);
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  if (error || !hospital) {
    return (
      <div className="page-wrapper" style={{ maxWidth: '640px', textAlign: 'center', paddingTop: '4rem' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <AlertCircle size={40} color="var(--color-danger)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Hospital Profile Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Unable to locate this institution.'}</p>
          <Link to="/hospitals" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Hospital Directory
          </Link>
        </div>
      </div>
    );
  }

  const name = hospital.hospitalName || hospital.name || 'Medical Center';
  const type = hospital.hospitalType || hospital.facilityType || 'Multi-Specialty';
  const ratingVal = hospital.rating ? Number(hospital.rating).toFixed(1) : '4.8';
  const totalReviews = hospital.reviewCount ?? reviews.length ?? 0;
  const departments = Array.isArray(hospital.departments) ? hospital.departments : [];

  return (
    <div className="page-wrapper">
      <Link to="/hospitals" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 600, marginBottom: '1.15rem' }}>
        <ArrowLeft size={15} /> Back to Hospitals
      </Link>

      {/* Hero Card */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '1.5rem' }}>
        {hospital.imageUrl && (
          <div style={{ height: '220px', position: 'relative', overflow: 'hidden' }}>
            <img src={hospital.imageUrl} alt={name} onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(23,32,51,0.1) 0%, rgba(23,32,51,0.72) 100%)' }} />
          </div>
        )}

        <div style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                <span className="badge badge-primary">{type}</span>
                {hospital.verificationStatus === 'VERIFIED' && (
                  <span className="badge badge-success"><ShieldCheck size={12} /> Verified Institution</span>
                )}
                {hospital.emergencyServices24x7 && (
                  <span className="badge badge-danger"><Ambulance size={12} /> 24/7 Emergency & Trauma</span>
                )}
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.35rem' }}>{name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={15} color="var(--color-primary)" />
                <span>{[hospital.address, hospital.city, hospital.state, hospital.pincode].filter(Boolean).join(', ')}</span>
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.6rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                <Star size={20} fill="#F59E0B" color="#F59E0B" />
                <span className="tabular-nums">{ratingVal}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-secondary)' }}>({totalReviews} reviews)</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {isPatient && (
                  <>
                    <Link to={`/hospitals/compare?ids=${hospital.id}`} className="btn btn-secondary btn-sm">
                      Compare
                    </Link>
                    <Link to="/appointments/book" className="btn btn-primary btn-sm">
                      <Calendar size={14} /> Book Appointment
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Capacity & Contact Highlights */}
          <div className="grid-cols-4" style={{ marginTop: '1.5rem', paddingTop: '1.35rem', borderTop: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Capacity</div>
              <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.2rem' }}>{hospital.totalBeds ?? 0} Beds</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Live Vacant Beds</div>
              <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-success)', marginTop: '0.2rem' }}>{hospital.availableBeds ?? 0} Available</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>ICU Capacity</div>
              <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-primary)', marginTop: '0.2rem' }}>{hospital.icuBeds ?? 0} ICU Beds</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Emergency Line</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-danger)', marginTop: '0.2rem' }}>{hospital.emergencyPhone || hospital.contact || '108'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="hs-tabs">
        {[
          { key: 'overview', label: 'Overview', icon: Building2 },
          { key: 'departments', label: `Departments (${departments.length})`, icon: Bed },
          { key: 'doctors', label: `Specialists (${doctors.length})`, icon: Stethoscope },
          { key: 'reviews', label: `Reviews (${reviews.length})`, icon: MessageSquare }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`hs-tab${activeTab === tab.key ? ' active' : ''}`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="split-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.65rem' }}>Institution Profile</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                {name} is a registered {type.toLowerCase()} healthcare facility in {[hospital.city, hospital.state].filter(Boolean).join(', ')} (Reg. No: {hospital.registrationNumber || 'Verified'}). Equipped with {hospital.totalBeds ?? 0} inpatient beds, {hospital.icuBeds ?? 0} dedicated ICU beds, and integrated digital scheduling.
              </p>
            </div>

            <div className="card">
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '1rem' }}>Clinical Capabilities</h3>
              <div className="grid-cols-2" style={{ gap: '0.75rem' }}>
                {[
                  { label: '24/7 Emergency & Trauma Unit', active: hospital.emergencyServices24x7 },
                  { label: 'Critical Care Ambulance Dispatch', active: hospital.ambulanceAvailable },
                  { label: 'Intensive Care & Monitoring (ICU)', active: (hospital.icuBeds || 0) > 0 },
                  { label: 'Digital Health Passport Integration', active: true }
                ].map((cap, idx) => (
                  <div key={idx} style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem' }}>
                    <CheckCircle2 size={16} color={cap.active ? 'var(--color-success)' : 'var(--text-muted)'} />
                    <span style={{ color: cap.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>{cap.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Contact & Location</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                  <MapPin size={16} color="var(--color-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{[hospital.address, hospital.city, hospital.state, hospital.pincode].filter(Boolean).join(', ')}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <Phone size={16} color="var(--color-primary)" />
                  <span>{hospital.contact || 'Not listed'}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <Mail size={16} color="var(--color-primary)" />
                  <span>{hospital.email || 'Not listed'}</span>
                </div>
              </div>
            </div>

            {isPatient && (
              <div className="card" style={{ background: 'var(--primary-50)', borderColor: 'var(--primary-200)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-800)', fontWeight: 700, marginBottom: '0.4rem' }}>
                  <Plane size={17} />
                  <span>International Medical Tourism</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--primary-900)', opacity: 0.85, marginBottom: '1rem' }}>
                  Request international care coordination, visa assistance letters, and airport transfers at this facility.
                </p>
                <Link to="/medical-tourism" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                  Request Concierge Quote
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Departments */}
      {activeTab === 'departments' && (
        <div className="card">
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '1rem' }}>Hospital Departments</h3>
          {departments.length > 0 ? (
            <div className="grid-cols-3">
              {departments.map((dept) => (
                <div key={dept.id} style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{dept.name}</h4>
                    <span className="badge badge-success">{dept.is24x7 ? '24/7' : 'Active'}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    {dept.category || 'Clinical Specialty'}
                  </p>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Lead: <strong style={{ color: 'var(--text-primary)' }}>{dept.headDoctorName || 'Department Chief'}</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No department records published for this facility yet.
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Affiliated Doctors */}
      {activeTab === 'doctors' && (
        <div className="grid-cols-3">
          {doctors.length > 0 ? (
            doctors.map((doc) => (
              <div key={doc.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '12px',
                      background: 'var(--primary-50)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}>
                      {doc.imageUrl ? (
                        <img src={doc.imageUrl} alt={doc.fullName} onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Stethoscope size={22} />
                      )}
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 700, fontSize: '0.98rem' }}>{doc.fullName}</h4>
                      <span style={{ fontSize: '0.82rem', color: 'var(--color-primary)', fontWeight: 600 }}>{doc.specialization}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {doc.qualification || 'MBBS, MD'} • {doc.experienceYears ?? 0} yrs exp • ★ {doc.rating ? Number(doc.rating).toFixed(1) : '4.9'}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)' }}>
                  <strong className="tabular-nums" style={{ fontSize: '1.05rem' }}>${doc.consultationFee ?? 0}</strong>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/doctors/${doc.id}`} className="btn btn-secondary btn-sm">Profile</Link>
                    {isPatient && (
                      <Link to={`/appointments/book?doctorId=${doc.id}`} className="btn btn-primary btn-sm">Book</Link>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2.5rem' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>No specialists are currently linked to this hospital filter.</p>
              <Link to="/doctors" className="btn btn-primary btn-sm">Browse All Specialists</Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Reviews */}
      {activeTab === 'reviews' && (
        <div className="split-grid">
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>Submit Verified Review</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.1rem' }}>
              Share feedback on facility care, wait times, and clinical staff.
            </p>

            {reviewSuccess && <div className="hs-alert hs-alert-success">Review submitted successfully.</div>}
            {reviewError && <div className="hs-alert hs-alert-error">{reviewError}</div>}

            {isPatient ? (
              <form onSubmit={handleReviewSubmit}>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <select className="form-select" value={rating} onChange={(e) => setRating(e.target.value)}>
                    <option value="5">5 — Exceptional Care</option>
                    <option value="4">4 — Very Good</option>
                    <option value="3">3 — Average Service</option>
                    <option value="2">2 — Below Expectations</option>
                    <option value="1">1 — Unsatisfactory</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Feedback *</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    placeholder="Share your clinical experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submittingReview} style={{ width: '100%' }}>
                  {submittingReview ? 'Submitting...' : 'Post Verified Review'}
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Only patient accounts can submit verified facility reviews.
                </p>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Patient Feedback ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No reviews submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {reviews.map((rev) => (
                  <div key={rev.id} style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{rev.patientName || 'Verified Patient'}</strong>
                      <span className="badge badge-warning">
                        <Star size={11} fill="currentColor" /> {rev.rating || 5}/5
                      </span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{rev.comment}</p>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
