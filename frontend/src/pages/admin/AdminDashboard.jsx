import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import {
  PageHeader,
  StatCard,
  MiniBarChart,
  DonutChart,
  PageSkeleton
} from '../../components/common/UiPrimitives';
import {
  Users,
  ShieldCheck,
  Building2,
  Stethoscope,
  Calendar,
  Bed,
  CheckCircle2,
  XCircle,
  BarChart3,
  Activity
} from 'lucide-react';

export default function AdminDashboard({ initialTab = 'overview' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, hospRes, docRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers().catch(() => []),
        api.getAdminHospitals().catch(() => []),
        api.getAdminDoctors().catch(() => [])
      ]);
      setStats(statsRes);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      setHospitals(Array.isArray(hospRes) ? hospRes : []);
      setDoctors(Array.isArray(docRes) ? docRes : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load admin statistics');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  useRealtimeRefresh(['VERIFICATION_UPDATED', 'TOURISM_UPDATED', 'APPOINTMENT_UPDATED', 'BED_UPDATED'], () => {
    loadAll(true);
  });

  const handleVerifyHospital = async (hospitalId, status) => {
    try {
      await api.verifyHospital(hospitalId, status);
      setHospitals(prev => prev.map(h => h.id === hospitalId ? { ...h, verificationStatus: status } : h));
      setActionMsg(`Hospital #${hospitalId} updated to ${status}`);
      setTimeout(() => setActionMsg(''), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update hospital verification');
    }
  };

  const handleVerifyDoctor = async (doctorId, status) => {
    try {
      await api.verifyDoctor(doctorId, status);
      setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, verificationStatus: status } : d));
      setActionMsg(`Doctor #${doctorId} verification updated to ${status}`);
      setTimeout(() => setActionMsg(''), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update doctor verification');
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const roleSegments = [
    { label: 'Patients', value: stats?.totalPatients ?? users.filter(u => u.role === 'PATIENT').length, color: '#2563EB' },
    { label: 'Doctors', value: stats?.totalDoctors ?? users.filter(u => u.role === 'DOCTOR').length, color: '#10B981' },
    { label: 'Hospitals', value: stats?.totalHospitals ?? users.filter(u => u.role === 'HOSPITAL').length, color: '#06B6D4' },
    { label: 'Admins', value: users.filter(u => u.role === 'ADMIN').length, color: '#6366F1' },
  ];

  const platformBars = [
    { label: 'Users', value: stats?.totalUsers || 0, color: '#2563EB' },
    { label: 'Hospitals', value: stats?.totalHospitals || 0, color: '#06B6D4' },
    { label: 'Doctors', value: stats?.totalDoctors || 0, color: '#10B981' },
    { label: 'Consults', value: stats?.totalAppointments || 0, color: '#F59E0B' },
    { label: 'Tourism', value: stats?.totalTourismInquiries || 0, color: '#6366F1' }
  ];

  const pendingHospitalsCount = hospitals.filter(h => (h.verificationStatus || 'PENDING') === 'PENDING').length;
  const pendingDoctorsCount = doctors.filter(d => (d.verificationStatus || 'PENDING') === 'PENDING').length;

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Administration' }, { label: 'Platform Governance' }]}
        title="Platform Administration & Governance"
        subtitle="Real-time ecosystem metrics, hospital accreditation, physician credentialing, and user oversight."
        actions={
          <>
            <Link to="/admin/users" className="btn btn-secondary">
              <Users size={16} />
              <span>User Directory</span>
            </Link>
            <Link to="/hospitals" className="btn btn-primary">
              <Building2 size={16} />
              <span>Hospital Network</span>
            </Link>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {actionMsg && <div className="hs-alert hs-alert-success">{actionMsg}</div>}

      {/* Enterprise Governance Overview Banner */}
      <div className="hero-gradient" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '620px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(255,255,255,0.14)', padding: '0.28rem 0.7rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.65rem' }}>
              <ShieldCheck size={13} />
              {(pendingHospitalsCount + pendingDoctorsCount)} Pending Credential Reviews
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Ecosystem Governance & Network Health
            </h2>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Overseeing {stats?.totalUsers || 0} accounts across {stats?.totalHospitals || 0} hospitals, {stats?.totalDoctors || 0} physicians, and {stats?.totalBeds || 0} registered beds.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setActiveTab('verifications')} className="btn" style={{ background: '#FFFFFF', color: 'var(--primary-800)' }}>
              <ShieldCheck size={15} /> Review Verifications
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="hs-tabs">
        <button type="button" className={`hs-tab${activeTab === 'overview' ? ' active' : ''}`} onClick={() => setActiveTab('overview')}>
          <BarChart3 size={16} /> Overview
        </button>
        <button type="button" className={`hs-tab${activeTab === 'verifications' ? ' active' : ''}`} onClick={() => setActiveTab('verifications')}>
          <ShieldCheck size={16} /> Verifications & Approvals
        </button>
        <button type="button" className={`hs-tab${activeTab === 'analytics' ? ' active' : ''}`} onClick={() => setActiveTab('analytics')}>
          <Activity size={16} /> Platform Analytics
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Registered Users" value={stats?.totalUsers || 0} helper="Active directory accounts" icon={Users} tone="primary" />
        <StatCard label="Verified Hospitals" value={stats?.totalHospitals || 0} helper={`${stats?.totalBeds || 0} total beds`} icon={Building2} tone="cyan" />
        <StatCard label="Licensed Doctors" value={stats?.totalDoctors || 0} helper="Medical specialists" icon={Stethoscope} tone="success" />
        <StatCard label="Total Consultations" value={stats?.totalAppointments || 0} helper={`${stats?.totalTourismInquiries || 0} tourism inquiries`} icon={Calendar} tone="warning" />
      </div>

      {activeTab === 'verifications' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Hospital Credentialing Table */}
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Hospital Accreditation Registry</h3>
            <div className="table-wrap">
              <table className="hs-table">
                <thead>
                  <tr>
                    <th>Hospital</th>
                    <th>Location</th>
                    <th>Reg. Number</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitals.map(h => (
                    <tr key={h.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{h.hospitalName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{h.hospitalType}</div>
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{h.city}, {h.state}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{h.registrationNumber}</td>
                      <td>
                        <span className={`badge ${h.verificationStatus === 'VERIFIED' ? 'badge-success' : h.verificationStatus === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                          {h.verificationStatus || 'PENDING'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button type="button" onClick={() => handleVerifyHospital(h.id, 'VERIFIED')} className="btn btn-emerald btn-sm">
                            <CheckCircle2 size={14} /> Verify
                          </button>
                          <button type="button" onClick={() => handleVerifyHospital(h.id, 'REJECTED')} className="btn btn-secondary btn-sm">
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Doctor Credentialing Table */}
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Practitioner License Verification</h3>
            <div className="table-wrap">
              <table className="hs-table">
                <thead>
                  <tr>
                    <th>Physician</th>
                    <th>Specialization</th>
                    <th>Registration</th>
                    <th>Hospital</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map(d => (
                    <tr key={d.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{d.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.qualification}</div>
                      </td>
                      <td><span className="badge badge-primary">{d.specialization}</span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{d.registrationNumber}</td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{d.hospitalName || 'Independent'}</td>
                      <td>
                        <span className={`badge ${d.verificationStatus === 'VERIFIED' ? 'badge-success' : d.verificationStatus === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                          {d.verificationStatus || 'PENDING'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button type="button" onClick={() => handleVerifyDoctor(d.id, 'VERIFIED')} className="btn btn-emerald btn-sm">
                            <CheckCircle2 size={14} /> Verify
                          </button>
                          <button type="button" onClick={() => handleVerifyDoctor(d.id, 'REJECTED')} className="btn btn-secondary btn-sm">
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid-cols-2" style={{ marginBottom: '1.5rem' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>Platform Activity Volume</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                Live entity counts across the Health-Sphere ecosystem
              </p>
              <MiniBarChart data={platformBars} height={165} />
            </div>

            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>User Role Distribution</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Breakdown of registered accounts by access role
              </p>
              <DonutChart segments={roleSegments} centerLabel="Accounts" size={142} />
            </div>
          </div>

          {/* Operational Summary */}
          <div className="grid-cols-2">
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>Recent Platform Registrations</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Newest accounts onboarded into the healthcare network
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {users.slice(0, 5).map(u => (
                  <div key={u.id} style={{
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{u.email}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>UID: {u.uid}</div>
                    </div>
                    <span className={`badge ${u.role === 'ADMIN' ? 'badge-indigo' : u.role === 'DOCTOR' ? 'badge-success' : u.role === 'HOSPITAL' ? 'badge-info' : 'badge-neutral'}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>Governance Shortcuts</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Review hospital accreditation documents, manage practitioner licenses, and audit platform user entitlements.
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button type="button" onClick={() => setActiveTab('verifications')} className="btn btn-primary">
                  <ShieldCheck size={16} /> Verify Credentials
                </button>
                <Link to="/admin/users" className="btn btn-secondary">
                  <Users size={16} /> Manage Users
                </Link>
                <Link to="/hospitals" className="btn btn-secondary">
                  <Bed size={16} /> Inspect Capacity ({stats?.totalBeds || 0})
                </Link>
                <Link to="/doctors" className="btn btn-secondary">
                  <Stethoscope size={16} /> Doctors Directory ({stats?.totalDoctors || 0})
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
