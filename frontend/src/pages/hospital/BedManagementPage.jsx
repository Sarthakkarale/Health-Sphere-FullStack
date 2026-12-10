import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useRealtimeRefresh } from '../../context/RealtimeContext';
import { PageHeader, EmptyState, Modal } from '../../components/common/UiPrimitives';
import { Bed, RefreshCw, Search, Plus } from 'lucide-react';

export default function BedManagementPage() {
  const [searchParams] = useSearchParams();
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newBed, setNewBed] = useState({
    bedNumber: '',
    wardId: '',
    bedType: 'Standard',
    status: 'AVAILABLE',
    dailyCharge: 1200,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const loadBeds = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [res, wardRes] = await Promise.all([
        api.getHospitalBeds(),
        api.getHospitalWards().catch(() => [])
      ]);
      setBeds(Array.isArray(res) ? res : []);
      const wList = Array.isArray(wardRes) ? wardRes : [];
      setWards(wList);
      if (wList.length > 0 && !newBed.wardId) {
        setNewBed(prev => ({ ...prev, wardId: String(wList[0].id) }));
      }
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load beds');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBeds(false);
  }, [loadBeds]);

  useRealtimeRefresh('BED_UPDATED', () => {
    loadBeds(true);
  });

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

  const handleCreateBed = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    setSuccess('');
    try {
      const created = await api.createHospitalBed({
        bedNumber: newBed.bedNumber,
        wardId: newBed.wardId ? Number(newBed.wardId) : null,
        bedType: newBed.bedType,
        status: newBed.status,
        dailyCharge: Number(newBed.dailyCharge) || 1200,
      });
      setBeds(prev => [...prev, created]);
      setShowAddModal(false);
      setNewBed(prev => ({ ...prev, bedNumber: '' }));
      setSuccess(`Bed ${created.bedNumber} added to inventory.`);
    } catch (err) {
      setError(err.message || 'Failed to add bed');
    } finally {
      setCreating(false);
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
  const reservedCount = beds.filter(b => b.status === 'RESERVED').length;
  const maintenanceCount = beds.filter(b => b.status === 'MAINTENANCE').length;

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Hospital', to: '/hospital/dashboard' }, { label: 'Beds' }]}
        title="Hospital Bed Inventory Management"
        subtitle="Real-time bed telemetry, new bed provisioning, and dynamic ward status allocation."
        actions={
          <>
            <button type="button" onClick={loadBeds} className="btn btn-secondary">
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            <button type="button" onClick={() => setShowAddModal(true)} className="btn btn-primary">
              <Plus size={15} />
              <span>Add Bed</span>
            </button>
          </>
        }
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      {/* Visual Occupancy Distribution Bar (real DB counts) */}
      {!loading && beds.length > 0 && (
        <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>Live Bed Capacity Allocation</strong>
            <span className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              {Math.round((occupiedCount / beds.length) * 100)}% Occupied • {availableCount} Available of {beds.length} Total
            </span>
          </div>
          <div style={{ display: 'flex', height: '10px', borderRadius: 'var(--radius-full)', overflow: 'hidden', background: 'var(--bg-muted)' }}>
            {availableCount > 0 && <div style={{ width: `${(availableCount / beds.length) * 100}%`, background: 'var(--color-success)' }} title={`Available: ${availableCount}`} />}
            {occupiedCount > 0 && <div style={{ width: `${(occupiedCount / beds.length) * 100}%`, background: 'var(--color-danger)' }} title={`Occupied: ${occupiedCount}`} />}
            {reservedCount > 0 && <div style={{ width: `${(reservedCount / beds.length) * 100}%`, background: 'var(--color-primary)' }} title={`Reserved: ${reservedCount}`} />}
            {maintenanceCount > 0 && <div style={{ width: `${(maintenanceCount / beds.length) * 100}%`, background: 'var(--color-warning)' }} title={`Maintenance: ${maintenanceCount}`} />}
          </div>
        </div>
      )}

      {/* Filter Pills + Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="hs-pill-group">
          {[
            { id: 'ALL', label: `All Beds (${beds.length})` },
            { id: 'AVAILABLE', label: `Available (${availableCount})` },
            { id: 'OCCUPIED', label: `Occupied (${occupiedCount})` },
            { id: 'RESERVED', label: `Reserved (${reservedCount})` },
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
          description="Adjust the status filter, search query, or add a new bed to your inventory."
        />
      ) : (
        <div className="grid-cols-3">
          {filteredBeds.map(bed => {
            const isAvail = bed.status === 'AVAILABLE';
            const isOcc = bed.status === 'OCCUPIED';
            const isRes = bed.status === 'RESERVED';
            return (
              <div key={bed.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.9rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div className="kpi-icon-box" style={{
                        background: isAvail ? '#ECFDF5' : isOcc ? '#FEF2F2' : isRes ? '#EFF6FF' : '#FFFBEB',
                        color: isAvail ? 'var(--color-success)' : isOcc ? 'var(--color-danger)' : isRes ? 'var(--color-primary)' : 'var(--color-warning)'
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

                    <span className={`badge ${isAvail ? 'badge-success' : isOcc ? 'badge-danger' : isRes ? 'badge-primary' : 'badge-warning'}`}>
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

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                  {bed.status !== 'AVAILABLE' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'AVAILABLE')}
                      className="btn btn-emerald btn-sm"
                    >
                      Available
                    </button>
                  )}
                  {bed.status !== 'OCCUPIED' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'OCCUPIED')}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      Occupy
                    </button>
                  )}
                  {bed.status !== 'RESERVED' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'RESERVED')}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      Reserve
                    </button>
                  )}
                  {bed.status !== 'MAINTENANCE' && (
                    <button
                      type="button"
                      disabled={updatingId === bed.id}
                      onClick={() => handleStatusChange(bed.id, 'MAINTENANCE')}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--color-warning)' }}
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

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add Hospital Bed">
        <form onSubmit={handleCreateBed}>
          <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Bed Number *</label>
              <input
                type="text"
                className="form-input"
                required
                placeholder="e.g., ICU-104"
                value={newBed.bedNumber}
                onChange={(e) => setNewBed({ ...newBed, bedNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bed Type</label>
              <select className="form-select" value={newBed.bedType} onChange={(e) => setNewBed({ ...newBed, bedType: e.target.value })}>
                <option value="Standard">Standard</option>
                <option value="ICU">ICU</option>
                <option value="Ventilator">Ventilator</option>
                <option value="Semi-Private">Semi-Private</option>
                <option value="Deluxe">Deluxe</option>
              </select>
            </div>
          </div>

          <div className="grid-cols-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Ward</label>
              <select className="form-select" value={newBed.wardId} onChange={(e) => setNewBed({ ...newBed, wardId: e.target.value })}>
                {wards.length === 0 ? (
                  <option value="">Default General Ward</option>
                ) : (
                  wards.map((w) => (
                    <option key={w.id} value={w.id}>{w.name} ({w.wardType})</option>
                  ))
                )}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Daily Charge ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input"
                value={newBed.dailyCharge}
                onChange={(e) => setNewBed({ ...newBed, dailyCharge: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Adding...' : 'Add Bed'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
