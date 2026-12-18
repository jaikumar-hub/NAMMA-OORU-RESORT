import { useEffect, useState } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchAllPaymentsAdmin } from '../../services/paymentService';
import { formatCurrency, formatDate, getStatusBadgeClasses } from '../../utils/formatters';

export default function ManagePaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllPaymentsAdmin()
      .then((data) => setPayments(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading verified payment ledger..." />;

  const totalCaptured = payments
    .filter((p) => p.verified && p.status !== 'failed')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">
            Manage Payments &amp; Ledger
          </h2>
          <p className="text-sm text-slate-600">
            Cryptographically verified Razorpay transactions (no raw card details stored).
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4AF37] bg-[#FBF6E6] px-5 py-3">
          <span className="block text-[11px] font-semibold uppercase text-slate-500">
            Verified Settled Volume
          </span>
          <span className="text-xl font-bold text-[#0F3D2E]">
            {formatCurrency(totalCaptured)}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Razorpay Payment ID</th>
              <th className="px-5 py-3.5">Booking Ref</th>
              <th className="px-5 py-3.5">Resort</th>
              <th className="px-5 py-3.5">Method</th>
              <th className="px-5 py-3.5">Amount</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                  No payment records logged yet.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5 font-mono text-xs">{p.razorpayPaymentId || p.id}</td>
                  <td className="px-5 py-3.5 font-semibold text-[#0F3D2E]">{p.bookingCode}</td>
                  <td className="px-5 py-3.5">{p.resortName}</td>
                  <td className="px-5 py-3.5 uppercase text-xs">{p.method}</td>
                  <td className="px-5 py-3.5 font-bold">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${getStatusBadgeClasses(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(p.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
