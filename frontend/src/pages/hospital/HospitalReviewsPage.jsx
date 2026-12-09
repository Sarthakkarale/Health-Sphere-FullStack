import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, StatCard, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import { Star, MessageSquare, ShieldCheck } from 'lucide-react';

export default function HospitalReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.getHospitalOwnReviews(),
      api.getHospitalProfile().catch(() => null),
    ])
      .then(([revList, prof]) => {
        setReviews(Array.isArray(revList) ? revList : []);
        setProfile(prof);
      })
      .catch((err) => setError(err.message || 'Unable to load hospital patient reviews.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageSkeleton cards={3} blocks={1} />;
  }

  const avgRating = profile?.rating
    ? Number(profile.rating).toFixed(1)
    : reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Management', to: '/hospital/dashboard' }, { label: 'Patient Reviews' }]}
        title="Patient Reviews & Feedback"
        subtitle="Verified ratings and clinical experience reviews submitted by patients for your hospital."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      <div className="grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Average Rating"
          value={`${avgRating} / 5.0`}
          helper="Patient satisfaction score"
          icon={Star}
          tone="warning"
        />
        <StatCard
          label="Total Reviews"
          value={reviews.length}
          helper="Verified patient feedback"
          icon={MessageSquare}
          tone="primary"
        />
        <StatCard
          label="Accreditation"
          value={profile?.verificationStatus || 'VERIFIED'}
          helper={profile?.hospitalName || 'Hospital status'}
          icon={ShieldCheck}
          tone="success"
        />
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No patient reviews yet"
          description="Feedback submitted by patients on your hospital profile will appear here."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {reviews.map((rev) => (
            <div key={rev.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <div>
                  <strong style={{ fontSize: '0.98rem' }}>{rev.patientName || 'Verified Patient'}</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.6rem' }}>
                    {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
                <span className="badge badge-warning">
                  <Star size={12} fill="currentColor" /> {rev.rating || 5} / 5
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
