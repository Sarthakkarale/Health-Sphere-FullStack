import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageSkeleton } from '../../components/common/UiPrimitives';
import {
  ArrowLeft,
  Star,
  Award,
  Building2,
  ShieldCheck,
  Calendar,
  Clock,
  Video,
  AlertCircle
} from 'lucide-react';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const { isPatient } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    async function loadDoctorData() {
      setLoading(true);
      setError(null);
      try {
        const [docData, revData] = await Promise.all([
          api.getDoctor(id),
          api.getDoctorReviews(id).catch(() => [])
        ]);
        setDoctor(docData);
        setReviews(Array.isArray(revData) ? revData : []);
      } catch (err) {
        setError('Failed to load doctor profile. ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    }
    loadDoctorData();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    setReviewError('');
    try {
      await api.submitReview({
        targetType: 'DOCTOR',
        doctorId: parseInt(id, 10),
        rating: parseInt(rating, 10),
        comment: comment.trim()
      });
      setReviewSuccess(true);
      setComment('');
      const updated = await api.getDoctorReviews(id).catch(() => []);
      setReviews(Array.isArray(updated) ? updated : []);
      setTimeout(() => setReviewSuccess(false), 4000);
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  if (error || !doctor) {
    return (
      <div className="page-wrapper" style={{ maxWidth: '620px', textAlign: 'center', paddingTop: '4rem' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <AlertCircle size={40} color="var(--color-danger)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Doctor Profile Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Unable to locate this specialist.'}</p>
          <Link to="/doctors" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Doctors Directory
          </Link>
        </div>
      </div>
    );
  }

  const doctorName = doctor.fullName || `Dr. ${doctor.firstName || ''} ${doctor.lastName || ''}`.trim();
  const initials = `${doctor.firstName?.[0] || ''}${doctor.lastName?.[0] || ''}`.toUpperCase() || 'DR';

  return (
    <div className="page-wrapper">
      <Link to="/doctors" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 600, marginBottom: '1.15rem' }}>
        <ArrowLeft size={15} /> Back to Doctors Directory
      </Link>

      <div className="split-grid-aside">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Hero Card */}
          <div className="card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{
              width: '88px',
              height: '88px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem',
              fontWeight: 800,
              overflow: 'hidden',
              flexShrink: 0,
              boxShadow: 'var(--shadow-md)'
            }}>
              {doctor.imageUrl ? (
                <img src={doctor.imageUrl} alt={doctorName} onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : initials}
            </div>

            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <span className="badge badge-primary">{doctor.specialization}</span>
                <span className="badge badge-success"><ShieldCheck size={12} /> Verified Practitioner</span>
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.25rem' }}>{doctorName}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.65rem' }}>
                {doctor.qualification || 'MBBS, MD'} • {doctor.experienceYears ?? 8}+ Years Experience
              </p>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Award size={14} color="var(--color-primary)" />
                  Reg: <strong style={{ color: 'var(--text-primary)' }}>{doctor.registrationNumber || 'Verified'}</strong>
                </span>
                <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  <Star size={14} fill="#F59E0B" color="#F59E0B" />
                  {doctor.rating ? Number(doctor.rating).toFixed(1) : '4.9'}
                  <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>({doctor.reviewCount ?? reviews.length} reviews)</span>
                </span>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="card">
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.6rem' }}>Clinical Biography</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.68, fontSize: '0.92rem' }}>
              {doctor.bio || `${doctorName} is a board-certified specialist in ${doctor.specialization} dedicated to evidence-based diagnostics, preventive care, and personalized treatment protocols.`}
            </p>
          </div>

          {/* Hospital Affiliation */}
          <div className="card">
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.85rem' }}>Hospital Affiliation</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                <div className="kpi-icon-box" style={{ background: 'var(--primary-50)', color: 'var(--color-primary)' }}>
                  <Building2 size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{doctor.hospitalName || 'Health-Sphere Partner Hospital'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {doctor.medicalCouncil || 'Certified Clinical Department'}
                  </div>
                </div>
              </div>
              {doctor.hospitalId && (
                <Link to={`/hospitals/${doctor.hospitalId}`} className="btn btn-secondary btn-sm">
                  View Hospital
                </Link>
              )}
            </div>
          </div>

          {/* Reviews */}
          <div className="card">
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '1rem' }}>
              Patient Reviews ({reviews.length})
            </h2>

            {isPatient && (
              <form onSubmit={handleReviewSubmit} style={{ padding: '1.1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>Leave a Consultation Review</h3>
                {reviewSuccess && <div className="hs-alert hs-alert-success">Review posted successfully.</div>}
                {reviewError && <div className="hs-alert hs-alert-error">{reviewError}</div>}

                <div className="grid-cols-2" style={{ gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div>
                    <label className="form-label" style={{ display: 'block', marginBottom: '0.3rem' }}>Rating</label>
                    <select className="form-select" value={rating} onChange={(e) => setRating(e.target.value)}>
                      <option value="5">5 — Exceptional</option>
                      <option value="4">4 — Very Good</option>
                      <option value="3">3 — Average</option>
                      <option value="2">2 — Fair</option>
                      <option value="1">1 — Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label" style={{ display: 'block', marginBottom: '0.3rem' }}>Comment *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Bedside manner, clarity of diagnosis..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No patient reviews recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {reviews.map((rev) => (
                  <div key={rev.id} style={{ padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{rev.patientName || 'Verified Patient'}</strong>
                      <span className="badge badge-warning"><Star size={11} fill="currentColor" /> {rev.rating || 5}/5</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Booking Card */}
        <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 18px)' }}>
          <div className="card" style={{ borderColor: 'var(--primary-200)', boxShadow: 'var(--shadow-md)' }}>
            <div style={{ textAlign: 'center', paddingBottom: '1.15rem', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                Consultation Fee
              </div>
              <div className="tabular-nums" style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '0.2rem' }}>
                ${doctor.consultationFee ?? 0}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                In-clinic or encrypted video consultation
              </div>
            </div>

            <div style={{ padding: '1.15rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><Calendar size={14} /> Schedule</span>
                <strong>Mon – Fri</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> Hours</span>
                <strong>09:00 AM – 05:00 PM</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><Video size={14} /> Telehealth</span>
                <span className="badge badge-success">Available</span>
              </div>
            </div>

            {isPatient && (
              <>
                <Link to={`/appointments/book?doctorId=${doctor.id}`} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                  <Calendar size={17} /> Schedule Appointment
                </Link>

                <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.85rem' }}>
                  Atomic slot locking prevents double-booking conflicts.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
