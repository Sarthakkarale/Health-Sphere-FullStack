import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { api } from '../../services/api';
import {
  PageHeader,
  StatCard,
  EmptyState,
  MiniBarChart,
  PageSkeleton
} from '../../components/common/UiPrimitives';
import {
  Heart,
  Activity,
  Droplet,
  Calendar,
  Clock,
  Video,
  FileText,
  Bot,
  Plus,
  ShieldAlert,
  FileHeart,
  Scale,
  Plane,
  ClipboardList,
  Building2,
  Stethoscope,
  Bell,
  ArrowRight,
  Star,
  MapPin
} from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tourismRequests, setTourismRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [dash, hospList, docList, notifList, tourismList] = await Promise.all([
        api.getPatientDashboard(),
        api.searchHospitals().catch(() => []),
        api.searchDoctors().catch(() => []),
        api.getNotifications().catch(() => []),
        api.getMyTourismRequests().catch(() => [])
      ]);
      setDashboardData(dash);
      setHospitals(Array.isArray(hospList) ? hospList.slice(0, 2) : []);
      setDoctors(Array.isArray(docList) ? docList.slice(0, 3) : []);
      setNotifications(Array.isArray(notifList) ? notifList.slice(0, 4) : []);
      setTourismRequests(Array.isArray(tourismList) ? tourismList : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load dashboard data');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useRealtimeRefresh(
    ['APPOINTMENT_UPDATED', 'TOURISM_UPDATED', 'NOTIFICATION_CREATED', 'MEDICAL_RECORD_CREATED', 'PRESCRIPTION_CREATED', 'BED_UPDATED'],
    () => loadData(true)
  );

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const vitals = dashboardData?.vitals || {};
  const appointments = dashboardData?.appointments || [];
  const recentRecords = dashboardData?.recentRecords || [];
  const prescriptions = dashboardData?.prescriptions || [];

  const nextAppointment = appointments.find(
    (a) => a.status === 'CONFIRMED' || a.status === 'SCHEDULED'
  );

  // Appointment Activity breakdown from real backend appointments
  const statusCounts = [
    {
      label: 'Confirmed',
      value: appointments.filter((a) => a.status === 'CONFIRMED' || a.status === 'SCHEDULED').length,
      color: 'var(--color-primary)'
    },
    {
      label: 'Completed',
      value: appointments.filter((a) => a.status === 'COMPLETED').length,
      color: 'var(--color-success)'
    },
    {
      label: 'Cancelled',
      value: appointments.filter((a) => a.status === 'CANCELLED').length,
      color: 'var(--color-danger)'
    },
    {
      label: 'Video Visits',
      value: appointments.filter((a) => a.consultationType === 'VIDEO').length,
      color: 'var(--color-secondary)'
    }
  ];

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Patient Workspace' }, { label: 'Dashboard' }]}
        title={`Welcome back, ${user?.name || 'Patient'}`}
        subtitle="Your daily health overview, upcoming consultations, vitals telemetry, and medical records."
        actions={
          <>
            <Link to="/ai-assistant" className="btn btn-secondary">
              <Bot size={16} color="var(--color-secondary)" />
              <span>AI Symptom Triage</span>
            </Link>
            <Link to="/appointments/book" className="btn btn-primary">
              <Plus size={16} />
              <span>Book Appointment</span>
            </Link>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {/* Next Upcoming Appointment Spotlight + Quick Health Overview */}
      <div className="hero-gradient" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '580px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(255,255,255,0.14)', padding: '0.28rem 0.7rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#34D399' }} />
              Digital Health Passport Active
            </div>

            {nextAppointment ? (
              <>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Next Consultation: {nextAppointment.doctorName || nextAppointment.hospitalName}
                </h2>
                <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>
                  {nextAppointment.specialty || 'General Consultation'} • {nextAppointment.appointmentDate} at {nextAppointment.appointmentTime} •{' '}
                  {nextAppointment.consultationType === 'VIDEO' ? 'Video Telehealth' : 'In-Clinic Visit'}
                </p>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Stay proactive with preventive clinical checkups
                </h2>
                <p style={{ opacity: 0.88, fontSize: '0.9rem' }}>
                  You have no upcoming appointments scheduled. Browse verified hospitals or specialists to reserve a slot.
                </p>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/health-passport" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.28)' }}>
              <FileHeart size={16} />
              <span>Health Passport</span>
            </Link>
            <Link to={nextAppointment ? '/appointments/history' : '/appointments/book'} className="btn" style={{ background: '#FFFFFF', color: 'var(--primary-800)' }}>
              <span>{nextAppointment ? 'Manage Appointments' : 'Schedule Visit'}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Healthcare Service Shortcuts */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <Link to="/hospitals" className="hs-service-tile">
          <div className="kpi-icon-box" style={{ background: 'var(--primary-50)', color: 'var(--color-primary)' }}>
            <Building2 size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Search Hospitals</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Explore accredited centers</div>
          </div>
        </Link>
        <Link to="/medical-records" className="hs-service-tile">
          <div className="kpi-icon-box" style={{ background: '#EEF2FF', color: 'var(--color-secondary)' }}>
            <ClipboardList size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Medical Records</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{recentRecords.length} records logged</div>
          </div>
        </Link>
        <Link to="/hospitals/compare" className="hs-service-tile">
          <div className="kpi-icon-box" style={{ background: '#ECFEFF', color: 'var(--color-accent)' }}>
            <Scale size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Compare Hospitals</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Side-by-side matrix</div>
          </div>
        </Link>
        <Link to="/medical-tourism" className="hs-service-tile">
          <div className="kpi-icon-box" style={{ background: '#ECFDF5', color: 'var(--color-success)' }}>
            <Plane size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Medical Tourism</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{tourismRequests.length} active inquiries</div>
          </div>
        </Link>
      </div>

      {/* Vitals Summary KPIs */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Heart Rate"
          value={vitals.heartRate || 'Not logged'}
          helper="Resting pulse"
          icon={Heart}
          tone="danger"
          badge={<span className="badge badge-success">Monitored</span>}
        />
        <StatCard
          label="Blood Pressure"
          value={vitals.bloodPressure || 'Not logged'}
          helper="Systolic / Diastolic"
          icon={Activity}
          tone="primary"
          badge={<span className="badge badge-primary">Vitals</span>}
        />
        <StatCard
          label="Blood Oxygen (SpO2)"
          value={vitals.oxygenLevel || 'Not logged'}
          helper="Saturation level"
          icon={Droplet}
          tone="success"
          badge={<span className="badge badge-info">Oximetry</span>}
        />
        <StatCard
          label="Blood Group"
          value={vitals.bloodGroup || 'N/A'}
          helper={vitals.lastHealthCheck ? `Checked ${vitals.lastHealthCheck}` : 'On Health Passport'}
          icon={FileText}
          tone="indigo"
        />
      </div>

      {/* Main Split Grid */}
      <div className="split-grid" style={{ marginBottom: '1.5rem' }}>
        {/* Left Column: Appointments & Activity Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Upcoming & Recent Appointments</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Your scheduled consultations and visit statuses</p>
              </div>
              <Link to="/appointments/history" className="btn btn-ghost btn-sm">
                View all ({appointments.length})
              </Link>
            </div>

            {appointments.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No appointments scheduled"
                description="Reserve an in-clinic or video consultation with a verified specialist."
                action={<Link to="/appointments/book" className="btn btn-primary btn-sm">Book Appointment</Link>}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {appointments.slice(0, 4).map(a => (
                  <div key={a.id} style={{
                    padding: '0.95rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                        {a.doctorName || a.hospitalName || 'Clinical Consultation'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {a.specialty || a.specialization || 'General'} • {a.consultationType === 'VIDEO' ? 'Video Telehealth' : 'In-Clinic'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={13} /> {a.appointmentDate}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={13} /> {a.appointmentTime}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span className={`badge ${
                        a.status === 'CONFIRMED' || a.status === 'SCHEDULED' ? 'badge-success' :
                        a.status === 'COMPLETED' ? 'badge-primary' : 'badge-danger'
                      }`}>
                        {a.status}
                      </span>
                      {a.consultationType === 'VIDEO' && a.status === 'CONFIRMED' && (
                        <Link to="/appointments/history" className="btn btn-emerald btn-sm">
                          <Video size={13} /> Join
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Appointment Activity Chart */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Appointment Activity</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Distribution across your clinical visits</p>
              </div>
              <span className="badge badge-neutral tabular-nums">{appointments.length} Total</span>
            </div>
            <MiniBarChart data={statusCounts} height={150} emptyText="Book an appointment to see activity metrics" />
          </div>

          {/* Medical History Overview */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Medical History</h3>
              <Link to="/medical-records" className="btn btn-ghost btn-sm">Full Records</Link>
            </div>
            {recentRecords.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No clinical records logged yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {recentRecords.slice(0, 3).map(rec => (
                  <div key={rec.id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{rec.diagnosis || rec.title || 'Clinical Assessment'}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rec.recordDate || 'Recent'}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {rec.clinicalNotes || rec.symptoms || 'Routine clinical evaluation'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Emergency, Prescriptions, Notifications */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Emergency SOS Callout */}
          <div className="card" style={{ background: '#FEF2F2', borderColor: '#FECACA' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#991B1B', fontWeight: 700, fontSize: '0.98rem', marginBottom: '0.4rem' }}>
              <ShieldAlert size={19} />
              <span>Emergency & Trauma Assistance</span>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#7F1D1D', marginBottom: '1rem', lineHeight: 1.5 }}>
              24/7 hotline dispatch for acute cardiac symptoms, trauma triage, and ambulance routing.
            </p>
            <Link to="/emergency" className="btn btn-danger" style={{ width: '100%' }}>
              Open Emergency SOS Center
            </Link>
          </div>

          {/* Medical Tourism Request Status */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Plane size={17} color="var(--color-primary)" />
                <span>Medical Tourism Status</span>
              </h3>
              <Link to="/medical-tourism" className="btn btn-ghost btn-sm">Open</Link>
            </div>
            {tourismRequests.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Plan international consultations and coordinate care with certified centers.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {tourismRequests.slice(0, 2).map((req) => (
                  <div key={req.id} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.84rem' }}>{req.treatmentRequired || 'International Inquiry'}</strong>
                      <span className="badge badge-primary">{req.status}</span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {req.hospitalName || req.doctorName || 'Care Team Assigned'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Prescriptions */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>Active Prescriptions</h3>
              <Link to="/health-passport" className="btn btn-ghost btn-sm">Details</Link>
            </div>
            {prescriptions.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No active prescriptions logged.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {prescriptions.slice(0, 4).map(p => (
                  <div key={p.id} style={{ padding: '0.8rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{p.medication} {p.strength ? `(${p.strength})` : ''}</span>
                      {p.status && <span className="badge badge-success">{p.status}</span>}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      {[p.dosage, p.frequency, p.timing].filter(Boolean).join(' • ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Bell size={17} color="var(--color-primary)" />
                <span>Recent Alerts</span>
              </h3>
              <Link to="/notifications" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            {notifications.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No recent notifications.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: '0.7rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: n.isRead ? 'var(--bg-surface)' : 'var(--primary-50)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{n.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{n.description}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Hospitals & Doctors */}
      <div className="grid-cols-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Building2 size={18} color="var(--color-primary)" />
              <span>Recommended Hospitals</span>
            </h3>
            <Link to="/hospitals" className="btn btn-ghost btn-sm">Explore all</Link>
          </div>
          {hospitals.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No hospitals available.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {hospitals.map(h => (
                <Link key={h.id} to={`/hospitals/${h.id}`} style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textDecoration: 'none'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{h.hospitalName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '2px' }}>
                      <MapPin size={12} /> {h.city}, {h.state} • {h.availableBeds ?? 0} beds free
                    </div>
                  </div>
                  <span className="badge badge-warning">
                    <Star size={11} fill="currentColor" /> {h.rating ? Number(h.rating).toFixed(1) : '4.8'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Stethoscope size={18} color="var(--color-success)" />
              <span>Available Specialists</span>
            </h3>
            <Link to="/doctors" className="btn btn-ghost btn-sm">Directory</Link>
          </div>
          {doctors.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No doctors available.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {doctors.map(d => (
                <Link key={d.id} to={`/doctors/${d.id}`} style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textDecoration: 'none'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{d.fullName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {d.specialization} • {d.hospitalName || 'Partner Center'}
                    </div>
                  </div>
                  <span className="badge badge-primary tabular-nums">${d.consultationFee || 0}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
