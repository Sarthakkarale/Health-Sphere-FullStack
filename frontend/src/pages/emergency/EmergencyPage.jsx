import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/UiPrimitives';
import {
  PhoneCall,
  Ambulance,
  MapPin,
  Bed,
  ShieldAlert,
  Navigation,
  HeartPulse,
  AlertTriangle
} from 'lucide-react';

export default function EmergencyPage() {
  const { user, isPatient } = useAuth();
  const [emergencyData, setEmergencyData] = useState(null);
  const [vitals, setVitals] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getEmergencyContacts().catch(() => null),
      api.searchHospitals().catch(() => []),
      isPatient ? api.getPatientVitals().catch(() => null) : Promise.resolve(null)
    ])
      .then(([contacts, hospList, vitalData]) => {
        setEmergencyData(contacts);
        setHospitals(Array.isArray(hospList) ? hospList : []);
        setVitals(vitalData);
      })
      .finally(() => setLoading(false));
  }, [isPatient]);

  const emergencyHospitals = emergencyData?.emergencyHospitals?.length > 0
    ? emergencyData.emergencyHospitals
    : hospitals.filter(h => h.emergencyServices24x7 !== false);

  const hotlines = emergencyData?.hotlines || [
    { service: 'National Emergency Helpline', number: '112', desc: 'All-in-one emergency SOS support' },
    { service: 'Ambulance Support Service', number: '108', desc: '24/7 Rapid Response Medical Emergency Unit' },
    { service: 'Medical Helpline', number: '102', desc: 'Urgent patient transport' }
  ];

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Urgent Care' }, { label: 'Emergency SOS' }]}
        title="Emergency Assistance & Trauma Dispatch"
        subtitle="Immediate access to emergency hotlines, 24/7 trauma centers, and your medical alert profile."
      />

      {/* Urgent SOS Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #B91C1C 0%, #EF4444 100%)',
        borderRadius: 'var(--radius-xl)',
        color: '#FFFFFF',
        padding: '2rem',
        marginBottom: '1.5rem',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ maxWidth: '600px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: 'rgba(255,255,255,0.18)', padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            <ShieldAlert size={14} /> Immediate Medical Triage
          </div>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.4rem' }}>
            24/7 Emergency Hotlines
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.92rem', lineHeight: 1.55 }}>
            If you or someone nearby experiences acute chest pain, severe bleeding, stroke symptoms, or breathing distress, call emergency dispatch immediately.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <a href="tel:112" className="btn btn-lg" style={{ background: '#FFFFFF', color: '#B91C1C', fontWeight: 800 }}>
            <PhoneCall size={18} /> Dial 112 / 911
          </a>
          <a href="tel:108" className="btn btn-lg" style={{ background: 'rgba(0,0,0,0.22)', color: '#FFFFFF', border: '1.5px solid rgba(255,255,255,0.75)' }}>
            <Ambulance size={18} /> Ambulance (108)
          </a>
        </div>
      </div>

      {/* National Hotlines Strip */}
      <div className="grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        {hotlines.slice(0, 3).map((hl, idx) => (
          <a key={idx} href={`tel:${hl.number}`} className="card card-interactive" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{hl.service}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{hl.desc}</div>
            </div>
            <span className="badge badge-danger tabular-nums" style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>{hl.number}</span>
          </a>
        ))}
      </div>

      <div className="split-grid-aside">
        {/* Left: 24/7 Trauma Centers */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>24/7 Emergency & Trauma Centers</h3>
            <span className="badge badge-success">{emergencyHospitals.length} Online</span>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[1, 2].map(i => <div key={i} className="skeleton-loading" style={{ height: '130px' }} />)}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {(emergencyHospitals.length > 0 ? emergencyHospitals : hospitals).map((hosp) => {
                const name = hosp.hospitalName || hosp.name || 'Emergency Center';
                const phone = hosp.emergencyPhone || hosp.contact || '108';
                return (
                  <div key={hosp.id} className="card" style={{ borderLeft: '4px solid var(--color-danger)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '220px' }}>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                        <span className="badge badge-danger">24/7 Trauma Unit</span>
                        <span className="badge badge-success tabular-nums">
                          <Bed size={11} /> {hosp.availableBeds ?? 0} Beds Available
                        </span>
                      </div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{name}</h4>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={13} color="var(--color-primary)" />
                        <span>{[hosp.address, hosp.city, hosp.state].filter(Boolean).join(', ')}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: '155px' }}>
                      <a href={`tel:${phone}`} className="btn btn-danger btn-sm">
                        <PhoneCall size={14} /> Call ({phone})
                      </a>
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(`${name} ${hosp.city || ''}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <Navigation size={14} /> Directions
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Medical Alert ID & Red Flag Symptoms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card" style={{ borderColor: '#FECACA' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <HeartPulse size={18} /> Medical Alert ID
              </h3>
              <span className="badge badge-danger">Emergency Ready</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Patient Name</div>
                <strong>{user?.name || 'Guest / Unauthenticated'}</strong>
              </div>
              <div className="grid-cols-2" style={{ gap: '0.6rem' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Blood Group</div>
                  <strong style={{ color: 'var(--color-danger)' }}>{vitals?.bloodGroup || user?.bloodGroup || 'O+'}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Allergies</div>
                  <strong>{vitals?.allergies || 'None logged'}</strong>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Emergency Contact</div>
                <strong>{vitals?.emergencyContact || user?.phone || 'Not logged'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Chronic Conditions</div>
                <span style={{ color: 'var(--text-secondary)' }}>{vitals?.chronicConditions || 'None logged'}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={17} color="var(--color-warning)" /> Red-Flag Symptoms
            </h3>
            <ul style={{ paddingLeft: '1.15rem', fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              <li>Crushing chest pain radiating to arm or jaw</li>
              <li>Sudden facial drooping or arm weakness</li>
              <li>Severe shortness of breath or cyanosis</li>
              <li>Uncontrolled bleeding or major trauma</li>
              <li>Loss of consciousness or seizure</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
