import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, PageSkeleton } from '../../components/common/UiPrimitives';
import { Building2, ShieldCheck, Save, Star } from 'lucide-react';

export default function HospitalSettingsPage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    hospitalName: '',
    hospitalType: 'Multi-Specialty',
    contact: '',
    emergencyPhone: '108',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    icuBeds: 0,
    ambulanceAvailable: true,
    emergencyServices24x7: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.getHospitalProfile()
      .then((res) => {
        setProfile(res);
        setForm({
          hospitalName: res.hospitalName || '',
          hospitalType: res.hospitalType || 'Multi-Specialty',
          contact: res.contact || '',
          emergencyPhone: res.emergencyPhone || '108',
          email: res.email || '',
          address: res.address || '',
          city: res.city || '',
          state: res.state || '',
          pincode: res.pincode || '',
          icuBeds: res.icuBeds ?? 0,
          ambulanceAvailable: res.ambulanceAvailable ?? true,
          emergencyServices24x7: res.emergencyServices24x7 ?? true,
        });
      })
      .catch((err) => setError(err.message || 'Unable to load hospital settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateHospitalProfile({
        ...form,
        icuBeds: Number(form.icuBeds) || 0,
      });
      setProfile(updated);
      await refreshUser();
      setSuccess('Hospital profile and operational details saved.');
    } catch (err) {
      setError(err.message || 'Failed to save hospital settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  return (
    <div className="page-wrapper" style={{ maxWidth: '1020px' }}>
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Management', to: '/hospital/dashboard' }, { label: 'Hospital Settings' }]}
        title="Hospital Profile & Settings"
        subtitle="Manage facility contact information, emergency capabilities, and operational details."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      <div className="split-grid-aside">
        <form onSubmit={handleSubmit} className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Building2 size={18} color="var(--color-primary)" /> Facility Operational Profile
          </h3>

          <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Hospital Name *</label>
              <input type="text" className="form-input" required value={form.hospitalName} onChange={(e) => setForm({ ...form, hospitalName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Facility Type</label>
              <select className="form-select" value={form.hospitalType} onChange={(e) => setForm({ ...form, hospitalType: e.target.value })}>
                <option value="General">General</option>
                <option value="Multi-Specialty">Multi-Specialty</option>
                <option value="Super-Specialty">Super-Specialty</option>
                <option value="Clinic">Clinic</option>
              </select>
            </div>
          </div>

          <div className="grid-cols-3" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input type="text" className="form-input" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Emergency Line</label>
              <input type="text" className="form-input" value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Street Address</label>
            <input type="text" className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>

          <div className="grid-cols-3" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input type="text" className="form-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input type="text" className="form-input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">ICU Beds Count</label>
              <input type="number" min="0" className="form-input" value={form.icuBeds} onChange={(e) => setForm({ ...form, icuBeds: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(form.ambulanceAvailable)}
                onChange={(e) => setForm({ ...form, ambulanceAvailable: e.target.checked })}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span>Critical Care Ambulance Available</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(form.emergencyServices24x7)}
                onChange={(e) => setForm({ ...form, emergencyServices24x7: e.target.checked })}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span>24/7 Emergency Services Active</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Hospital Settings'}
          </button>
        </form>

        <div className="card">
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ShieldCheck size={18} color="var(--color-success)" /> Verification & Capacity Lock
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
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Live Bed Inventory</div>
              <strong>{profile?.availableBeds ?? 0} Available / {profile?.totalBeds ?? 0} Total</strong>
            </div>
            <div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Hospital Rating</div>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                {profile?.rating ? Number(profile.rating).toFixed(1) : '4.6'} ({profile?.reviewCount ?? 0} reviews)
              </strong>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '0.25rem' }}>
              Accreditation status and registration numbers are governed by platform administrators and cannot be self-modified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
