import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, EmptyState, Modal } from '../../components/common/UiPrimitives';
import { Building2, Plus, Clock } from 'lucide-react';

export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Clinical',
    headDoctorName: '',
    is24x7: true,
    totalDoctors: 2
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDepts = async () => {
    try {
      setLoading(true);
      const res = await api.getHospitalDepartments();
      setDepartments(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await api.createDepartment(form);
      setDepartments(prev => [...prev, created]);
      setSuccess('Department added successfully.');
      setShowModal(false);
      setForm({ name: '', category: 'Clinical', headDoctorName: '', is24x7: true, totalDoctors: 2 });
    } catch (err) {
      setError(err.message || 'Failed to create department');
    }
  };

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital', to: '/hospital/dashboard' }, { label: 'Departments' }]}
        title="Clinical Department Management"
        subtitle="Configure and oversee specialized medical and surgical departments."
        actions={
          <button type="button" onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      {loading ? (
        <div className="grid-cols-3">
          {[1, 2, 3].map(i => <div key={i} className="skeleton-loading" style={{ height: '145px' }} />)}
        </div>
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clinical departments configured"
          description="Add your hospital's clinical units so patients and physicians can route consultations."
          action={<button type="button" onClick={() => setShowModal(true)} className="btn btn-primary">Add Department</button>}
        />
      ) : (
        <div className="grid-cols-3">
          {departments.map(dept => (
            <div key={dept.id} className="card card-interactive">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div className="kpi-icon-box" style={{ background: 'var(--primary-50)', color: 'var(--color-primary)' }}>
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{dept.name}</h3>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{dept.category}</span>
                </div>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
                Head: <strong style={{ color: 'var(--text-primary)' }}>{dept.headDoctorName || 'Assigned on triage'}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={13} /> {dept.is24x7 ? '24/7 Emergency Ready' : 'Day Clinic'}
                </span>
                <span className="badge badge-success">Active</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Add New Department"
        subtitle="Create a new specialized clinical department in your hospital directory."
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Department Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Oncology & Chemotherapy"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              <option value="Cardiovascular">Cardiovascular</option>
              <option value="Neurosciences">Neurosciences</option>
              <option value="Surgical">Surgical</option>
              <option value="Emergency">Emergency</option>
              <option value="Clinical">Clinical</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Head Doctor Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Dr. Jane Smith"
              value={form.headDoctorName}
              onChange={e => setForm({ ...form, headDoctorName: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Department
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
