import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShield, FiLock, FiMail, FiKey } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  loginUser,
  verifyAdminStatus,
  logoutUser,
  bootstrapAdminAccount
} from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [showBootstrap, setShowBootstrap] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const signedInUser = await loginUser(email.trim(), password);
      if (showBootstrap && setupSecret.trim()) {
        await bootstrapAdminAccount(setupSecret.trim());
      }
      const isAdmin = await verifyAdminStatus(signedInUser);
      if (!isAdmin) {
        await logoutUser();
        toast.error('Access denied: this account does not have Administrator privileges.');
        return;
      }
      await refreshProfile(signedInUser);
      toast.success('Authenticated into NAMMA ORU Admin Portal.');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09261C] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/40 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F3D2E] text-[#D4AF37]">
            <FiShield className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#0F3D2E]">
            Admin Command Portal
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Role-based access for authorized NAMMA ORU RESORT administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
              Admin Email
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nammaoruresort.com"
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
              Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          {showBootstrap && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#B8911D]">
                First-Time Bootstrap Secret (ADMIN_SETUP_SECRET)
              </label>
              <div className="relative">
                <FiKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                <input
                  type="password"
                  value={setupSecret}
                  onChange={(e) => setSetupSecret(e.target.value)}
                  placeholder="Enter Cloud Function ADMIN_SETUP_SECRET"
                  className="w-full rounded-xl border border-[#D4AF37] bg-[#FBF6E6] py-3 pl-10 pr-4 text-sm outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F] disabled:opacity-60"
          >
            {loading ? 'Verifying Role...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setShowBootstrap((b) => !b)}
            className="font-semibold text-[#B8911D] hover:underline"
          >
            {showBootstrap ? 'Hide first-time setup' : 'First-time admin bootstrap?'}
          </button>
          <Link to="/" className="font-semibold text-[#0F3D2E] hover:underline">
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
