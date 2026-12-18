import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiUsers, FiSearch } from 'react-icons/fi';
import { getTodayISO, addDaysISO } from '../utils/formatters';

export default function SearchBar({ initialValues = {}, compact = false, onSearch }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState(initialValues.location || '');
  const [checkIn, setCheckIn] = useState(initialValues.checkIn || addDaysISO(2));
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || addDaysISO(4));
  const [guests, setGuests] = useState(initialValues.guests || 2);
  const [rooms, setRooms] = useState(initialValues.rooms || 1);

  const today = getTodayISO();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set('location', location.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    params.set('guests', String(guests));
    params.set('rooms', String(rooms));

    if (onSearch) {
      onSearch({ location: location.trim(), checkIn, checkOut, guests: Number(guests), rooms: Number(rooms) });
    } else {
      navigate(`/search?${params.toString()}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-[#D4AF37]/30 bg-white shadow-2xl ${
        compact ? 'p-4' : 'p-4 sm:p-6'
      }`}
    >
      <div className="grid gap-3 md:grid-cols-12 md:items-end">
        {/* Location */}
        <div className="md:col-span-3">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
            Destination
          </label>
          <div className="relative">
            <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Munnar, Coorg, Pondicherry..."
              className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm text-[#1B2420] outline-none focus:border-[#0F3D2E] focus:bg-white"
            />
          </div>
        </div>

        {/* Check-in */}
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
            Check-In
          </label>
          <div className="relative">
            <FiCalendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B8911D]" />
            <input
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (checkOut <= nextIn) {
                  setCheckOut(addDaysISO(1, nextIn));
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-9 pr-2 text-sm text-[#1B2420] outline-none focus:border-[#0F3D2E]"
              required
            />
          </div>
        </div>

        {/* Check-out */}
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
            Check-Out
          </label>
          <div className="relative">
            <FiCalendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B8911D]" />
            <input
              type="date"
              min={addDaysISO(1, checkIn)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-9 pr-2 text-sm text-[#1B2420] outline-none focus:border-[#0F3D2E]"
              required
            />
          </div>
        </div>

        {/* Guests & Rooms */}
        <div className="grid grid-cols-2 gap-2 md:col-span-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
              Guests
            </label>
            <div className="relative">
              <FiUsers className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-9 pr-2 text-sm text-[#1B2420] outline-none focus:border-[#0F3D2E]"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
              Rooms
            </label>
            <select
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-3 text-sm text-[#1B2420] outline-none focus:border-[#0F3D2E]"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  {r} {r === 1 ? 'Room' : 'Rooms'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#16533F]"
          >
            <FiSearch className="h-4 w-4 text-[#D4AF37]" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
