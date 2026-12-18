import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { toast } from 'react-toastify';
import { loginUser, loginWithGoogle } from '../../services/authService';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      toast.success('Welcome back to NAMMA ORU RESORT!');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const signedInUser = await loginWithGoogle();
      if (signedInUser) {
        toast.success('Signed in with Google!');
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#0F3D2E]/10 bg-white p-8 shadow-xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
            Guest Access
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E]">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to manage bookings, wishlists, and luxury stays.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 text-sm font-semibold text-[#1B2420] transition hover:bg-slate-100 disabled:opacity-60"
        >
          <FcGoogle className="h-5 w-5" />
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <hr className="flex-1 border-slate-200" />
          <span className="text-xs font-medium uppercase text-slate-400">or email</span>
          <hr className="flex-1 border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-[#0F3D2E]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#B8911D] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <FiArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to NAMMA ORU RESORT?{' '}
          <Link to="/register" className="font-semibold text-[#0F3D2E] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
