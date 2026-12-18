import { useEffect, useMemo, useState } from 'react';
import {
  FiHome,
  FiKey,
  FiUsers,
  FiCalendar,
  FiDollarSign,
  FiClock,
  FiXCircle,
  FiDatabase
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchResorts, fetchAllRoomsAdmin } from '../../services/resortService';
import { fetchAllUsersAdmin } from '../../services/authService';
import { fetchAllBookingsAdmin } from '../../services/bookingService';
import { seedFirestoreCatalog } from '../../utils/seedData';
import { formatCurrency } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [resorts, setResorts] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const [resortsData, roomsData, usersData, bookingsData] = await Promise.all([
        fetchResorts().catch(() => []),
        fetchAllRoomsAdmin().catch(() => []),
        fetchAllUsersAdmin().catch(() => []),
        fetchAllBookingsAdmin().catch(() => [])
      ]);
      setResorts(resortsData);
      setRooms(roomsData);
      setUsers(usersData);
      setBookings(bookingsData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const stats = useMemo(() => {
    const confirmedPaid = bookings.filter((b) => b.paymentStatus === 'paid' && b.status !== 'cancelled');
    const totalRevenue = confirmedPaid.reduce((acc, b) => acc + Number(b.finalAmount || 0), 0);
    const pendingBookings = bookings.filter((b) => b.status === 'pending_payment').length;
    const cancelledBookings = bookings.filter((b) => b.status === 'cancelled').length;

    return {
      totalResorts: resorts.filter((r) => !r.isSamplePreview).length || resorts.length,
      totalRooms: rooms.length,
      totalUsers: users.length,
      totalBookings: bookings.length,
      totalRevenue,
      pendingBookings,
      cancelledBookings
    };
  }, [resorts, rooms, users, bookings]);

  const chartData = useMemo(() => {
    const byMonth = {};
    bookings.forEach((b) => {
      const dateStr = b.checkInDate || '';
      const month = dateStr ? dateStr.slice(0, 7) : 'Current';
      if (!byMonth[month]) {
        byMonth[month] = { month, bookings: 0, revenue: 0 };
      }
      byMonth[month].bookings += 1;
      if (b.paymentStatus === 'paid' && b.status !== 'cancelled') {
        byMonth[month].revenue += Number(b.finalAmount || 0);
      }
    });
    const list = Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));
    return list.length > 0
      ? list
      : [
          { month: 'No Data Yet', bookings: 0, revenue: 0 }
        ];
  }, [bookings]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      const res = await seedFirestoreCatalog();
      toast.success(
        `Seeded ${res.resorts} resorts, ${res.offers} seasonal offers & ${res.coupons} coupons to Firestore!`
      );
      await loadMetrics();
    } catch (err) {
      toast.error(err.message || 'Seeding failed. Check Firestore admin rules.');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Aggregating resort analytics..." />;

  const kpiCards = [
    { label: 'Total Resorts', value: stats.totalResorts, icon: FiHome },
    { label: 'Total Rooms', value: stats.totalRooms, icon: FiKey },
    { label: 'Total Users', value: stats.totalUsers, icon: FiUsers },
    { label: 'Total Bookings', value: stats.totalBookings, icon: FiCalendar },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: FiDollarSign },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: FiClock },
    { label: 'Cancelled Bookings', value: stats.cancelledBookings, icon: FiXCircle }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">Executive Overview</h2>
          <p className="text-sm text-slate-600">
            Real-time hospitality performance, bookings, and verified revenue metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSeedCatalog}
          disabled={seeding}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37] bg-[#FBF6E6] px-4 py-2.5 text-xs font-bold text-[#0F3D2E] transition hover:bg-[#D4AF37] hover:text-white"
        >
          <FiDatabase />
          {seeding ? 'Seeding Catalog...' : 'Seed Sample Resorts & Offers'}
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F2ED] text-[#0F3D2E]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#0F3D2E]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
          <h3 className="font-display text-xl font-bold text-[#0F3D2E]">
            Monthly Revenue (INR)
          </h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0F3D2E"
                  fill="#E7F2ED"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
          <h3 className="font-display text-xl font-bold text-[#0F3D2E]">
            Booking Volume by Period
          </h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#D4AF37" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
