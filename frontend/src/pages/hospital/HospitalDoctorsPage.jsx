import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader, EmptyState, Modal, PageSkeleton } from '../../components/common/UiPrimitives';
import { Stethoscope, Plus, Search, Star, Trash2, ShieldCheck } from 'lucide-react';

export default function HospitalDoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [affiliated, available] = await Promise.all([
        api.getHospitalDoctors(),
        api.getAvailableDoctorsForHospital().catch(() => []),
      ]);
      setDoctors(Array.isArray(affiliated) ? affiliated : []);
      const availList = Array.isArray(available) ? available : [];
      setAvailableDoctors(availList);
      if (availList.length > 0 && !selectedDoctorId) {
        setSelectedDoctorId(String(availList[0].id));
      }
    } catch (err) {
      setError(err.message || 'Failed to load hospital doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssociate = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await api.associateHospitalDoctor(selectedDoctorId);
      setShowAddModal(false);
      setSuccess('Doctor associated with your hospital.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to associate doctor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnassociate = async (doctorId, name) => {
    setError('');
    setSuccess('');
    try {
      await api.unassociateHospitalDoctor(doctorId);
      setSuccess(`${name} unlinked from your hospital roster.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to unlink doctor.');
    }
  };

  if (loading) {
    return <PageSkeleton cards={3} blocks={1} />;
  }

  const q = searchTerm.trim().toLowerCase();
  const filtered = doctors.filter((d) => {
    if (!q) return true;
    return (
      (d.fullName || `${d.firstName} ${d.lastName}`).toLowerCase().includes(q) ||
      (d.specialization || '').toLowerCase().includes(q) ||
      (d.registrationNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Workspace', to: '/hospital/dashboard' }, { label: 'Doctors' }]}
        title="Hospital Doctors Roster"
        subtitle="Manage verified medical specialists affiliated with your hospital."
        actions={
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            disabled={availableDoctors.length === 0}
          >
            <Plus size={16} />
            <span>Associate Doctor</span>
          </button>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="input-icon-wrap" style={{ flex: 1, minWidth: '240px', maxWidth: '380px' }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search affiliated doctors by name, specialty, reg..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="badge badge-primary tabular-nums">{doctors.length} Associated Physicians</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No affiliated doctors found"
          description="Associate verified specialists to assign clinical departments and medical tourism consultations."
          action={
            availableDoctors.length > 0 && (
              <button type="button" onClick={() => setShowAddModal(true)} className="btn btn-primary">
                Associate Verified Doctor
              </button>
            )
          }
        />
      ) : (
        <div className="grid-cols-3">
          {filtered.map((doc) => {
            const name = doc.fullName || `Dr. ${doc.firstName} ${doc.lastName}`;
            return (
              <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="badge badge-primary">{doc.specialization}</span>
                    <span className="badge badge-success"><ShieldCheck size={11} /> {doc.verificationStatus || 'VERIFIED'}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {doc.qualification || 'MBBS, MD'} • {doc.experienceYears ?? 0} yrs exp
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '0.35rem' }}>
                    Reg: {doc.registrationNumber}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.84rem' }}>
                    <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>${doc.consultationFee ?? 0}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                      <Star size={13} fill="#F59E0B" color="#F59E0B" /> {doc.rating ? Number(doc.rating).toFixed(1) : '4.8'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnassociate(doc.id, name)}
                    className="btn btn-secondary btn-sm"
                    title="Unlink doctor from hospital"
                  >
                    <Trash2 size={13} /> Unlink
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Associate Verified Doctor"
      >
        <form onSubmit={handleAssociate}>
          <div className="form-group">
            <label className="form-label">Select Verified Specialist *</label>
            <select
              className="form-select"
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              required
            >
              {availableDoctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName || `Dr. ${d.firstName} ${d.lastName}`} — {d.specialization} ({d.hospitalName || 'Independent'})
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Associating...' : 'Associate Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
