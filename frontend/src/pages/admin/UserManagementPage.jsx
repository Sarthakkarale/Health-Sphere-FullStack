import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader, EmptyState } from '../../components/common/UiPrimitives';
import { Users, UserX, UserCheck, Search } from 'lucide-react';

const PAGE_SIZE = 10;

export default function UserManagementPage() {
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [filterRole, setFilterRole] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');

  useEffect(() => {
    const q = searchParams.get('query');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminUsers();
      setUsers(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [filterRole, searchTerm]);

  const handleStatusToggle = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setError('');
    try {
      await api.updateUserStatus(userId, newStatus);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      setSuccess(`User status updated to ${newStatus}`);
    } catch (err) {
      setError(err.message || 'Failed to update user status');
    }
  };

  const filtered = users.filter(u => {
    const matchesRole = filterRole === 'ALL' || u.role === filterRole;
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.uid || '').toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'User Directory' }]}
        title="User Directory & Permissions"
        subtitle="Inspect registered accounts, filter by clinical role, and manage account access status."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}
      {success && <div className="hs-alert hs-alert-success">{success}</div>}

      {/* Search & Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="input-icon-wrap" style={{ flex: 1, minWidth: '240px', maxWidth: '380px' }}>
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search by email or user UID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="hs-pill-group">
          {['ALL', 'PATIENT', 'DOCTOR', 'HOSPITAL', 'ADMIN'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setFilterRole(r)}
              className={`hs-pill${filterRole === r ? ' active' : ''}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="skeleton-loading" style={{ height: '320px' }} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching user accounts"
          description="Adjust your search query or role filter to view registered accounts."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="hs-table">
              <thead>
                <tr>
                  <th>User UID</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Created At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{u.uid}</td>
                    <td style={{ fontWeight: 600 }}>{u.email}</td>
                    <td>
                      <span className={`badge ${
                        u.role === 'ADMIN' ? 'badge-indigo' :
                        u.role === 'DOCTOR' ? 'badge-success' :
                        u.role === 'HOSPITAL' ? 'badge-info' : 'badge-neutral'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="tabular-nums" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleStatusToggle(u.id, u.status)}
                          className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-secondary' : 'btn-emerald'}`}
                        >
                          {u.status === 'ACTIVE' ? <><UserX size={13} /> Suspend</> : <><UserCheck size={13} /> Activate</>}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} users</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
                <button type="button" className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
