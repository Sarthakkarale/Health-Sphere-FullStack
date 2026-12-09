import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, PageSkeleton } from '../../components/common/UiPrimitives';
import { UserCog, ShieldCheck, Star, Save } from 'lucide-react';

export default function DoctorProfilePageView() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    specialization: '',
    experienceYears: 5,
    qualification: '',
    hospitalName: '',
    consultationFee: 600,
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.getDoctorProfile()
      .then((res) => {
        setProfile(res);
        setForm({
          firstName: res.firstName || '',
          lastName: res.lastName || '',
          phone: res.phone || '',
          specialization: res.specialization || '',
          experienceYears: res.experienceYears ?? 5,
          qualification: res.qualification || '',
          hospitalName: res.hospitalName || '',
          consultationFee: res.consultationFee ?? 600,
          bio: res.bio || '',
        });
      })
      .catch((err) => setError(err.message || 'Unable to load doctor profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateDoctorProfile({
        ...form,
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
      });
      setProfile(updated);
      await refreshUser();
      setSuccess('Doctor profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update doctor profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  return (
    <div className="page-wrapper" style={{ maxWidth: '980px' }}>
      <PageHeader
        breadcrumbs={[{ label: 'Professional Account', to: '/doctor/dashboard' }, { label: 'Doctor Profile' }]}
        title="Doctor Professional Profile"
        subtitle="Update your clinical biography, consultation fee, and contact information while preserving verified medical credentials."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      <div className="split-grid-aside">
        <form onSubmit={handleSubmit} className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <UserCog size={18} color="var(--color-primary)" /> Editable Practitioner Details
          </h3>

          <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input type="text" className="form-input" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input type="text" className="form-input" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>

          <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Specialization *</label>
              <input type="text" className="form-input" required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Qualifications</label>
              <input type="text" className="form-input" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </div>
          </div>

          <div className="grid-cols-3" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="text" className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Years Experience</label>
              <input type="number" min="0" className="form-input" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Consultation Fee ($)</label>
              <input type="number" min="0" step="0.01" className="form-input" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Clinical Biography</label>
            <textarea rows={4} className="form-textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Doctor Profile'}
          </button>
        </form>

        <div className="card">
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ShieldCheck size={18} color="var(--color-success)" /> Verified Credentials
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.86rem' }}>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Verification Status</div>
              <span className={`badge ${profile?.verificationStatus === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: '0.2rem' }}>
                {profile?.verificationStatus || 'VERIFIED'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Registration Number</div>
              <strong style={{ fontFamily: 'monospace' }}>{profile?.registrationNumber || 'N/A'}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Medical Council</div>
              <strong>{profile?.medicalCouncil || 'Registered Medical Council'}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Primary Hospital Affiliation</div>
              <strong>{profile?.hospitalName || 'Independent'}</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Patient Rating</div>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                {profile?.rating ? Number(profile.rating).toFixed(1) : '4.9'} ({profile?.reviewCount ?? 0} reviews)
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
