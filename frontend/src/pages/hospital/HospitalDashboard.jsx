import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import {
  PageHeader,
  StatCard,
  DonutChart,
  MiniBarChart,
  PageSkeleton
} from '../../components/common/UiPrimitives';
import {
  Building2,
  Bed,
  Plane,
  CheckCircle2,
  Activity,
  Users
} from 'lucide-react';

export default function HospitalDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getHospitalDashboard();
      setData(res);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load hospital dashboard');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useRealtimeRefresh(['BED_UPDATED', 'APPOINTMENT_UPDATED', 'TOURISM_UPDATED'], () => {
    loadData(true);
  });

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const totalBeds = data?.totalBeds || 0;
  const availableBeds = data?.availableBeds || 0;
  const occupiedBeds = data?.occupiedBeds || 0;
  const beds = data?.beds || [];
  const appointments = data?.recentAppointments || [];
  const departments = data?.departments || [];
  const maintenanceBeds = beds.filter(b => b.status === 'MAINTENANCE').length;
  const reservedBeds = beds.filter(b => b.status === 'RESERVED').length;
  const emergencyReadyDepts = departments.filter(d => d.is24x7).length;
  const icuAvailableBeds = beds.filter(b => b.status === 'AVAILABLE' && (b.bedType || '').toUpperCase().includes('ICU')).length;
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const totalDoctorsInDepts = departments.reduce((sum, d) => sum + (Number(d.totalDoctors) || 0), 0);

  const bedSegments = [
    { label: 'Available', value: availableBeds, color: '#10B981' },
    { label: 'Occupied', value: occupiedBeds, color: '#2563EB' },
    { label: 'Reserved', value: reservedBeds, color: '#6366F1' },
    { label: 'Maintenance', value: maintenanceBeds, color: '#F59E0B' }
  ];

  // Department doctor staffing chart from real department records
  const deptChartData = departments.slice(0, 6).map((dept) => ({
    label: dept.name?.split(' ')[0] || 'Dept',
    value: Number(dept.totalDoctors) || 1,
    color: 'linear-gradient(180deg, #2563EB 0%, #06B6D4 100%)'
  }));

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital Operations' }, { label: 'Overview' }]}
        title="Hospital Operations Command"
        subtitle="Live bed inventory, clinical department capacity, patient admissions, and medical tourism intake."
        actions={
          <>
            <Link to="/hospital/departments" className="btn btn-secondary">
              <Building2 size={16} />
              <span>Departments</span>
            </Link>
            <Link to="/hospital/beds" className="btn btn-primary">
              <Bed size={16} />
              <span>Manage Beds</span>
            </Link>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {/* Hospital Operations Hero */}
      <div className="hero-gradient" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '620px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(255,255,255,0.14)', padding: '0.28rem 0.7rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.65rem' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#34D399' }} />
              {emergencyReadyDepts} 24/7 Emergency Departments • {icuAvailableBeds} Vacant ICU Beds
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Live Ward Capacity & Clinical Operations
            </h2>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              {availableBeds} of {totalBeds} beds open for immediate admission • {data?.pendingTourismCount || 0} medical tourism requests awaiting review
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/medical-tourism" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.28)' }}>
              <Plane size={15} /> Tourism Inquiries ({data?.pendingTourismCount || 0})
            </Link>
            <Link to="/hospital/doctors" className="btn" style={{ background: '#FFFFFF', color: 'var(--primary-800)' }}>
              <Users size={15} /> Manage Doctors
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Total Bed Capacity"
          value={totalBeds}
          helper={`${departments.length} active departments`}
          icon={Bed}
          tone="primary"
        />
        <StatCard
          label="Available Beds"
          value={availableBeds}
          helper="Ready for admission"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Bed Occupancy"
          value={`${occupancyRate}%`}
          helper={`${occupiedBeds} occupied`}
          icon={Activity}
          tone={occupancyRate > 85 ? 'danger' : 'warning'}
          footer={
            <div className="hs-progress-track">
              <div
                className="hs-progress-fill"
                style={{
                  width: `${occupancyRate}%`,
                  background: occupancyRate > 85 ? 'var(--color-danger)' : 'var(--color-primary)'
                }}
              />
            </div>
          }
        />
        <StatCard
          label="Hospital Doctors"
          value={data?.totalDoctors ?? totalDoctorsInDepts}
          helper={`${data?.totalAppointments ?? 0} total appointments`}
          icon={Users}
          tone="indigo"
        />
      </div>

      {/* Analytics Row */}
      <div className="grid-cols-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Bed Inventory Status</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Live ward capacity allocation</p>
            </div>
            <Link to="/hospital/beds" className="btn btn-ghost btn-sm">Bed Console</Link>
          </div>
          <DonutChart segments={bedSegments} centerLabel="Total Beds" size={142} />
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Department Specialist Staffing</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Doctors assigned per clinical unit</p>
            </div>
            <Link to="/hospital/departments" className="btn btn-ghost btn-sm">Manage</Link>
          </div>
          <MiniBarChart data={deptChartData} height={150} emptyText="Add clinical departments to view staffing distribution" />
        </div>
      </div>

      {/* Bottom Split: Departments & Recent Admissions/Appointments */}
      <div className="grid-cols-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Clinical Departments ({departments.length})</h3>
            <Link to="/hospital/departments" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {departments.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No departments configured yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {departments.slice(0, 5).map(dept => (
                <div key={dept.id} style={{
                  padding: '0.85rem 1rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{dept.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      Head: {dept.headDoctorName || 'Assigned on triage'} • {dept.is24x7 ? '24/7 Emergency' : 'Standard Hours'}
                    </div>
                  </div>
                  <span className="badge badge-success">Active</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Hospital Appointments</h3>
            <Link to="/hospital/appointments" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {appointments.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No recent patient appointments.</p>
          ) : (
            <div className="table-wrap">
              <table className="hs-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Schedule</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 5).map(a => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{a.patientName || 'Patient'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{a.specialty || a.specialization || 'General'}</div>
                      </td>
                      <td className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {a.appointmentDate} • {a.appointmentTime}
                      </td>
                      <td>
                        <span className={`badge ${a.status === 'CONFIRMED' ? 'badge-success' : a.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
