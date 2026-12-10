import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, EmptyState } from '../../components/common/UiPrimitives';
import {
  Search,
  Stethoscope,
  Star,
  Building2,
  Award,
  RotateCcw,
  CalendarPlus
} from 'lucide-react';

const SPECIALTIES = [
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'General Medicine',
  'Oncology',
  'Gynecology',
  'Endocrinology',
  'Gastroenterology'
];

export default function DoctorSearchPage() {
  const { isPatient } = useAuth();
  const [searchParams] = useSearchParams();
  const initialHospitalId = searchParams.get('hospitalId') || '';
  const initialSpecialization = searchParams.get('specialization') || '';
  const initialQuery = searchParams.get('query') || '';

  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState(initialQuery);
  const [specialization, setSpecialization] = useState(initialSpecialization);
  const [hospitalId, setHospitalId] = useState(initialHospitalId);

  useEffect(() => {
    setQuery(searchParams.get('query') || '');
    if (searchParams.get('specialization')) {
      setSpecialization(searchParams.get('specialization'));
    }
    if (searchParams.get('hospitalId')) {
      setHospitalId(searchParams.get('hospitalId'));
    }
  }, [searchParams]);

  useEffect(() => {
    api.searchHospitals()
      .then((data) => setHospitals(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const fetchDoctors = async (q = query, spec = specialization, hosp = hospitalId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.searchDoctors(q, spec, hosp);
      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Unable to load doctors directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors(query, specialization, hospitalId);
  }, [specialization, hospitalId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors(query, specialization, hospitalId);
  };

  const handleReset = () => {
    setQuery('');
    setSpecialization('');
    setHospitalId('');
    fetchDoctors('', '', '');
  };

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Directory' }, { label: 'Doctors' }]}
        title="Find Board-Certified Specialists"
        subtitle="Review medical qualifications, hospital affiliations, consultation fees, and reserve slots online."
        actions={
          isPatient ? (
            <Link to="/appointments/book" className="btn btn-primary">
              <CalendarPlus size={16} />
              <span>Book Appointment</span>
            </Link>
          ) : null
        }
      />

      {/* Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="card"
        style={{
          padding: '1.15rem',
          marginBottom: '1.15rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr)) auto',
          gap: '0.85rem',
          alignItems: 'end'
        }}
      >
        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Doctor or Keyword</label>
          <div className="input-icon-wrap">
            <Search size={16} className="input-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="Dr. Jenkins, Cardiology..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Specialization</label>
          <select
            className="form-select"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
          >
            <option value="">All Specialties</option>
            {SPECIALTIES.map((spec) => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Hospital Affiliation</label>
          <select
            className="form-select"
            value={hospitalId}
            onChange={(e) => setHospitalId(e.target.value)}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.hospitalName} ({h.city})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary">
            <Search size={15} /> Search
          </button>
          {(query || specialization || hospitalId) && (
            <button type="button" className="btn btn-secondary" onClick={handleReset} title="Reset filters">
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      </form>

      {/* Specialty Pills */}
      <div className="hs-pill-group" style={{ marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setSpecialization('')}
          className={`hs-pill${!specialization ? ' active' : ''}`}
        >
          All Specialties
        </button>
        {SPECIALTIES.map((spec) => (
          <button
            key={spec}
            type="button"
            onClick={() => setSpecialization(specialization === spec ? '' : spec)}
            className={`hs-pill${specialization === spec ? ' active' : ''}`}
          >
            {spec}
          </button>
        ))}
      </div>

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {loading ? (
        <div className="grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-loading" style={{ height: '270px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors match your filters"
          description="Try selecting another medical specialty or clearing your hospital filter."
          action={<button type="button" onClick={handleReset} className="btn btn-primary">Clear Filters</button>}
        />
      ) : (
        <div className="grid-cols-3">
          {doctors.map((doc) => {
            const name = doc.fullName || `Dr. ${doc.firstName || ''} ${doc.lastName || ''}`.trim();
            const initials = `${doc.firstName?.[0] || ''}${doc.lastName?.[0] || ''}`.toUpperCase() || 'DR';
            return (
              <div key={doc.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start', marginBottom: '0.9rem' }}>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '14px',
                      background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}>
                      {doc.imageUrl ? (
                        <img src={doc.imageUrl} alt={name} onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : initials}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                        <span className="badge badge-primary">{doc.specialization}</span>
                        <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                          <Star size={13} fill="#F59E0B" color="#F59E0B" />
                          {doc.rating ? Number(doc.rating).toFixed(1) : '4.9'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{name}</h3>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '2px' }}>
                        <Award size={13} color="var(--color-primary)" />
                        <span>{doc.qualification || 'MBBS, MD'} • {doc.experienceYears ?? 8} yrs exp</span>
                      </div>
                    </div>
                  </div>

                  <div style={{
                    padding: '0.7rem 0.85rem',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '0.85rem',
                    fontSize: '0.82rem'
                  }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Building2 size={14} color="var(--color-primary)" />
                      <span>{doc.hospitalName || 'Health-Sphere Network Center'}</span>
                    </div>
                    {doc.medicalCouncil && (
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {doc.medicalCouncil} • Reg: {doc.registrationNumber}
                      </div>
                    )}
                  </div>

                  <p style={{
                    fontSize: '0.83rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {doc.bio || 'Board-certified specialist committed to evidence-based diagnosis and patient-centered clinical care.'}
                  </p>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Consultation Fee</div>
                    <div className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                      ${doc.consultationFee ?? 0}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/doctors/${doc.id}`} className="btn btn-secondary btn-sm">Profile</Link>
                    {isPatient && (
                      <Link to={`/appointments/book?doctorId=${doc.id}`} className="btn btn-primary btn-sm">Book</Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
