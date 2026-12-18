import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheckCircle, FiDownload, FiCalendar } from 'react-icons/fi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchBookingById } from '../../services/bookingService';
import { downloadBookingInvoicePDF } from '../../utils/invoiceGenerator';
import { formatCurrency } from '../../utils/formatters';

export default function PaymentSuccessPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingById(bookingId)
      .then((data) => setBooking(data))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <LoadingSpinner fullScreen label="Generating confirmed receipt..." />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-[#D4AF37]/40 bg-white p-8 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#0F3D2E]">
          <FiCheckCircle className="h-9 w-9" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold text-[#0F3D2E]">
          Reservation Confirmed!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your payment has been cryptographically verified. Email &amp; SMS confirmations have been
          dispatched to your contact details.
        </p>

        {booking && (
          <div className="mt-6 rounded-2xl bg-[#FAF9F5] p-5 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Booking Ref</span>
              <strong className="text-[#0F3D2E]">{booking.bookingCode}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Resort</span>
              <strong>{booking.resortName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Suite</span>
              <strong>{booking.roomName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dates</span>
              <strong>
                {booking.checkInDate} → {booking.checkOutDate}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment ID</span>
              <strong className="text-xs">{booking.paymentId || 'Verified'}</strong>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#0F3D2E]">
              <span>Amount Paid</span>
              <span>{formatCurrency(booking.finalAmount)}</span>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          {booking && (
            <button
              type="button"
              onClick={() => downloadBookingInvoicePDF(booking)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#16533F]"
            >
              <FiDownload className="text-[#D4AF37]" />
              Download PDF Invoice
            </button>
          )}
          <Link
            to="/my-bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0F3D2E] px-6 py-3 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#E7F2ED]"
          >
            <FiCalendar />
            View My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
