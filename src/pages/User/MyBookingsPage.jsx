import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiDownload, FiXCircle, FiCreditCard, FiCalendar } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { fetchUserBookings, cancelBookingServer } from '../../services/bookingService';
import { fetchUserPayments } from '../../services/paymentService';
import { downloadBookingInvoicePDF } from '../../utils/invoiceGenerator';
import { formatCurrency, formatDate, getStatusBadgeClasses } from '../../utils/formatters';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tab, setTab] = useState('bookings');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bData, pData] = await Promise.all([
        fetchUserBookings(user.uid).catch(() => []),
        fetchUserPayments(user.uid).catch(() => [])
      ]);
      setBookings(bData);
      setPayments(pData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel reservation ${booking.bookingCode} at ${booking.resortName}?`)) {
      return;
    }
    setCancellingId(booking.id);
    try {
      await cancelBookingServer(booking.id, 'Cancelled by guest from My Bookings');
      toast.success('Booking cancelled successfully.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading booking & payment history..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">
            My Bookings &amp; Receipts
          </h1>
          <p className="text-sm text-slate-600">
            Track reservation status, download tax invoices, or manage cancellations.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#0F3D2E]/15 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'bookings' ? 'bg-[#0F3D2E] text-white' : 'text-slate-600'
            }`}
          >
            <FiCalendar /> Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'payments' ? 'bg-[#0F3D2E] text-white' : 'text-slate-600'
            }`}
          >
            <FiCreditCard /> Payment History ({payments.length})
          </button>
        </div>
      </div>

      {tab === 'bookings' ? (
        bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#0F3D2E]/10 bg-white p-12 text-center">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">No Bookings Found</h2>
            <p className="mt-2 text-sm text-slate-500">
              Ready for a serene escape? Discover our resorts across South India.
            </p>
            <Link
              to="/resorts"
              className="mt-5 inline-block rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
            >
              Explore Resorts
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold text-[#B8911D]">{b.bookingCode}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${getStatusBadgeClasses(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${getStatusBadgeClasses(
                        b.paymentStatus
                      )}`}
                    >
                      Payment: {b.paymentStatus}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">{b.resortName}</h3>
                  <p className="text-sm text-slate-600">
                    {b.roomName} • {b.roomsCount} Room(s) • {b.guestsCount} Guest(s)
                  </p>
                  <p className="text-xs text-slate-500">
                    Check-In: <strong>{b.checkInDate}</strong> → Check-Out:{' '}
                    <strong>{b.checkOutDate}</strong> ({b.nights} Nights)
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 md:items-end">
                  <div className="text-left md:text-right">
                    <span className="text-xs text-slate-400">Total Amount</span>
                    <p className="text-xl font-bold text-[#0F3D2E]">
                      {formatCurrency(b.finalAmount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.paymentStatus === 'paid' && (
                      <button
                        type="button"
                        onClick={() => downloadBookingInvoicePDF(b)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16533F]"
                      >
                        <FiDownload className="text-[#D4AF37]" /> Invoice PDF
                      </button>
                    )}

                    {b.status === 'pending_payment' && (
                      <Link
                        to={`/payment/${b.id}`}
                        className="rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#09261C]"
                      >
                        Complete Payment
                      </Link>
                    )}

                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        type="button"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancel(b)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <FiXCircle />
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Payment ID</th>
                <th className="px-5 py-3.5">Booking</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{p.razorpayPaymentId || p.id}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0F3D2E]">
                      {p.bookingCode} — {p.resortName}
                    </td>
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
      )}
    </div>
  );
}
