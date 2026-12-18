import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { requestPasswordReset, resetPasswordWithCode } from '../../services/authService';

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
      toast.success('Password reset link sent! Please check your inbox.');
    } catch (err) {
      toast.error(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetPasswordWithCode(oobCode, newPassword);
      toast.success('Password reset successfully! Please sign in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Reset link expired or invalid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[78vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#0F3D2E]/10 bg-white p-8 shadow-xl">
        {oobCode ? (
          <>
            <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Reset Password</h1>
            <p className="mt-1 text-sm text-slate-500">
              Choose a strong new password for your NAMMA ORU RESORT account.
            </p>
            <form onSubmit={handleConfirmReset} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                  New Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                  Confirm New Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F]"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </>
        ) : sent ? (
          <div className="text-center">
            <FiCheckCircle className="mx-auto h-12 w-12 text-[#0F3D2E]" />
            <h1 className="font-display mt-4 text-2xl font-bold text-[#0F3D2E]">
              Check Your Inbox
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              We have dispatched a password reset link to <strong>{email}</strong>.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Forgot Password?</h1>
            <p className="mt-1 text-sm text-slate-500">
              Enter your registered email and we will send a secure reset link.
            </p>
            <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                  Registered Email
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8911D]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D2E] py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F]"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <p className="mt-5 text-center text-sm">
              <Link to="/login" className="font-semibold text-[#0F3D2E] hover:underline">
                Back to Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
