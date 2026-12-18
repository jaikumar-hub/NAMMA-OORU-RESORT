import { useEffect, useState } from 'react';
import { FiCamera, FiSave, FiLock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import {
  updateUserProfile,
  uploadProfileAvatar,
  changeCurrentPassword
} from '../../services/authService';

export default function UserProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    city: '',
    address: '',
    preferences: ''
  });
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm({
      fullName: profile?.fullName || user?.displayName || '',
      phone: profile?.phone || '',
      city: profile?.city || '',
      address: profile?.address || '',
      preferences: profile?.preferences || ''
    });
  }, [profile, user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile(user.uid, form);
      await refreshProfile(user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadProfileAvatar(user.uid, file);
      await refreshProfile(user);
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(err.message || 'Avatar upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    try {
      await changeCurrentPassword(newPassword);
      setNewPassword('');
      toast.success('Password updated!');
    } catch (err) {
      toast.error(err.message || 'Please re-login recently before changing password.');
    }
  };

  const avatarSrc =
    profile?.photoURL ||
    user?.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(form.fullName || 'Guest')}&background=0F3D2E&color=D4AF37`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">My Profile</h1>
      <p className="mt-1 text-sm text-slate-600">
        Manage your personal contact information, avatar, and stay preferences.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-12">
        {/* Avatar Card */}
        <div className="rounded-3xl border border-[#0F3D2E]/10 bg-white p-6 text-center shadow-sm md:col-span-4">
          <div className="relative mx-auto h-28 w-28">
            <img
              src={avatarSrc}
              alt="Profile Avatar"
              className="h-28 w-28 rounded-full border-4 border-[#D4AF37]/40 object-cover"
            />
            <label className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#0F3D2E] text-[#D4AF37] shadow transition hover:scale-105">
              <FiCamera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>
          <p className="mt-4 font-bold text-[#0F3D2E]">{form.fullName || 'Guest'}</p>
          <p className="text-xs text-slate-500">{user?.email}</p>
          {uploading && <p className="mt-2 text-xs text-[#B8911D]">Uploading photo...</p>}
        </div>

        {/* Profile Form */}
        <div className="space-y-6 md:col-span-8">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">Personal Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  City
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Dietary / Room Preferences
              </label>
              <input
                type="text"
                placeholder="Vegetarian meals, high-floor tea valley view, feather-free pillows..."
                value={form.preferences}
                onChange={(e) => setForm({ ...form, preferences: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16533F]"
            >
              <FiSave className="text-[#D4AF37]" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Password Update */}
          <form
            onSubmit={handlePasswordChange}
            className="rounded-3xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm"
          >
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#0F3D2E]">
              <FiLock className="text-[#D4AF37]" /> Update Password
            </h2>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="password"
                minLength={6}
                required
                placeholder="New password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
              <button
                type="submit"
                className="rounded-xl border border-[#0F3D2E] px-5 py-2.5 text-sm font-semibold text-[#0F3D2E] hover:bg-[#E7F2ED]"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
