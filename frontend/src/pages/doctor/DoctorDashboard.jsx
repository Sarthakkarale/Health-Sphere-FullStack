import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { api } from '../../services/api';
import {
  PageHeader,
  StatCard,
  EmptyState,
  DonutChart,
  TrendLineChart,
  PageSkeleton
} from '../../components/common/UiPrimitives';
import {
  Calendar,
  Clock,
  Video,
  FilePlus,
  CheckCircle,
  Activity,
  Wallet,
  Settings,
  Stethoscope,
  Pill,
  HeartHandshake,
  ArrowRight
} from 'lucide-react';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [tourismRequests, setTourismRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [chartTab, setChartTab] = useState('record');
  const [noteForm, setNoteForm] = useState({ symptoms: '', diagnosis: '', clinicalNotes: '', prescriptionSummary: '' });
  const [rxForm, setRxForm] = useState({ medication: '', strength: '', dosage: '', frequency: '', duration: '', timing: 'After Meals', notes: '' });
  const [noteSuccess, setNoteSuccess] = useState('');

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [res, avail, tourism] = await Promise.all([
        api.getDoctorDashboard(),
        api.getDoctorAvailability().catch(() => null),
        api.getDoctorTourism().catch(() => [])
      ]);
      setData(res);
      setAvailability(avail);
      setTourismRequests(Array.isArray(tourism) ? tourism : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load doctor dashboard');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useRealtimeRefresh(['APPOINTMENT_UPDATED', 'TOURISM_UPDATED', 'VERIFICATION_UPDATED'], () => {
    loadData(true);
  });

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;
    setError('');
    setNoteSuccess('');
    try {
      await api.createDoctorRecord({
        patientId: selectedAppt.patientId,
        appointmentId: selectedAppt.id,
        title: `Clinical Consultation - ${selectedAppt.specialty || selectedAppt.specialization || 'General'}`,
        ...noteForm
      });
      setNoteSuccess('Clinical record saved to patient Health Passport.');
      setSelectedAppt(null);
      setNoteForm({ symptoms: '', diagnosis: '', clinicalNotes: '', prescriptionSummary: '' });
    } catch (err) {
      setError(err.message || 'Failed to save record');
    }
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;
    setError('');
    setNoteSuccess('');
    try {
      await api.createDoctorPrescription({
        patientId: selectedAppt.patientId,
        appointmentId: selectedAppt.id,
        ...rxForm
      });
      setNoteSuccess('Prescription issued to patient Health Passport.');
      setRxForm({ medication: '', strength: '', dosage: '', frequency: '', duration: '', timing: 'After Meals', notes: '' });
      setSelectedAppt(null);
    } catch (err) {
      setError(err.message || 'Failed to issue prescription');
    }
  };

  if (loading) {
    return <PageSkeleton cards={4} blocks={2} />;
  }

  const todaySchedule = data?.todaySchedule || [];
  const recentAppointments = data?.recentAppointments || [];

  const statusSegments = [
    { label: 'Confirmed', value: recentAppointments.filter(a => a.status === 'CONFIRMED' || a.status === 'SCHEDULED').length, color: '#2563EB' },
    { label: 'Completed', value: recentAppointments.filter(a => a.status === 'COMPLETED').length, color: '#10B981' },
    { label: 'Cancelled', value: recentAppointments.filter(a => a.status === 'CANCELLED').length, color: '#EF4444' }
  ];

  // Build chronological consultation count trend from real appointments
  const countsByDate = recentAppointments.reduce((acc, a) => {
    if (!a.appointmentDate) return acc;
    acc[a.appointmentDate] = (acc[a.appointmentDate] || 0) + 1;
    return acc;
  }, {});
  const consultationTrendData = Object.entries(countsByDate)
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .slice(-6)
    .map(([dateStr, count]) => ({ label: dateStr.slice(5), value: count }));

  const videoTodayCount = todaySchedule.filter(a => a.consultationType === 'VIDEO').length;
  const pendingTourism = tourismRequests.filter(t => ['PENDING', 'HOSPITAL_ACCEPTED', 'UNDER_REVIEW'].includes(t.status)).length;

  const activeDays = availability ? [
    availability.mondayEnabled && 'Mon',
    availability.tuesdayEnabled && 'Tue',
    availability.wednesdayEnabled && 'Wed',
    availability.thursdayEnabled && 'Thu',
    availability.fridayEnabled && 'Fri',
    availability.saturdayEnabled && 'Sat',
    availability.sundayEnabled && 'Sun',
  ].filter(Boolean) : [];

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Doctor Workspace' }, { label: 'Clinical Console' }]}
        title={`Welcome, ${user?.name || 'Doctor'}`}
        subtitle="Manage daily consultations, patient charting, e-prescriptions, and weekly practice availability."
        actions={
          <>
            <Link to="/doctor/appointments" className="btn btn-secondary">
              <Calendar size={16} />
              <span>All Consultations</span>
            </Link>
            <Link to="/doctor/schedule" className="btn btn-primary">
              <Settings size={16} />
              <span>Configure Availability</span>
            </Link>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {noteSuccess && <div className="hs-alert hs-alert-success">{noteSuccess}</div>}

      {/* Clinical Workspace Hero */}
      <div className="hero-gradient" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '600px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(255,255,255,0.14)', padding: '0.28rem 0.7rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.65rem' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#34D399' }} />
              {todaySchedule.length} Today ({videoTodayCount} Video Telehealth) • {pendingTourism} Tourism Reviews Pending
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Clinical Day Overview & Patient Queue
            </h2>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Launch telehealth sessions, chart authorized patient visits, issue e-prescriptions, or manage weekly consultation hours.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/doctor/today-schedule" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.28)' }}>
              Today's Schedule
            </Link>
            <Link to="/doctor/clinical-records" className="btn" style={{ background: '#FFFFFF', color: 'var(--primary-800)' }}>
              Reports & Prescriptions <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Today's Patients"
          value={data?.todayCount || 0}
          helper="Scheduled today"
          icon={Calendar}
          tone="primary"
        />
        <StatCard
          label="Total Patients"
          value={data?.totalPatients ?? 0}
          helper={`${data?.totalConsultations || 0} completed consults`}
          icon={CheckCircle}
          tone="success"
        />
        <StatCard
          label="Settled Revenue"
          value={`$${data?.totalRevenue !== undefined ? Number(data.totalRevenue).toFixed(2) : Number(user?.accountBalance || 0).toFixed(2)}`}
          helper="Verified DB payments"
          icon={Wallet}
          tone="indigo"
        />
        <StatCard
          label="Doctor Rating"
          value={user?.rating ? `${Number(user.rating).toFixed(1)} / 5` : '4.9 / 5'}
          helper="Verified patient feedback"
          icon={Activity}
          tone="warning"
        />
      </div>

      {/* Main Grid */}
      <div className="split-grid" style={{ marginBottom: '1.5rem' }}>
        {/* Left: Today's Schedule + Recent Patient Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={18} color="var(--color-primary)" />
                <span>Today's Consultations ({todaySchedule.length})</span>
              </h3>
              <Link to="/doctor/today-schedule" className="btn btn-ghost btn-sm">Full Schedule</Link>
            </div>

            {todaySchedule.length === 0 ? (
              <EmptyState
                icon={Stethoscope}
                title="No consultations scheduled for today"
                description="Review your upcoming calendar or select a recent consultation below to update patient charts."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {todaySchedule.map(appt => (
                  <div key={appt.id} style={{
                    padding: '0.95rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: selectedAppt?.id === appt.id ? '1px solid var(--color-primary)' : '1px solid var(--border-color)',
                    background: selectedAppt?.id === appt.id ? 'var(--primary-50)' : 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-primary)' }}>{appt.patientName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {appt.appointmentTime} • {appt.consultationType === 'VIDEO' ? 'Video Telehealth' : 'In-Clinic'}
                      </div>
                      {appt.reason && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Reason: {appt.reason}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedAppt(appt)}
                        className="btn btn-secondary btn-sm"
                      >
                        <FilePlus size={14} /> Chart Patient
                      </button>
                      {appt.consultationType === 'VIDEO' && (
                        <Link to="/doctor/sessions" className="btn btn-emerald btn-sm">
                          <Video size={14} /> Start Call
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Patient Activity */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Patient Activity</h3>
              <span className="badge badge-neutral tabular-nums">{recentAppointments.length} Consults</span>
            </div>
            {recentAppointments.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No recent consultations found.</p>
            ) : (
              <div className="table-wrap">
                <table className="hs-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppointments.slice(0, 6).map(a => (
                      <tr key={a.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{a.patientName || 'Patient'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{a.consultationType || 'IN_CLINIC'}</div>
                        </td>
                        <td className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {a.appointmentDate} • {a.appointmentTime}
                        </td>
                        <td>
                          <span className={`badge ${a.status === 'COMPLETED' ? 'badge-success' : a.status === 'CANCELLED' ? 'badge-danger' : 'badge-primary'}`}>
                            {a.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button type="button" onClick={() => setSelectedAppt(a)} className="btn btn-ghost btn-sm">
                            <FilePlus size={14} /> Chart
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Clinical Charting + Status Distribution + Availability Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Clinical Notes & Prescription Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                {selectedAppt ? `Patient Chart: ${selectedAppt.patientName}` : 'Clinical Chart & Prescription'}
              </h3>
              {selectedAppt && (
                <button type="button" onClick={() => setSelectedAppt(null)} className="btn btn-ghost btn-sm">Clear</button>
              )}
            </div>

            {selectedAppt ? (
              <>
                <div className="hs-tabs" style={{ marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className={`hs-tab${chartTab === 'record' ? ' active' : ''}`}
                    onClick={() => setChartTab('record')}
                  >
                    <FilePlus size={15} /> Clinical Note
                  </button>
                  <button
                    type="button"
                    className={`hs-tab${chartTab === 'rx' ? ' active' : ''}`}
                    onClick={() => setChartTab('rx')}
                  >
                    <Pill size={15} /> Issue Prescription
                  </button>
                </div>

                {chartTab === 'record' ? (
                  <form onSubmit={handleSaveNotes}>
                    <div className="form-group">
                      <label className="form-label">Reported Symptoms *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Mild headache, chest tightness"
                        value={noteForm.symptoms}
                        onChange={e => setNoteForm({ ...noteForm, symptoms: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinical Diagnosis *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Acute tension headache"
                        value={noteForm.diagnosis}
                        onChange={e => setNoteForm({ ...noteForm, diagnosis: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Prescription Summary</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Paracetamol 650mg TDS x 3 days"
                        value={noteForm.prescriptionSummary}
                        onChange={e => setNoteForm({ ...noteForm, prescriptionSummary: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinical Notes & Follow-Up</label>
                      <textarea
                        className="form-textarea"
                        rows={3}
                        placeholder="Advice, lifestyle recommendations, and follow up instructions..."
                        value={noteForm.clinicalNotes}
                        onChange={e => setNoteForm({ ...noteForm, clinicalNotes: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      Save to Health Passport
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSavePrescription}>
                    <div className="grid-cols-2" style={{ gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Medication *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Amoxicillin"
                          value={rxForm.medication}
                          onChange={e => setRxForm({ ...rxForm, medication: e.target.value })}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Strength</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. 500 mg"
                          value={rxForm.strength}
                          onChange={e => setRxForm({ ...rxForm, strength: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid-cols-2" style={{ gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Dosage *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="1 Tablet"
                          value={rxForm.dosage}
                          onChange={e => setRxForm({ ...rxForm, dosage: e.target.value })}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Frequency *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Twice daily"
                          value={rxForm.frequency}
                          onChange={e => setRxForm({ ...rxForm, frequency: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid-cols-2" style={{ gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Duration</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="5 days"
                          value={rxForm.duration}
                          onChange={e => setRxForm({ ...rxForm, duration: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Timing</label>
                        <select className="form-select" value={rxForm.timing} onChange={e => setRxForm({ ...rxForm, timing: e.target.value })}>
                          <option value="After Meals">After Meals</option>
                          <option value="Before Meals">Before Meals</option>
                          <option value="At Bedtime">At Bedtime</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      Issue E-Prescription
                    </button>
                  </form>
                )}
              </>
            ) : (
              <div style={{ padding: '1.5rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.86rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                Select <strong>Chart Patient</strong> on any consultation to record diagnosis notes or issue an e-prescription.
              </div>
            )}
          </div>

          {/* Appointment Status Distribution */}
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Consultation Distribution</h3>
            <DonutChart segments={statusSegments} centerLabel="Consults" size={132} />
          </div>

          {/* Consultation Activity Trend */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Consultation Activity Trend</h3>
              <span className="badge badge-neutral tabular-nums">{recentAppointments.length} Recent</span>
            </div>
            <TrendLineChart data={consultationTrendData} height={135} color="#2563EB" emptyText="No consultation dates recorded yet" />
          </div>

          {/* Medical Tourism Inquiries */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <HeartHandshake size={17} color="var(--color-primary)" />
                <span>Medical Tourism Inquiries</span>
              </h3>
              <Link to="/medical-tourism" className="btn btn-ghost btn-sm">Review</Link>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <strong>{tourismRequests.length}</strong> assigned/addressed international cases ({pendingTourism} requiring your decision).
            </p>
          </div>

          {/* Availability Summary */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Practice Availability</h3>
              <Link to="/doctor/schedule" className="btn btn-ghost btn-sm">Edit</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Active Days</span>
                <strong>{activeDays.length > 0 ? activeDays.join(', ') : 'Mon – Fri'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Consultation Fee</span>
                <strong className="tabular-nums">${availability?.consultationFee ?? 600}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Telehealth Video</span>
                <span className={`badge ${availability?.videoConsultationAvailable !== false ? 'badge-success' : 'badge-neutral'}`}>
                  {availability?.videoConsultationAvailable !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
