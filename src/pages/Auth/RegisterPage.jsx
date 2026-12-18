import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiArrowRight } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { toast } from 'react-toastify';
import { registerUser, loginWithGoogle } from '../../services/authService';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await registerUser({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password
      });
      toast.success('Account created! Welcome to NAMMA ORU RESORT.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const signedInUser = await loginWithGoogle();
      if (signedInUser) {
        toast.success('Signed up with Google!');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Google sign-up failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#0F3D2E]/10 bg-white p-8 shadow-xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
            Private Circle Membership
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E]">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Unlock instant bookings, seasonal coupons, and priority concierge care.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 text-sm font-semibold text-[#1B2420] transition hover:bg-slate-100"
        >
          <FcGoogle className="h-5 w-5" />
          Sign up with Google
        </button>

        <div className="my-5 flex items-center gap-3">
          <hr className="flex-1 border-slate-200" />
          <span className="text-xs font-medium uppercase text-slate-400">or register with email</span>
          <hr className="flex-1 border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Full Name *
              </label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Arjun Narayanan"
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Phone Number
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
              Email Address *
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="arjun@example.com"
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Password *
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Confirm Password *
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F] disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            <FiArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already a member?{' '}
          <Link to="/login" className="font-semibold text-[#0F3D2E] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
