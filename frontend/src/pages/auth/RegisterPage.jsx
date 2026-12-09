import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeartPulse, ArrowRight, User, Stethoscope, Building2, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const [role, setRole] = useState('PATIENT');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
    registrationNumber: '',
    specialization: 'Cardiology',
    experienceYears: 5,
    qualification: 'MBBS, MD',
    hospitalName: 'City Care Hospital',
    hospitalRegistrationNumber: '',
    hospitalType: 'Multi-Specialty',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ ...formData, role });
      const dest = role === 'DOCTOR' ? '/doctor/dashboard' :
                   role === 'HOSPITAL' ? '/hospital/dashboard' : '/patient/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - var(--header-height))',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2.25rem 1.25rem',
      background: 'radial-gradient(circle at top left, #EFF6FF 0%, #F5F8FC 55%)'
    }}>
      <div className="card" style={{ maxWidth: '640px', width: '100%', padding: '2.25rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div className="hs-brand-mark" style={{ width: '46px', height: '46px', margin: '0 auto 0.85rem' }}>
            <HeartPulse size={24} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create your Health-Sphere account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Select your account type to configure your clinical workspace
          </p>
        </div>

        {/* Role Selector */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.45rem',
          background: 'var(--bg-muted)',
          padding: '0.35rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem'
        }}>
          {[
            { id: 'PATIENT', label: 'Patient', icon: User },
            { id: 'DOCTOR', label: 'Doctor', icon: Stethoscope },
            { id: 'HOSPITAL', label: 'Hospital', icon: Building2 },
          ].map(item => {
            const Icon = item.icon;
            const isSelected = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  transition: 'all var(--transition-fast)',
                  background: isSelected ? 'var(--bg-surface)' : 'transparent',
                  color: isSelected ? 'var(--color-primary)' : 'var(--text-secondary)',
                  boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="hs-alert hs-alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password * (min 6 chars)</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>
          </div>

          {role === 'PATIENT' && (
            <>
              <div className="grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input type="text" name="firstName" className="form-input" value={formData.firstName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input type="text" name="lastName" className="form-input" value={formData.lastName} onChange={handleChange} required />
                </div>
              </div>

              <div className="grid-cols-3" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="tel" name="phone" className="form-input" value={formData.phone} onChange={handleChange} placeholder="+91 98..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" name="dateOfBirth" className="form-input" value={formData.dateOfBirth} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select name="bloodGroup" className="form-select" value={formData.bloodGroup} onChange={handleChange}>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {role === 'DOCTOR' && (
            <>
              <div className="grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Doctor First Name *</label>
                  <input type="text" name="firstName" className="form-input" value={formData.firstName} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Doctor Last Name *</label>
                  <input type="text" name="lastName" className="form-input" value={formData.lastName} onChange={handleChange} required />
                </div>
              </div>

              <div className="grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Medical Registration No. *</label>
                  <input type="text" name="registrationNumber" className="form-input" value={formData.registrationNumber} onChange={handleChange} placeholder="MMC-12345" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Specialization *</label>
                  <select name="specialization" className="form-select" value={formData.specialization} onChange={handleChange}>
                    {['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Oncology', 'General Medicine'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {role === 'HOSPITAL' && (
            <>
              <div className="grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Hospital Name *</label>
                  <input type="text" name="firstName" className="form-input" value={formData.firstName} onChange={handleChange} placeholder="Apex Medical Institute" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Hospital Reg. Number *</label>
                  <input type="text" name="hospitalRegistrationNumber" className="form-input" value={formData.hospitalRegistrationNumber} onChange={handleChange} placeholder="HOSP-MAH-99" required />
                </div>
              </div>

              <div className="grid-cols-3" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input type="text" name="city" className="form-input" value={formData.city} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input type="text" name="state" className="form-input" value={formData.state} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Pincode</label>
                  <input type="text" name="pincode" className="form-input" value={formData.pincode} onChange={handleChange} />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            <span>{loading ? 'Creating Profile...' : `Create ${role.charAt(0) + role.slice(1).toLowerCase()} Account`}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
