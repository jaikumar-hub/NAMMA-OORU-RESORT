import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiHome,
  FiKey,
  FiUsers,
  FiCalendar,
  FiCreditCard,
  FiMessageSquare,
  FiArrowLeft,
  FiLogOut,
  FiMenu,
  FiX
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/resorts', label: 'Manage Resorts', icon: FiHome },
  { to: '/admin/rooms', label: 'Manage Rooms', icon: FiKey },
  { to: '/admin/bookings', label: 'Manage Bookings', icon: FiCalendar },
  { to: '/admin/payments', label: 'Manage Payments', icon: FiCreditCard },
  { to: '/admin/users', label: 'Manage Users', icon: FiUsers },
  { to: '/admin/reviews', label: 'Manage Reviews', icon: FiMessageSquare }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out of Admin Portal.');
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-[#FAF9F5]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#09261C] text-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-emerald-800 px-5 py-5">
          <div>
            <span className="font-display block text-lg font-bold tracking-wider text-[#D4AF37]">
              NAMMA ORU
            </span>
            <span className="text-[11px] uppercase tracking-widest text-emerald-200/70">
              Admin Command
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-emerald-200 lg:hidden"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#09261C] font-semibold shadow'
                      : 'text-emerald-100/80 hover:bg-emerald-900/70 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-emerald-800 p-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-900"
          >
            <FiArrowLeft className="h-4 w-4" />
            Return to Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/50"
          >
            <FiLogOut className="h-4 w-4" />
            Sign Out ({user?.email?.split('@')[0]})
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#0F3D2E] hover:bg-[#E7F2ED] lg:hidden"
            >
              <FiMenu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-xl font-bold text-[#0F3D2E]">
              NAMMA ORU RESORT — Hospitality Management
            </h1>
          </div>
          <span className="hidden rounded-full border border-[#D4AF37] bg-[#FBF6E6] px-3 py-1 text-xs font-semibold text-[#0F3D2E] sm:inline-block">
            Authorized Admin
          </span>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
