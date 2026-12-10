import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState } from '../../components/common/UiPrimitives';
import {
  Search,
  MapPin,
  Star,
  Bed,
  Building2,
  ShieldCheck,
  Scale,
  ArrowRight,
  Ambulance,
  RotateCcw,
  AlertCircle
} from 'lucide-react';

export default function HospitalSearchPage() {
  const navigate = useNavigate();
  const { isPatient } = useAuth();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const [hospitals, setHospitals] = useState([]);
  const [allHospitals, setAllHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [error, setError] = useState(null);
  const [compareNotice, setCompareNotice] = useState('');

  useEffect(() => {
    setSearchQuery(searchParams.get('query') || '');
  }, [searchParams]);

  const fetchHospitals = useCallback(async (q = searchQuery, city = selectedCity, type = selectedType, silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await api.searchHospitals(q, city, type);
      const list = Array.isArray(data) ? data : [];
      setHospitals(list);
      if (!q && !city && !type) {
        setAllHospitals(list);
      }
    } catch (err) {
      if (!silent) setError('Unable to load hospitals. Please try again.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [searchQuery, selectedCity, selectedType]);

  useEffect(() => {
    fetchHospitals(searchQuery, selectedCity, selectedType, false);
  }, [selectedCity, selectedType]);

  useRealtimeRefresh(['BED_UPDATED', 'VERIFICATION_UPDATED'], () => {
    fetchHospitals(searchQuery, selectedCity, selectedType, true);
  });

  const cities = useMemo(() => {
    const source = allHospitals.length > 0 ? allHospitals : hospitals;
    return Array.from(new Set(source.map(h => h.city).filter(Boolean)));
  }, [allHospitals, hospitals]);

  const types = useMemo(() => {
    const source = allHospitals.length > 0 ? allHospitals : hospitals;
    return Array.from(new Set(source.map(h => h.hospitalType).filter(Boolean)));
  }, [allHospitals, hospitals]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHospitals(searchQuery, selectedCity, selectedType);
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedType('');
    fetchHospitals('', '', '');
  };

  const toggleCompare = (hospitalId) => {
    setCompareNotice('');
    if (selectedForCompare.includes(hospitalId)) {
      setSelectedForCompare(selectedForCompare.filter((id) => id !== hospitalId));
    } else {
      if (selectedForCompare.length >= 3) {
        setCompareNotice('You can compare a maximum of 3 hospitals at a time.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, hospitalId]);
    }
  };

  const handleCompareClick = () => {
    if (selectedForCompare.length < 2) {
      setCompareNotice('Select at least 2 hospitals to compare side-by-side.');
      return;
    }
    navigate(`/hospitals/compare?ids=${selectedForCompare.join(',')}`);
  };

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Directory' }, { label: 'Hospitals' }]}
        title="Certified Healthcare Centers"
        subtitle="Explore accredited hospitals, inspect live bed availability, and compare clinical infrastructure."
        actions={
          isPatient ? (
            <Link to="/hospitals/compare" className="btn btn-secondary">
              <Scale size={16} />
              <span>Compare Matrix</span>
            </Link>
          ) : null
        }
      />

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="card"
        style={{
          padding: '1.15rem',
          marginBottom: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr)) auto',
          gap: '0.85rem',
          alignItems: 'end'
        }}
      >
        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Hospital or Keyword
          </label>
          <div className="input-icon-wrap">
            <Search size={16} className="input-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="City Care, Apex, Super-Specialty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
            City
          </label>
          <select
            className="form-select"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Facility Type
          </label>
          <select
            className="form-select"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="">All Types</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary">
            <Search size={15} /> Search
          </button>
          {(searchQuery || selectedCity || selectedType) && (
            <button type="button" className="btn btn-secondary" onClick={handleReset} title="Reset filters">
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      </form>

      {compareNotice && (
        <div className="hs-alert hs-alert-warning">
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{compareNotice}</span>
        </div>
      )}

      {/* Floating Compare Bar (Patient Only) */}
      {isPatient && selectedForCompare.length > 0 && (
        <div
          style={{
            position: 'sticky',
            top: 'calc(var(--header-height) + 10px)',
            zIndex: 30,
            background: 'var(--slate-900)',
            color: '#FFFFFF',
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem' }}>
            <Scale size={18} color="#38BDF8" />
            <span>
              <strong>{selectedForCompare.length}</strong> of 3 hospitals selected for comparison
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setSelectedForCompare([])}
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleCompareClick}
              disabled={selectedForCompare.length < 2}
              className="btn btn-primary btn-sm"
            >
              Compare Side-by-Side <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {loading ? (
        <div className="grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-loading" style={{ height: '380px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : hospitals.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching hospitals found"
          description="Try adjusting your search keywords, city filter, or facility type to discover accredited centers."
          action={<button type="button" onClick={handleReset} className="btn btn-primary">Reset Filters</button>}
        />
      ) : (
        <div className="grid-cols-3">
          {hospitals.map((hosp) => {
            const isComparing = selectedForCompare.includes(hosp.id);
            const name = hosp.hospitalName || hosp.name || 'Certified Medical Center';
            const type = hosp.hospitalType || hosp.facilityType || 'Multi-Specialty';
            const ratingVal = hosp.rating ? Number(hosp.rating).toFixed(1) : '4.8';
            const reviewsCount = hosp.reviewCount ?? hosp.totalReviews ?? 0;
            const availBeds = hosp.availableBeds ?? 0;
            const totalBeds = hosp.totalBeds ?? 0;
            const isVerified = hosp.verificationStatus === 'VERIFIED';

            return (
              <div
                key={hosp.id}
                className="card card-interactive"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  border: isComparing ? '2px solid var(--color-primary)' : '1px solid var(--border-color)'
                }}
              >
                {/* Hospital Image Banner */}
                <div style={{ position: 'relative', height: '165px', background: 'linear-gradient(135deg, #1E3A8A 0%, #06B6D4 100%)', overflow: 'hidden' }}>
                  {hosp.imageUrl ? (
                    <img
                      src={hosp.imageUrl}
                      alt={name}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.75)' }}>
                      <Building2 size={46} />
                    </div>
                  )}
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(23,32,51,0.12) 0%, rgba(23,32,51,0.68) 100%)'
                  }} />
                  <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: 'rgba(255,255,255,0.94)', color: 'var(--text-primary)' }}>
                      {type}
                    </span>
                    {isVerified && (
                      <span className="badge badge-success">
                        <ShieldCheck size={11} /> Verified
                      </span>
                    )}
                  </div>
                  <div style={{
                    position: 'absolute',
                    bottom: '0.75rem',
                    right: '0.75rem',
                    background: 'rgba(23,32,51,0.86)',
                    color: '#FFFFFF',
                    padding: '0.25rem 0.55rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <Star size={12} fill="#F59E0B" color="#F59E0B" />
                    <span className="tabular-nums">{ratingVal}</span>
                    <span style={{ opacity: 0.75, fontWeight: 500 }}>({reviewsCount})</span>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                      {name}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={14} style={{ flexShrink: 0, color: 'var(--color-primary)' }} />
                      <span>{[hosp.address, hosp.city, hosp.state].filter(Boolean).join(', ')}</span>
                    </div>
                  </div>

                  {/* Capacity & Emergency Metrics */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.65rem',
                    padding: '0.75rem',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.78rem'
                  }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>Available Beds</div>
                      <div className="tabular-nums" style={{ fontWeight: 700, color: availBeds > 10 ? 'var(--color-success)' : 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Bed size={14} /> {availBeds} / {totalBeds}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', marginBottom: '2px' }}>Emergency Care</div>
                      <div style={{ fontWeight: 600, color: hosp.emergencyServices24x7 ? 'var(--color-success)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Ambulance size={14} /> {hosp.emergencyServices24x7 ? '24/7 Active' : 'Standard Hours'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div style={{
                  padding: '0.9rem 1.25rem',
                  borderTop: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: isPatient ? 'space-between' : 'flex-end',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  {isPatient && (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isComparing}
                        onChange={() => toggleCompare(hosp.id)}
                        style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Compare</span>
                    </label>
                  )}

                  <Link to={`/hospitals/${hosp.id}`} className="btn btn-primary btn-sm">
                    <span>View Details</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
