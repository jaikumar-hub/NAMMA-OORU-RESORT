import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiMenu,
  FiX,
  FiHeart,
  FiUser,
  FiLogOut,
  FiShield,
  FiCalendar,
  FiChevronDown
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Navbar() {
  const { user, profile, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out safely. We look forward to welcoming you again!');
      setDropdownOpen(false);
      setMobileOpen(false);
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Sign out failed.');
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/resorts', label: 'Explore Resorts' },
    { to: '/#offers', label: 'Offers', isHash: true },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' }
  ];

  const handleNavClick = (item) => {
    setMobileOpen(false);
    if (item.isHash) {
      navigate('/');
      setTimeout(() => {
        document.getElementById('offers')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F3D2E]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Luxury Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] shadow-md transition-transform group-hover:scale-105">
            <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
              <path
                d="M18 5L29 27H7L18 5Z"
                stroke="#D4AF37"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="18" cy="21" r="2.8" fill="#D4AF37" />
            </svg>
          </div>
          <div>
            <span className="font-display block text-xl font-bold tracking-wider text-[#0F3D2E] leading-none">
              NAMMA ORU
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.28em] text-[#B8911D]">
              LUXURY RESORTS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) =>
            item.isHash ? (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="text-sm font-medium text-[#1B2420]/80 transition-colors hover:text-[#0F3D2E]"
              >
                {item.label}
              </button>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#0F3D2E] underline decoration-[#D4AF37] decoration-2 underline-offset-8'
                      : 'text-[#1B2420]/80 hover:text-[#0F3D2E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {user && (
            <Link
              to="/wishlist"
              className="rounded-full p-2 text-[#0F3D2E] transition hover:bg-[#E7F2ED]"
              title="Saved Wishlist"
              aria-label="Wishlist"
            >
              <FiHeart className="h-5 w-5" />
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 rounded-full border border-[#D4AF37] bg-[#FBF6E6] px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#D4AF37] hover:text-white"
            >
              <FiShield className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          )}

          {!user ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#0F3D2E] transition hover:bg-[#E7F2ED]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#0F3D2E] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#16533F]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-[#0F3D2E]/15 bg-[#FAF9F5] py-1.5 pl-2 pr-3 text-sm font-medium text-[#0F3D2E] transition hover:border-[#D4AF37]"
              >
                <img
                  src={
                    profile?.photoURL ||
                    user.photoURL ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      profile?.fullName || user.displayName || 'Guest'
                    )}&background=0F3D2E&color=D4AF37`
                  }
                  alt="Profile"
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span className="max-w-[110px] truncate">
                  {profile?.fullName || user.displayName || 'Guest'}
                </span>
                <FiChevronDown className="h-4 w-4 text-[#B8911D]" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#0F3D2E]/10 bg-white py-2 shadow-xl"
                  >
                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1B2420] hover:bg-[#FAF9F5]"
                    >
                      <FiUser className="h-4 w-4 text-[#0F3D2E]" />
                      Guest Dashboard
                    </Link>
                    <Link
                      to="/my-bookings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1B2420] hover:bg-[#FAF9F5]"
                    >
                      <FiCalendar className="h-4 w-4 text-[#0F3D2E]" />
                      My Bookings
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1B2420] hover:bg-[#FAF9F5]"
                    >
                      <FiUser className="h-4 w-4 text-[#0F3D2E]" />
                      Edit Profile
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1B2420] hover:bg-[#FAF9F5]"
                    >
                      <FiHeart className="h-4 w-4 text-[#0F3D2E]" />
                      Saved Resorts
                    </Link>
                    <hr className="my-1 border-slate-100" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <FiLogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-lg p-2 text-[#0F3D2E] hover:bg-[#E7F2ED] lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#0F3D2E]/10 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {navLinks.map((item) =>
                item.isHash ? (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1B2420] hover:bg-[#FAF9F5]"
                  >
                    {item.label}
                  </button>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#1B2420] hover:bg-[#FAF9F5]"
                  >
                    {item.label}
                  </NavLink>
                )
              )}
              <hr className="my-2 border-slate-100" />
              {!user ? (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#0F3D2E] py-2.5 text-center text-sm font-semibold text-[#0F3D2E]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#0F3D2E] py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              ) : (
                <div className="space-y-1 pt-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0F3D2E]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/my-bookings"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0F3D2E]"
                  >
                    My Bookings
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0F3D2E]"
                  >
                    Wishlist
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg bg-[#FBF6E6] px-3 py-2 text-sm font-semibold text-[#0F3D2E]"
                    >
                      Admin Portal
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-700"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
