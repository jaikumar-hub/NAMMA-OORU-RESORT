import { useEffect, useState } from 'react';
import { FiDownload, FiTag, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  fetchAllBookingsAdmin,
  updateBookingStatusAdmin,
  cancelBookingServer
} from '../../services/bookingService';
import {
  fetchCouponsAdmin,
  saveCouponAdmin,
  deleteCouponAdmin
} from '../../services/resortService';
import { downloadBookingInvoicePDF } from '../../utils/invoiceGenerator';
import { formatCurrency, getStatusBadgeClasses } from '../../utils/formatters';

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscount: 3000,
    minBookingAmount: 5000,
    expiryDate: '2027-12-31',
    usageLimit: 100,
    active: true
  });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bData, cData] = await Promise.all([
        fetchAllBookingsAdmin().catch(() => []),
        fetchCouponsAdmin().catch(() => [])
      ]);
      setBookings(bData);
      setCoupons(cData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (bookingId, nextStatus) => {
    try {
      if (nextStatus === 'cancelled') {
        await cancelBookingServer(bookingId, 'Cancelled by Admin');
      } else {
        await updateBookingStatusAdmin(bookingId, nextStatus);
      }
      toast.success(`Booking status updated to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Status update failed.');
    }
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    try {
      await saveCouponAdmin(couponForm);
      toast.success(`Coupon ${couponForm.code.toUpperCase()} saved!`);
      setCouponForm({ ...couponForm, code: '' });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not save coupon.');
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await deleteCouponAdmin(id);
      toast.success('Coupon removed.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading reservations & coupons..." />;

  const visibleBookings =
    filterStatus === 'all' ? bookings : bookings.filter((b) => b.status === filterStatus);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">
            Manage Bookings &amp; Coupons
          </h2>
          <p className="text-sm text-slate-600">
            Monitor live guest reservations, status transitions, and promotional discount codes.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F3D2E]"
        >
          <option value="all">All Statuses ({bookings.length})</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending_payment">Pending Payment</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Ref</th>
              <th className="px-4 py-3.5">Guest</th>
              <th className="px-4 py-3.5">Resort &amp; Room</th>
              <th className="px-4 py-3.5">Stay Dates</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleBookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                  No bookings match the selected filter.
                </td>
              </tr>
            ) : (
              visibleBookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0F3D2E]">
                    {b.bookingCode}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{b.guestDetails?.fullName}</p>
                    <p className="text-xs text-slate-400">{b.guestDetails?.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#0F3D2E]">{b.resortName}</p>
                    <p className="text-xs text-slate-500">
                      {b.roomName} × {b.roomsCount}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {b.checkInDate} → {b.checkOutDate}
                  </td>
                  <td className="px-4 py-3.5 font-bold">{formatCurrency(b.finalAmount)}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${getStatusBadgeClasses(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.id, e.target.value)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      >
                        <option value="pending_payment">pending_payment</option>
                        <option value="confirmed">confirmed</option>
                        <option value="completed">completed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => downloadBookingInvoicePDF(b)}
                        className="rounded-lg p-1.5 text-[#0F3D2E] hover:bg-[#E7F2ED]"
                        title="Download PDF Invoice"
                      >
                        <FiDownload />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Discount Coupons Management */}
      <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
        <h3 className="font-display flex items-center gap-2 text-2xl font-bold text-[#0F3D2E]">
          <FiTag className="text-[#D4AF37]" /> Manage Discount Coupons
        </h3>

        <form onSubmit={handleSaveCoupon} className="mt-4 grid gap-3 sm:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Code (e.g. ROYAL15)"
            value={couponForm.code}
            onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm uppercase"
          />
          <select
            value={couponForm.discountType}
            onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <input
            type="number"
            required
            placeholder="Discount Value"
            value={couponForm.discountValue}
            onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Min Booking (₹)"
            value={couponForm.minBookingAmount}
            onChange={(e) => setCouponForm({ ...couponForm, minBookingAmount: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-sm font-semibold text-white"
          >
            Save Coupon
          </button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAF9F5] p-3.5"
            >
              <div>
                <p className="font-mono text-sm font-bold text-[#0F3D2E]">{c.code}</p>
                <p className="text-xs text-slate-600">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}% off`
                    : `${formatCurrency(c.discountValue)} off`}{' '}
                  • Min {formatCurrency(c.minBookingAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteCoupon(c.id)}
                className="text-rose-600 hover:text-rose-800"
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
