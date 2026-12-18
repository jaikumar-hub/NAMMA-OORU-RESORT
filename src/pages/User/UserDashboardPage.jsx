import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiHeart, FiUser, FiBell, FiCheck, FiArrowRight } from 'react-icons/fi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { fetchUserBookings } from '../../services/bookingService';
import {
  fetchUserNotifications,
  markNotificationRead
} from '../../services/userFeaturesService';
import { useWishlist } from '../../hooks/useWishlist';
import { formatCurrency, formatDate, getStatusBadgeClasses } from '../../utils/formatters';

export default function UserDashboardPage() {
  const { user, profile } = useAuth();
  const { wishlist } = useWishlist();
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetchUserBookings(user.uid).catch(() => []),
      fetchUserNotifications(user.uid).catch(() => [])
    ])
      .then(([b, n]) => {
        setBookings(b);
        setNotifications(n);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleMarkRead = async (notifId) => {
    await markNotificationRead(notifId);
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your guest suite..." />;

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#0F3D2E] p-8 text-white sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            NAMMA ORU Guest Lounge
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold">
            Welcome, {profile?.fullName || user?.displayName || 'Valued Guest'}
          </h1>
          <p className="mt-1 text-sm text-emerald-100/80">{user?.email}</p>
        </div>
        <Link
          to="/resorts"
          className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#09261C] transition hover:bg-[#e1be4d]"
        >
          Plan Next Escape <FiArrowRight />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        <Link
          to="/my-bookings"
          className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <FiCalendar className="h-6 w-6 text-[#D4AF37]" />
          <p className="mt-3 text-3xl font-bold text-[#0F3D2E]">{bookings.length}</p>
          <p className="text-sm text-slate-600">Total Reservations ({confirmedCount} Confirmed)</p>
        </Link>
        <Link
          to="/wishlist"
          className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <FiHeart className="h-6 w-6 text-rose-500" />
          <p className="mt-3 text-3xl font-bold text-[#0F3D2E]">{wishlist.length}</p>
          <p className="text-sm text-slate-600">Saved Sanctuary Resorts</p>
        </Link>
        <Link
          to="/profile"
          className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <FiUser className="h-6 w-6 text-[#0F3D2E]" />
          <p className="mt-3 text-lg font-bold text-[#0F3D2E]">Manage Profile</p>
          <p className="text-sm text-slate-600">Update avatar, contact &amp; stay preferences</p>
        </Link>
      </div>

      {/* Recent Bookings & Notifications */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">Recent Bookings</h2>
            <Link to="/my-bookings" className="text-xs font-semibold text-[#B8911D] hover:underline">
              View All →
            </Link>
          </div>

          {bookings.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              You haven’t booked a sanctuary yet. Explore our luxury resorts to begin.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FAF9F5] p-4"
                >
                  <div>
                    <p className="font-bold text-[#0F3D2E]">{b.resortName}</p>
                    <p className="text-xs text-slate-500">
                      {b.bookingCode} • {b.checkInDate} → {b.checkOutDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#0F3D2E]">
                      {formatCurrency(b.finalAmount)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${getStatusBadgeClasses(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#0F3D2E]">
            <FiBell className="text-[#D4AF37]" />
            Notifications
          </h2>
          {notifications.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No new alerts right now.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {notifications.slice(0, 5).map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3.5 text-sm ${
                    n.read ? 'border-slate-100 bg-white' : 'border-[#D4AF37]/40 bg-[#FBF6E6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-[#0F3D2E]">{n.title}</p>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(n.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F3D2E] hover:underline"
                      >
                        <FiCheck /> Read
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{formatDate(n.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
