import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiCreditCard,
  FiSmartphone,
  FiGlobe,
  FiShield,
  FiLock
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useBooking } from '../../context/BookingContext';
import { fetchBookingById } from '../../services/bookingService';
import {
  openRazorpayCheckout,
  reportPaymentFailureServer
} from '../../services/paymentService';
import { formatCurrency } from '../../utils/formatters';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay, PhonePe, Paytm, BHIM)', icon: FiSmartphone },
  { id: 'card', label: 'Credit Card / Debit Card', icon: FiCreditCard },
  { id: 'netbanking', label: 'Net Banking (All Major Banks)', icon: FiGlobe },
  { id: 'online', label: 'All Razorpay Online Options', icon: FiShield }
];

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { draft, resetDraft } = useBooking();

  const [booking, setBooking] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBookingById(bookingId)
      .then((data) => setBooking(data))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <LoadingSpinner fullScreen label="Preparing encrypted checkout..." />;

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Booking Not Found</h1>
      </div>
    );
  }

  const handlePayNow = async () => {
    const orderId = booking.razorpayOrderId || draft.activeOrder?.razorpayOrderId;
    if (!orderId) {
      toast.error('Razorpay Order ID missing. Please initiate booking again.');
      return;
    }

    setProcessing(true);
    try {
      await openRazorpayCheckout({
        booking,
        razorpayOrderId: orderId,
        amountPaise: Math.round(Number(booking.finalAmount) * 100),
        preferredMethod: selectedMethod,
        onSuccess: (verification) => {
          setProcessing(false);
          resetDraft();
          toast.success('Payment verified and booking confirmed!');
          navigate(`/payment/success/${booking.id}`, {
            state: { paymentId: verification.paymentId }
          });
        },
        onFailure: async (reason) => {
          setProcessing(false);
          await reportPaymentFailureServer(booking.id, reason).catch(() => {});
          toast.error(reason);
          navigate(`/payment/failure/${booking.id}`, { state: { reason } });
        }
      });
    } catch (err) {
      setProcessing(false);
      toast.error(err.message || 'Could not launch Razorpay Checkout.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#D4AF37]/40 bg-white p-6 shadow-xl sm:p-8">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
          Step 3 of 3 • Encrypted Payment
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#0F3D2E]">
          Complete Your Payment
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Booking Reference: <strong className="text-[#0F3D2E]">{booking.bookingCode}</strong>
        </p>

        <div className="mt-6 grid gap-8 md:grid-cols-12">
          {/* Payment Methods */}
          <div className="space-y-3 md:col-span-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Choose Payment Method
            </h2>
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              const active = selectedMethod === pm.id;
              return (
                <label
                  key={pm.id}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition ${
                    active
                      ? 'border-[#0F3D2E] bg-[#E7F2ED]/50 ring-1 ring-[#0F3D2E]'
                      : 'border-slate-200 hover:border-[#D4AF37]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={active}
                    onChange={() => setSelectedMethod(pm.id)}
                    className="accent-[#0F3D2E]"
                  />
                  <Icon className="h-5 w-5 text-[#0F3D2E]" />
                  <span className="text-sm font-semibold text-[#1B2420]">{pm.label}</span>
                </label>
              );
            })}

            <div className="rounded-xl bg-[#FAF9F5] p-3.5 text-xs text-slate-600">
              <FiLock className="mr-1.5 inline text-[#0F3D2E]" />
              Powered by <strong>Razorpay Test Mode</strong>. Your card or UPI credentials are
              handled strictly by Razorpay’s PCI-DSS gateway and are never stored in Firestore.
              Bookings are confirmed only after cryptographic HMAC-SHA256 signature verification.
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl bg-[#0F3D2E] p-6 text-white md:col-span-5">
            <h3 className="font-display text-xl font-bold text-[#D4AF37]">Payable Summary</h3>
            <div className="mt-4 space-y-2 text-sm text-emerald-100/90">
              <p className="font-semibold text-white">{booking.resortName}</p>
              <p>{booking.roomName}</p>
              <p className="text-xs">
                {booking.checkInDate} → {booking.checkOutDate} ({booking.nights} Night(s))
              </p>
            </div>
            <div className="mt-6 space-y-2 border-t border-emerald-800 pt-4 text-sm">
              <div className="flex justify-between">
                <span>Room Subtotal</span>
                <span>{formatCurrency(booking.baseAmount)}</span>
              </div>
              {Number(booking.discountAmount) > 0 && (
                <div className="flex justify-between text-[#D4AF37]">
                  <span>Discount</span>
                  <span>-{formatCurrency(booking.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Taxes (GST)</span>
                <span>{formatCurrency(booking.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-emerald-700 pt-3 text-lg font-bold text-white">
                <span>Total</span>
                <span>{formatCurrency(booking.finalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handlePayNow}
              className="mt-6 w-full rounded-xl bg-[#D4AF37] py-3.5 text-sm font-bold text-[#09261C] shadow-lg transition hover:bg-[#e1be4d] disabled:opacity-60"
            >
              {processing ? 'Verifying Payment...' : `Pay ${formatCurrency(booking.finalAmount)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
