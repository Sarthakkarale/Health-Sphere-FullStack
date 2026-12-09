import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader } from '../../components/common/UiPrimitives';
import { LifeBuoy, PhoneCall, Bed, Building2, Stethoscope, Plane, ShieldCheck } from 'lucide-react';

export default function HospitalHelpPage() {
  const [hotlines, setHotlines] = useState([]);

  useEffect(() => {
    api.getEmergencyContacts()
      .then((res) => setHotlines(Array.isArray(res?.hotlines) ? res.hotlines : []))
      .catch(() => setHotlines([]));
  }, []);

  const guides = [
    {
      title: 'Doctors & Department Staffing',
      icon: Stethoscope,
      to: '/hospital/doctors',
      desc: 'Associate verified specialists with your hospital and designate department heads inside Departments.',
    },
    {
      title: 'Live Bed & Ward Telemetry',
      icon: Bed,
      to: '/hospital/beds',
      desc: 'Add new beds to your wards and switch bed statuses across Available, Occupied, Reserved, and Maintenance.',
    },
    {
      title: 'Medical Tourism Coordination',
      icon: Plane,
      to: '/medical-tourism',
      desc: 'Review international inquiries, request diagnostic records, assign specialist doctors, and update care status.',
    },
    {
      title: 'Accreditation & Facility Settings',
      icon: ShieldCheck,
      to: '/hospital/settings',
      desc: 'Keep your emergency contact lines, address, and 24/7 ambulance availability current for patient triage.',
    },
  ];

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Support', to: '/hospital/dashboard' }, { label: 'Help Center' }]}
        title="Hospital Operations Help Center"
        subtitle="Operational guidance for hospital workflows, bed telemetry, staffing, and national emergency hotlines."
      />

      <div className="grid-cols-2" style={{ marginBottom: '1.5rem' }}>
        {guides.map((g) => {
          const Icon = g.icon;
          return (
            <Link key={g.title} to={g.to} className="card card-interactive" style={{ textDecoration: 'none', display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
              <div className="kpi-icon-box" style={{ background: 'var(--primary-50)', color: 'var(--color-primary)', flexShrink: 0 }}>
                <Icon size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{g.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{g.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <LifeBuoy size={18} color="var(--color-primary)" /> Integrated Dispatch & Support Helplines
        </h3>
        {hotlines.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            For accreditation updates or platform support, contact your Health-Sphere platform administrator.
          </p>
        ) : (
          <div className="grid-cols-3">
            {hotlines.map((hl, idx) => (
              <div key={idx} style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{hl.service}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0.45rem' }}>{hl.desc}</div>
                <a href={`tel:${hl.number}`} className="badge badge-primary" style={{ textDecoration: 'none' }}>
                  <PhoneCall size={11} /> {hl.number}
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
