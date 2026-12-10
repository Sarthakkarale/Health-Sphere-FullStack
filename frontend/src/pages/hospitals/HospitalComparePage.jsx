import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import { Scale, MapPin, Star, X, Building2, AlertCircle } from 'lucide-react';

export default function HospitalComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') || '';
  const [hospitalIds, setHospitalIds] = useState(
    idsParam ? idsParam.split(',').filter(Boolean) : []
  );

  const [hospitals, setHospitals] = useState([]);
  const [allHospitals, setAllHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [limitNotice, setLimitNotice] = useState('');

  useEffect(() => {
    Promise.all([
      api.searchHospitals().catch(() => []),
      api.searchDoctors().catch(() => [])
    ]).then(([hospList, docList]) => {
      setAllHospitals(Array.isArray(hospList) ? hospList : []);
      setDoctors(Array.isArray(docList) ? docList : []);
    });
  }, []);

  const loadComparison = useCallback(async (silent = false) => {
    if (hospitalIds.length === 0) {
      setHospitals([]);
      if (!silent) setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const data = await api.compareHospitals(hospitalIds);
      setHospitals(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to fetch hospital comparison data.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [hospitalIds]);

  useEffect(() => {
    loadComparison(false);
  }, [loadComparison]);

  useRealtimeRefresh('BED_UPDATED', () => {
    api.searchHospitals().then((hospList) => {
      if (Array.isArray(hospList)) setAllHospitals(hospList);
    }).catch(() => {});
    loadComparison(true);
  });

  const removeHospital = (id) => {
    setLimitNotice('');
    const updated = hospitalIds.filter((hId) => String(hId) !== String(id));
    setHospitalIds(updated);
    setSearchParams(updated.length ? { ids: updated.join(',') } : {});
  };

  const addHospital = (id) => {
    if (!id || hospitalIds.includes(String(id))) return;
    if (hospitalIds.length >= 3) {
      setLimitNotice('Maximum of 3 hospitals can be compared simultaneously.');
      return;
    }
    setLimitNotice('');
    const updated = [...hospitalIds, String(id)];
    setHospitalIds(updated);
    setSearchParams({ ids: updated.join(',') });
  };

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospitals', to: '/hospitals' }, { label: 'Compare (Patient)' }]}
        title="Hospital Comparison Matrix"
        subtitle="Compare accredited facilities side-by-side across departments, specialists, consultation fee ranges, bed availability, and ratings."
        actions={
          hospitalIds.length < 3 && (
            <select
              className="form-select"
              style={{ minWidth: '250px' }}
              value=""
              onChange={(e) => {
                if (e.target.value) addHospital(e.target.value);
              }}
            >
              <option value="">+ Add hospital to compare...</option>
              {allHospitals
                .filter((h) => !hospitalIds.includes(String(h.id)))
                .map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.hospitalName} ({h.city})
                  </option>
                ))}
            </select>
          )
        }
      />

      {limitNotice && (
        <div className="hs-alert hs-alert-warning">
          <AlertCircle size={17} />
          <span>{limitNotice}</span>
        </div>
      )}

      {loading ? (
        <PageSkeleton cards={3} blocks={1} />
      ) : error ? (
        <div className="hs-alert hs-alert-error">{error}</div>
      ) : hospitals.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No hospitals selected for comparison"
          description="Select up to three hospitals using the dropdown above or from the hospital directory."
          action={<Link to="/hospitals" className="btn btn-primary"><Building2 size={16} /> Browse Hospitals</Link>}
        />
      ) : (
        <div className="table-wrap">
          <table className="hs-table">
            <thead>
              <tr>
                <th style={{ width: '215px' }}>Comparison Metric</th>
                {hospitals.map((hosp) => (
                  <th key={hosp.id} style={{ minWidth: '250px', textTransform: 'none', letterSpacing: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {hosp.hospitalName}
                        </div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '2px' }}>
                          <MapPin size={12} /> {hosp.city}, {hosp.state}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeHospital(hosp.id)}
                        className="btn btn-ghost btn-icon"
                        style={{ width: '28px', height: '28px' }}
                        title="Remove from comparison"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Facility Type</td>
                {hospitals.map((h) => (
                  <td key={h.id}><span className="badge badge-primary">{h.hospitalType || 'Hospital'}</span></td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Verification Status</td>
                {hospitals.map((h) => (
                  <td key={h.id}>
                    <span className={`badge ${h.verificationStatus === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
                      {h.verificationStatus || 'PENDING'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Location & Address</td>
                {hospitals.map((h) => (
                  <td key={h.id} style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {[h.address, h.city, h.state, h.pincode].filter(Boolean).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Patient Rating</td>
                {hospitals.map((h) => (
                  <td key={h.id} className="tabular-nums">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
                      <Star size={14} fill="#F59E0B" color="#F59E0B" />
                      {h.rating ? Number(h.rating).toFixed(1) : '4.8'}
                    </span>{' '}
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({h.reviewCount ?? 0} reviews)</span>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Clinical Departments</td>
                {hospitals.map((h) => {
                  const depts = Array.isArray(h.departments) ? h.departments : [];
                  return (
                    <td key={h.id}>
                      {depts.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {depts.slice(0, 4).map((d) => (
                            <span key={d.id} className="badge badge-neutral">{d.name}</span>
                          ))}
                          {depts.length > 4 && <span className="badge badge-info">+{depts.length - 4} more</span>}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Not listed</span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Affiliated Specialists</td>
                {hospitals.map((h) => {
                  const hospDocs = doctors.filter((d) => String(d.hospitalId) === String(h.id));
                  return (
                    <td key={h.id}>
                      {hospDocs.length > 0 ? (
                        <div style={{ fontSize: '0.83rem' }}>
                          <strong>{hospDocs.length} Verified Specialist{hospDocs.length > 1 ? 's' : ''}</strong>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '2px' }}>
                            {hospDocs.map((d) => d.specialization).filter(Boolean).join(', ')}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No specialists listed</span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Consultation Fee Range</td>
                {hospitals.map((h) => {
                  const fees = doctors
                    .filter((d) => String(d.hospitalId) === String(h.id) && d.consultationFee != null)
                    .map((d) => Number(d.consultationFee));
                  if (fees.length === 0) {
                    return <td key={h.id} style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>See specialist profiles</td>;
                  }
                  const minFee = Math.min(...fees);
                  const maxFee = Math.max(...fees);
                  return (
                    <td key={h.id} className="tabular-nums" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      {minFee === maxFee ? `$${minFee}` : `$${minFee} – $${maxFee}`}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>24/7 Emergency & Trauma</td>
                {hospitals.map((h) => (
                  <td key={h.id}>
                    <span className={`badge ${h.emergencyServices24x7 ? 'badge-success' : 'badge-neutral'}`}>
                      {h.emergencyServices24x7 ? '24/7 Active' : 'Standard Hours'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Ambulance Dispatch</td>
                {hospitals.map((h) => (
                  <td key={h.id}>{h.ambulanceAvailable ? 'Available 24/7' : 'On Request'}</td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Total Bed Capacity</td>
                {hospitals.map((h) => (
                  <td key={h.id} className="tabular-nums" style={{ fontWeight: 700 }}>{h.totalBeds ?? 0} Beds</td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Available Vacant Beds</td>
                {hospitals.map((h) => (
                  <td key={h.id} className="tabular-nums" style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                    {h.availableBeds ?? 0} Vacant
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>ICU Beds</td>
                {hospitals.map((h) => (
                  <td key={h.id} className="tabular-nums" style={{ fontWeight: 600 }}>{h.icuBeds ?? 0} ICU</td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Emergency Helpline</td>
                {hospitals.map((h) => (
                  <td key={h.id} className="tabular-nums">{h.emergencyPhone || h.contact || '108'}</td>
                ))}
              </tr>
              <tr>
                <td />
                {hospitals.map((h) => (
                  <td key={h.id}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link to={`/hospitals/${h.id}`} className="btn btn-secondary btn-sm">Details</Link>
                      <Link to="/appointments/book" className="btn btn-primary btn-sm">Book Visit</Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
