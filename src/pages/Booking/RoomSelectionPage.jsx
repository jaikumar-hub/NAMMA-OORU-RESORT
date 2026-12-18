import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FiCalendar, FiUsers, FiTag, FiCheck, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { fetchResortById, fetchRoomsByResort, validateCoupon } from '../../services/resortService';
import { addDaysISO, formatCurrency } from '../../utils/formatters';

export default function RoomSelectionPage() {
  const { resortId } = useParams();
  const [searchParams] = useSearchParams();
  const initialRoomId = searchParams.get('roomId');
  const navigate = useNavigate();

  const { user, profile } = useAuth();
  const { draft, updateDraft, minCheckIn, pricing } = useBooking();

  const [resort, setResort] = useState(draft.resort);
  const [rooms, setRooms] = useState([]);
  const [couponInput, setCouponInput] = useState(draft.couponCode || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchResortById(resortId), fetchRoomsByResort(resortId)])
      .then(([resortData, roomsData]) => {
        setResort(resortData);
        setRooms(roomsData);
        const chosenRoom =
          roomsData.find((r) => r.id === initialRoomId) ||
          roomsData.find((r) => r.id === draft.room?.id) ||
          roomsData[0] ||
          null;
        updateDraft({
          resort: resortData,
          room: chosenRoom,
          guestDetails: {
            fullName: draft.guestDetails.fullName || profile?.fullName || user?.displayName || '',
            email: draft.guestDetails.email || profile?.email || user?.email || '',
            phone: draft.guestDetails.phone || profile?.phone || '',
            specialRequests: draft.guestDetails.specialRequests || ''
          }
        });
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resortId]);

  if (loading) return <LoadingSpinner fullScreen label="Loading suite availability..." />;
  if (!resort) return <div className="p-12 text-center">Resort not found.</div>;

  const selectedRoom = draft.room || rooms[0];
  const maxAllowedGuests = (Number(selectedRoom?.maxGuests) || 2) * (Number(draft.roomsCount) || 1);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const { coupon, discount } = await validateCoupon(couponInput, pricing.baseAmount);
      updateDraft({ couponCode: coupon.code, discountAmount: discount });
      toast.success(`Coupon ${coupon.code} applied! You saved ${formatCurrency(discount)}.`);
    } catch (err) {
      updateDraft({ couponCode: '', discountAmount: 0 });
      toast.error(err.message || 'Invalid coupon.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (!selectedRoom) {
      toast.error('Please select a room category.');
      return;
    }
    if (draft.guestsCount > maxAllowedGuests) {
      toast.error(`Selected room configuration allows up to ${maxAllowedGuests} guests.`);
      return;
    }
    if (!draft.guestDetails.fullName || !draft.guestDetails.email || !draft.guestDetails.phone) {
      toast.error('Please complete guest name, email, and mobile number.');
      return;
    }
    navigate('/booking/confirm');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
          Step 1 of 3 • Suite &amp; Dates
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#0F3D2E]">
          Reserve Your Stay at {resort.name}
        </h1>
        <p className="text-sm text-slate-600">{resort.location}</p>
      </div>

      <form onSubmit={handleContinue} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Room & Date Selection */}
        <div className="space-y-6 lg:col-span-8">
          {/* Dates & Occupancy */}
          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#0F3D2E]">
              <FiCalendar className="text-[#D4AF37]" />
              Stay Dates &amp; Guests
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Check-In
                </label>
                <input
                  type="date"
                  min={minCheckIn}
                  required
                  value={draft.checkInDate}
                  onChange={(e) => {
                    const nextIn = e.target.value;
                    updateDraft({
                      checkInDate: nextIn,
                      checkOutDate:
                        draft.checkOutDate <= nextIn ? addDaysISO(1, nextIn) : draft.checkOutDate
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Check-Out
                </label>
                <input
                  type="date"
                  min={addDaysISO(1, draft.checkInDate)}
                  required
                  value={draft.checkOutDate}
                  onChange={(e) => updateDraft({ checkOutDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Rooms
                </label>
                <select
                  value={draft.roomsCount}
                  onChange={(e) => updateDraft({ roomsCount: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Room{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Guests (Max {maxAllowedGuests})
                </label>
                <div className="relative">
                  <FiUsers className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                  <input
                    type="number"
                    min={1}
                    max={maxAllowedGuests}
                    value={draft.guestsCount}
                    onChange={(e) => updateDraft({ guestsCount: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Room Categories */}
          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
              Select Room Category
            </h2>
            <div className="mt-4 space-y-3">
              {rooms.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                return (
                  <label
                    key={room.id}
                    className={`flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                      isSelected
                        ? 'border-[#0F3D2E] bg-[#E7F2ED]/50 ring-1 ring-[#0F3D2E]'
                        : 'border-slate-200 hover:border-[#D4AF37]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="roomId"
                        checked={isSelected}
                        disabled={room.available === false}
                        onChange={() => updateDraft({ room })}
                        className="accent-[#0F3D2E]"
                      />
                      <img
                        src={room.image || resort.images?.[0]}
                        alt={room.name}
                        className="h-16 w-20 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#0F3D2E]">{room.name}</p>
                        <p className="text-xs text-slate-500">
                          {room.type} • Up to {room.maxGuests} guests/room • {room.sizeSqFt || 500}{' '}
                          sq.ft
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-[#0F3D2E]">
                        {formatCurrency(room.pricePerNight)}
                      </span>
                      <span className="block text-[11px] text-slate-500">per night</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Guest Details */}
          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">Primary Guest Details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={draft.guestDetails.fullName}
                  onChange={(e) =>
                    updateDraft({
                      guestDetails: { ...draft.guestDetails, fullName: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Email (for Invoice &amp; Alerts) *
                </label>
                <input
                  type="email"
                  required
                  value={draft.guestDetails.email}
                  onChange={(e) =>
                    updateDraft({
                      guestDetails: { ...draft.guestDetails, email: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Mobile Number (for SMS Confirmation) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={draft.guestDetails.phone}
                  onChange={(e) =>
                    updateDraft({
                      guestDetails: { ...draft.guestDetails, phone: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Special Requests
                </label>
                <input
                  type="text"
                  placeholder="Airport pickup, anniversary decor, early check-in..."
                  value={draft.guestDetails.specialRequests}
                  onChange={(e) =>
                    updateDraft({
                      guestDetails: { ...draft.guestDetails, specialRequests: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pricing Summary & Coupon */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#D4AF37]/40 bg-white p-6 shadow-lg">
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">Tariff Summary</h2>
            <p className="mt-1 text-xs text-slate-500">
              {selectedRoom?.name} • {pricing.nights} Night(s) • {draft.roomsCount} Room(s)
            </p>

            {/* Coupon Box */}
            <div className="mt-5">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-[#0F3D2E]">
                <FiTag className="text-[#B8911D]" /> Promo / Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Try NAMMA20"
                  className="flex-1 rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-xs uppercase outline-none focus:border-[#0F3D2E]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={applyingCoupon}
                  className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16533F]"
                >
                  {applyingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              {draft.couponCode && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <FiCheck /> {draft.couponCode} applied (-{formatCurrency(pricing.discountAmount)})
                </p>
              )}
            </div>

            {/* Breakdown */}
            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  Room Tariff ({draft.roomsCount} × {pricing.nights}n)
                </span>
                <span>{formatCurrency(pricing.baseAmount)}</span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between font-medium text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(pricing.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Hospitality GST ({Math.round(pricing.gstRate * 100)}%)</span>
                <span>{formatCurrency(pricing.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-[#0F3D2E]">
                <span>Total Payable</span>
                <span>{formatCurrency(pricing.finalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#16533F]"
            >
              Review &amp; Confirm
              <FiArrowRight className="h-4 w-4 text-[#D4AF37]" />
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
