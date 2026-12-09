import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PageHeader, StatCard, EmptyState, PageSkeleton } from '../../components/common/UiPrimitives';
import { Receipt, DollarSign, CheckCircle2, RotateCcw } from 'lucide-react';

export default function DoctorPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDoctorPayments()
      .then((res) => setPayments(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message || 'Unable to load payment history.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageSkeleton cards={3} blocks={1} />;
  }

  const completed = payments.filter((p) => p.status === 'COMPLETED');
  const totalRevenue = completed.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const refundedCount = payments.filter((p) => p.status === 'REFUNDED').length;

  return (
    <div className="page-wrapper">
      <PageHeader
        breadcrumbs={[{ label: 'Professional Account', to: '/doctor/dashboard' }, { label: 'Payment History' }]}
        title="Consultation Payment History"
        subtitle="Verified consultation fee transactions settled in the database for your clinical appointments."
      />

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      <div className="grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Settled Earnings"
          value={`$${totalRevenue.toFixed(2)}`}
          helper="Completed consultations"
          icon={DollarSign}
          tone="success"
        />
        <StatCard
          label="Completed Transactions"
          value={completed.length}
          helper="Paid appointments"
          icon={CheckCircle2}
          tone="primary"
        />
        <StatCard
          label="Refunded Transactions"
          value={refundedCount}
          helper="Cancelled bookings"
          icon={RotateCcw}
          tone="warning"
        />
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No payment transactions recorded"
          description="Consultation fee transactions will appear here once patients book appointments with you."
        />
      ) : (
        <div className="table-wrap">
          <table className="hs-table">
            <thead>
              <tr>
                <th>Transaction Ref</th>
                <th>Patient</th>
                <th>Consultation Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', fontWeight: 600 }}>
                    {p.transactionReference || `PAY-${p.id}`}
                  </td>
                  <td>{p.patientName || 'Patient'}</td>
                  <td className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {p.appointmentDate || (p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—')}
                    {p.appointmentTime ? ` • ${p.appointmentTime}` : ''}
                  </td>
                  <td><span className="badge badge-neutral">{p.paymentMethod || 'WALLET'}</span></td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>${Number(p.amount || 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.status === 'COMPLETED' ? 'badge-success' : p.status === 'REFUNDED' ? 'badge-warning' : 'badge-neutral'}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
