import { Link, useLocation, useParams } from 'react-router-dom';
import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';

export default function PaymentFailurePage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const reason =
    location.state?.reason ||
    'The payment could not be verified or was cancelled before completion.';

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-700">
          <FiAlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold text-[#0F3D2E]">
          Payment Incomplete
        </h1>
        <p className="mt-2 text-sm text-slate-600">{reason}</p>
        <p className="mt-2 text-xs text-slate-400">
          No confirmed charge was recorded on this reservation. You may retry payment safely below.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to={`/payment/${bookingId}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
          >
            <FiRefreshCw /> Retry Payment
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-[#0F3D2E]"
          >
            Contact Concierge
          </Link>
        </div>
      </div>
    </div>
  );
}
