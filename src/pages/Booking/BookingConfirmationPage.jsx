import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShield, FiLock, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useBooking } from '../../context/BookingContext';
import { createBookingOrderServer } from '../../services/bookingService';
import { formatCurrency } from '../../utils/formatters';

export default function BookingConfirmationPage() {
  const { draft, pricing, updateDraft } = useBooking();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (!draft.resort || !draft.room) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">No Active Reservation</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please select a resort and suite before confirming your booking.
        </p>
        <button
          type="button"
          onClick={() => navigate('/resorts')}
          className="mt-6 rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Resorts
        </button>
      </div>
    );
  }

  const handleLockAndProceed = async () => {
    setSubmitting(true);
    try {
      const orderResult = await createBookingOrderServer({
        resortId: draft.resort.id,
        roomId: draft.room.id,
        checkInDate: draft.checkInDate,
        checkOutDate: draft.checkOutDate,
        roomsCount: draft.roomsCount,
        guestsCount: draft.guestsCount,
        couponCode: draft.couponCode,
        guestDetails: draft.guestDetails
      });

      updateDraft({ activeOrder: orderResult });
      toast.success('Room inventory locked! Proceeding to secure Razorpay payment.');
      navigate(`/payment/${orderResult.bookingId}`);
    } catch (err) {
      toast.error(
        err.message ||
          'Unable to create booking order. Ensure Cloud Functions & Razorpay keys are deployed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:underline"
      >
        <FiArrowLeft /> Modify Dates or Suite
      </button>

      <div className="rounded-3xl border border-[#D4AF37]/40 bg-white p-6 shadow-xl sm:p-8">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
          Step 2 of 3 • Review &amp; Lock Availability
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#0F3D2E]">
          Booking Confirmation Summary
        </h1>

        <div className="mt-6 flex flex-col gap-5 rounded-2xl bg-[#FAF9F5] p-5 sm:flex-row">
          <img
            src={draft.room.image || draft.resort.images?.[0]}
            alt={draft.room.name}
            className="h-32 w-full rounded-xl object-cover sm:w-44"
          />
          <div className="flex-1">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
              {draft.resort.name}
            </h2>
            <p className="text-sm font-medium text-[#B8911D]">{draft.resort.location}</p>
            <p className="mt-2 text-sm font-semibold text-[#1B2420]">{draft.room.name}</p>
            <p className="mt-1 text-xs text-slate-600">
              {draft.checkInDate} → {draft.checkOutDate} ({pricing.nights} Night(s)) •{' '}
              {draft.roomsCount} Room(s) • {draft.guestsCount} Guest(s)
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Guest Information
            </h3>
            <p className="mt-2 text-sm font-bold text-[#0F3D2E]">{draft.guestDetails.fullName}</p>
            <p className="text-sm text-slate-600">{draft.guestDetails.email}</p>
            <p className="text-sm text-slate-600">{draft.guestDetails.phone}</p>
            {draft.guestDetails.specialRequests && (
              <p className="mt-2 text-xs italic text-slate-500">
                Note: “{draft.guestDetails.specialRequests}”
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 p-4 space-y-2 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Verified Server Pricing
            </h3>
            <div className="flex justify-between">
              <span>Base Stay Tariff</span>
              <span>{formatCurrency(pricing.baseAmount)}</span>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon ({draft.couponCode})</span>
                <span>-{formatCurrency(pricing.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST ({Math.round(pricing.gstRate * 100)}%)</span>
              <span>{formatCurrency(pricing.taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#0F3D2E]">
              <span>Grand Total</span>
              <span>{formatCurrency(pricing.finalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#E7F2ED] p-4 text-xs text-[#0F3D2E]">
          <FiShield className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" />
          <p>
            Clicking <strong>Proceed to Payment</strong> verifies live room availability inside an
            atomic Firestore transaction (preventing double-booking) and opens Razorpay’s encrypted
            payment gateway. Card details are never stored in our database.
          </p>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleLockAndProceed}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#16533F] disabled:opacity-60"
        >
          <FiLock className="h-4 w-4 text-[#D4AF37]" />
          {submitting
            ? 'Verifying Availability & Creating Order...'
            : `Proceed to Payment (${formatCurrency(pricing.finalAmount)})`}
          <FiCheckCircle className="h-4 w-4 text-[#D4AF37]" />
        </button>
      </div>
    </div>
  );
}
