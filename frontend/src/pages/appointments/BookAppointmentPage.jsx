import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/UiPrimitives';
import {
  Calendar,
  Clock,
  Video,
  Building2,
  Stethoscope,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialDocId = searchParams.get('doctorId') || '';

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(initialDocId);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [consultationType, setConsultationType] = useState('IN_CLINIC');
  const [reason, setReason] = useState('');

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.searchDoctors()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setDoctors(list);
        if (initialDocId) {
          const match = list.find((d) => String(d.id) === String(initialDocId));
          if (match) setSelectedDoctor(match);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingDoctors(false));
  }, [initialDocId]);

  useEffect(() => {
    if (selectedDoctorId) {
      const match = doctors.find((d) => String(d.id) === String(selectedDoctorId));
      setSelectedDoctor(match || null);
    } else {
      setSelectedDoctor(null);
    }
    setSelectedTime('');
  }, [selectedDoctorId, doctors]);

  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) {
      setSlots([]);
      return;
    }

    setLoadingSlots(true);
    setSelectedTime('');
    setError(null);

    api.getDoctorSlots(selectedDoctorId, selectedDate)
      .then((data) => {
        setSlots(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        const defaultTimes = [
          '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
          '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
          '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
        ];
        setSlots(defaultTimes);
      })
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctorId, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!selectedDoctorId) {
      setError('Please select a medical specialist.');
      return;
    }

    if (!selectedDate || !selectedTime) {
      setError('Please select both an appointment date and a time slot.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        bookingType: 'DOCTOR',
        doctorId: parseInt(selectedDoctorId, 10),
        hospitalId: selectedDoctor?.hospitalId || null,
        specialty: selectedDoctor?.specialization || 'General Consultation',
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        consultationType,
        reason: reason.trim() || 'General Medical Consultation',
      };

      const result = await api.bookAppointment(payload);
      setBookingSuccess(result || payload);
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('conflict') || msg.toLowerCase().includes('already booked')) {
        setError('Double-Booking Conflict: This time slot was just reserved by another patient. Please pick an alternate time slot.');
      } else {
        setError(msg || 'Failed to book appointment. Please check availability and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingSuccess) {
    return (
      <div className="page-wrapper" style={{ maxWidth: '620px', paddingTop: '2.5rem' }}>
        <div className="card" style={{ padding: '2.25rem', textAlign: 'center', borderColor: '#A7F3D0' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: '#ECFDF5',
            color: 'var(--color-success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <CheckCircle2 size={32} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
            Appointment Confirmed
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Your consultation slot has been locked and added to your schedule.
          </p>

          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.15rem',
            textAlign: 'left',
            marginBottom: '1.5rem',
            fontSize: '0.88rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Doctor</span>
              <strong>{selectedDoctor?.fullName || bookingSuccess.doctorName || 'Specialist'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Specialty</span>
              <span>{selectedDoctor?.specialization || bookingSuccess.specialty || 'Clinical Care'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Date & Time</span>
              <strong className="tabular-nums">{selectedDate} at {selectedTime}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Consultation Mode</span>
              <span>{consultationType === 'VIDEO' ? 'Video Telehealth' : 'In-Clinic Visit'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.45rem', borderTop: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Consultation Fee</span>
              <strong className="tabular-nums" style={{ color: 'var(--color-primary)' }}>
                ${selectedDoctor?.consultationFee ?? bookingSuccess.fee ?? 0}
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/appointments/history" className="btn btn-primary">
              <span>View Appointments</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/patient/dashboard" className="btn btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Appointments', to: '/appointments/history' }, { label: 'Book' }]}
        title="Book Clinical Appointment"
        subtitle="Select a specialist, choose an available time slot, and confirm with atomic double-booking protection."
      />

      {error && (
        <div className="hs-alert hs-alert-error">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="split-grid-aside">
        {/* Left: Booking Steps */}
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">1. Select Medical Specialist *</label>
            {loadingDoctors ? (
              <div className="skeleton-loading" style={{ height: '42px' }} />
            ) : (
              <select
                className="form-select"
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                required
              >
                <option value="">-- Choose a specialist --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName} — {d.specialization} (${d.consultationFee})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">2. Appointment Date *</label>
            <input
              type="date"
              className="form-input"
              min={new Date().toISOString().split('T')[0]}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              3. Available Time Slots *
            </label>
            {!selectedDoctorId ? (
              <div style={{ padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Select a specialist above to load available appointment slots.
              </div>
            ) : loadingSlots ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
                <span>Checking slot availability...</span>
              </div>
            ) : slots.length === 0 ? (
              <div className="hs-alert hs-alert-warning" style={{ marginBottom: 0 }}>
                No available slots found for this date. Try selecting another weekday.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))', gap: '0.55rem' }}>
                {slots.map((slot, idx) => {
                  const time = typeof slot === 'string' ? slot : slot.slotTime;
                  const isBooked = typeof slot === 'object' && slot.booked;
                  const isSelected = selectedTime === time;

                  return (
                    <button
                      type="button"
                      key={idx}
                      disabled={isBooked}
                      onClick={() => setSelectedTime(time)}
                      className="tabular-nums"
                      style={{
                        padding: '0.58rem 0.4rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        border: isSelected
                          ? '1.5px solid var(--color-primary)'
                          : '1px solid var(--border-strong)',
                        background: isSelected
                          ? 'var(--color-primary)'
                          : isBooked
                          ? 'var(--bg-muted)'
                          : 'var(--bg-surface)',
                        color: isSelected
                          ? '#FFFFFF'
                          : isBooked
                          ? 'var(--text-muted)'
                          : 'var(--text-primary)',
                        cursor: isBooked ? 'not-allowed' : 'pointer',
                        textDecoration: isBooked ? 'line-through' : 'none',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              4. Mode of Consultation
            </label>
            <div className="grid-cols-2" style={{ gap: '0.75rem' }}>
              {[
                { id: 'IN_CLINIC', label: 'Hospital In-Clinic', desc: 'In-person visit', icon: Building2 },
                { id: 'VIDEO', label: 'Video Telehealth', desc: 'Encrypted video room', icon: Video }
              ].map((mode) => {
                const Icon = mode.icon;
                const active = consultationType === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setConsultationType(mode.id)}
                    style={{
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: active ? '1.5px solid var(--color-primary)' : '1px solid var(--border-color)',
                      background: active ? 'var(--primary-50)' : 'var(--bg-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <Icon size={18} color={active ? 'var(--color-primary)' : 'var(--text-secondary)'} />
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-primary)' }}>{mode.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{mode.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">5. Reason for Visit / Symptoms</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Briefly describe your symptoms or consultation purpose..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        {/* Right: Summary Sidebar */}
        <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 18px)' }}>
          <div className="card" style={{ borderColor: 'var(--primary-200)', boxShadow: 'var(--shadow-md)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
              Consultation Summary
            </h3>

            {selectedDoctor ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="kpi-icon-box" style={{ background: 'var(--primary-50)', color: 'var(--color-primary)' }}>
                    <Stethoscope size={19} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{selectedDoctor.fullName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-primary)', fontWeight: 600 }}>{selectedDoctor.specialization}</div>
                  </div>
                </div>

                <div style={{ padding: '0.75rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Building2 size={13} /> Facility</span>
                    <strong style={{ textAlign: 'right' }}>{selectedDoctor.hospitalName || 'Partner Center'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={13} /> Date</span>
                    <strong className="tabular-nums">{selectedDate}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={13} /> Time</span>
                    <strong className="tabular-nums" style={{ color: selectedTime ? 'var(--color-success)' : 'var(--text-muted)' }}>
                      {selectedTime || 'Select slot'}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                  <span style={{ fontWeight: 600 }}>Consultation Fee</span>
                  <span className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                    ${selectedDoctor.consultationFee ?? 0}
                  </span>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                Select a specialist and slot to inspect the fee summary and confirm your booking.
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting || !selectedDoctorId || !selectedDate || !selectedTime}
              style={{ width: '100%' }}
            >
              {submitting ? 'Reserving Slot...' : 'Confirm Appointment'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.85rem' }}>
              <ShieldCheck size={14} />
              <span>Protected by atomic slot locking</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
