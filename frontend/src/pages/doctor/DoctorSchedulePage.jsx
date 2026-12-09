import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, PageSkeleton } from '../../components/common/UiPrimitives';
import { Clock, DollarSign, MapPin, Save } from 'lucide-react';

export default function DoctorSchedulePage() {
  const [avail, setAvail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadAvail() {
      try {
        const res = await api.getDoctorAvailability();
        setAvail(res);
      } catch (err) {
        setError(err.message || 'Failed to load availability');
      } finally {
        setLoading(false);
      }
    }
    loadAvail();
  }, []);

  const handleDayToggle = (day) => {
    setAvail(prev => ({ ...prev, [`${day}Enabled`]: !prev[`${day}Enabled`] }));
  };

  const handleTimeChange = (day, type, val) => {
    setAvail(prev => ({ ...prev, [`${day}${type}`]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateDoctorAvailability(avail);
      setAvail(updated);
      setSuccess('Consultation schedule & fee successfully updated.');
    } catch (err) {
      setError(err.message || 'Failed to update schedule');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton cards={2} blocks={2} />;
  }

  const days = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' },
  ];

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor', to: '/doctor/dashboard' }, { label: 'Availability & Schedule' }]}
        title="Consultation Availability & Fees"
        subtitle="Configure weekly practice hours, consultation fees, and telehealth options for patient booking."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      <form onSubmit={handleSave} className="split-grid">
        {/* Weekly Hours */}
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} color="var(--color-primary)" />
            <span>Weekly Practice Hours</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {days.map(d => {
              const isEnabled = avail?.[`${d.key}Enabled`];
              return (
                <div key={d.key} style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: isEnabled ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  opacity: isEnabled ? 1 : 0.68
                }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '130px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={isEnabled || false}
                      onChange={() => handleDayToggle(d.key)}
                      style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px' }}
                    />
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{d.label}</span>
                  </label>

                  {isEnabled ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="time"
                        className="form-input"
                        style={{ padding: '0.35rem 0.5rem', width: '125px' }}
                        value={avail?.[`${d.key}Start`] || '09:00'}
                        onChange={e => handleTimeChange(d.key, 'Start', e.target.value)}
                      />
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>to</span>
                      <input
                        type="time"
                        className="form-input"
                        style={{ padding: '0.35rem 0.5rem', width: '125px' }}
                        value={avail?.[`${d.key}End`] || '17:00'}
                        onChange={e => handleTimeChange(d.key, 'End', e.target.value)}
                      />
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      Day Off
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Practice Fees & Clinic Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <DollarSign size={18} color="var(--color-success)" />
              <span>Consultation Fee & Modes</span>
            </h3>

            <div className="form-group">
              <label className="form-label">Per Session Consultation Fee ($ USD)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={avail?.consultationFee ?? 600}
                onChange={e => setAvail({ ...avail, consultationFee: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={avail?.inClinicAvailable ?? true}
                  onChange={e => setAvail({ ...avail, inClinicAvailable: e.target.checked })}
                  style={{ accentColor: 'var(--color-primary)' }}
                />
                <span>Enable In-Clinic In-Person Consultations</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={avail?.videoConsultationAvailable ?? true}
                  onChange={e => setAvail({ ...avail, videoConsultationAvailable: e.target.checked })}
                  style={{ accentColor: 'var(--color-primary)' }}
                />
                <span>Enable Telehealth Video Consultations</span>
              </label>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="var(--color-primary)" />
              <span>Clinic Information</span>
            </h3>

            <div className="form-group">
              <label className="form-label">Clinic / Suite Name</label>
              <input
                type="text"
                className="form-input"
                value={avail?.clinicName || ''}
                onChange={e => setAvail({ ...avail, clinicName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea
                className="form-textarea"
                rows={2}
                value={avail?.clinicAddress || ''}
                onChange={e => setAvail({ ...avail, clinicAddress: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving Schedule...' : 'Save All Changes'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
