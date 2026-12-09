import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '0.75rem' }}>
        <div className="skeleton-loading" style={{ width: '40px', height: '40px', borderRadius: '50%' }}></div>
        <p style={{ fontWeight: 600, color: 'var(--slate-600)' }}>Securing HealthSphere Session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles) {
    const userRole = (user.role || '').replace('ROLE_', '');
    const hasRole = allowedRoles.some(r => r.replace('ROLE_', '') === userRole);
    if (!hasRole) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
