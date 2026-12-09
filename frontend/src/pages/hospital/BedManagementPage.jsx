import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, EmptyState } from '../../components/common/UiPrimitives';
import { Bed, RefreshCw, Search } from 'lucide-react';

export default function BedManagementPage() {
  const [beds, setBeds] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBeds = async () => {
    try {
      setLoading(true);
      const res = await api.getHospitalBeds();
      setBeds(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.message || 'Failed to load beds');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBeds();
  }, []);

  const handleStatusChange = async (bedId, newStatus) => {
    setUpdatingId(bedId);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateBedStatus(bedId, { status: newStatus });
      setBeds(prev => prev.map(b => b.id === bedId ? updated : b));
      setSuccess(`Bed ${updated.bedNumber} updated to ${newStatus}`);
    } catch (err) {
      setError(err.message || 'Failed to update bed');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredBeds = beds.filter(b => {
    const matchesStatus = filterStatus === 'ALL' || b.status === filterStatus;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = !q ||
      (b.bedNumber || '').toLowerCase().includes(q) ||
      (b.wardName || '').toLowerCase().includes(q) ||
      (b.bedType || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const availableCount = beds.filter(b => b.status === 'AVAILABLE').length;
  const occupiedCount = beds.filter(b => b.status === 'OCCUPIED').length;
  const maintenanceCount = beds.filter(b => b.status === 'MAINTENANCE').length;

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital', to: '/hospital/dashboard' }, { label: 'Bed Inventory' }]}
        title="Hospital Bed Inventory Management"
        subtitle="Real-time bed telemetry and dynamic status allocation across wards and ICUs."
        actions={
          <button type="button" onClick={loadBeds} className="btn btn-secondary">
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      {/* Filter Pills + Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="hs-pill-group">
          {[
            { id: 'ALL', label: `All Beds (${beds.length})` },
            { id: 'AVAILABLE', label: `Available (${availableCount})` },
            { id: 'OCCUPIED', label: `Occupied (${occupiedCount})` },
            { id: 'MAINTENANCE', label: `Maintenance (${maintenanceCount})` },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`hs-pill${filterStatus === tab.id ? ' active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="input-icon-wrap" style={{ minWidth: '230px' }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search bed number or ward..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingTop: '0.45rem', paddingBottom: '0.45rem', fontSize: '0.84rem' }}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="skeleton-loading" style={{ height: '160px' }} />
          ))}
        </div>
      ) : filteredBeds.length === 0 ? (
        <EmptyState
          icon={Bed}
          title="No beds match this filter"
          description="Adjust the status filter or search query to inspect other hospital beds."
        />
      ) : (
        <div className="grid-cols-3">
          {filteredBeds.map(bed => {
            const isAvail = bed.status === 'AVAILABLE';
            const isOcc = bed.status === 'OCCUPIED';
            return (
              <div key={bed.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.9rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div className="kpi-icon-box" style={{
                        background: isAvail ? '#ECFDF5' : isOcc ? '#FEF2F2' : '#FFFBEB',
                        color: isAvail ? 'var(--color-success)' : isOcc ? 'var(--color-danger)' : 'var(--color-warning)'
                      }}>
                        <Bed size={19} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>Bed {bed.bedNumber}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }} className="tabular-nums">
                          {bed.bedType} • ${bed.dailyCharge}/day
                        </div>
                      </div>
                    </div>

                    <span className={`badge ${isAvail ? 'badge-success' : isOcc ? 'badge-danger' : 'badge-warning'}`}>
                      {bed.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Ward: <strong style={{ color: 'var(--text-primary)' }}>{bed.wardName || 'General Ward'}</strong>
                    {bed.patientName && (
                      <div style={{ marginTop: '0.2rem' }}>
                        Admitted: <strong style={{ color: 'var(--text-primary)' }}>{bed.patientName}</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', gap: '0.45rem' }}>
                  {bed.status !== 'AVAILABLE' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'AVAILABLE')}
                      className="btn btn-emerald btn-sm"
                      style={{ flex: 1 }}
                    >
                      Set Available
                    </button>
                  )}
                  {bed.status !== 'OCCUPIED' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'OCCUPIED')}
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, color: 'var(--color-danger)' }}
                    >
                      Occupy
                    </button>
                  )}
                  {bed.status !== 'MAINTENANCE' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'MAINTENANCE')}
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, color: 'var(--color-warning)' }}
                    >
                      Maintenance
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
