import { useEffect, useState } from 'react';
import { FiShield, FiSlash, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchAllUsersAdmin, toggleUserBlockAdmin } from '../../services/authService';
import { formatDate } from '../../utils/formatters';

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchAllUsersAdmin();
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleBlock = async (u) => {
    try {
      await toggleUserBlockAdmin(u.id, !u.isBlocked);
      toast.success(`User ${!u.isBlocked ? 'blocked' : 'unblocked'} successfully.`);
      await loadUsers();
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading registered guests..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">Manage Guests &amp; Users</h2>
        <p className="text-sm text-slate-600">
          View registered member accounts, roles, and account access controls.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Guest</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Joined</th>
              <th className="px-5 py-3.5 text-right">Status / Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5 font-bold text-[#0F3D2E]">
                  {u.fullName || 'Guest'}
                </td>
                <td className="px-5 py-3.5">{u.email}</td>
                <td className="px-5 py-3.5 text-xs">{u.phone || '—'}</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F2ED] px-2.5 py-0.5 text-xs font-semibold text-[#0F3D2E] uppercase">
                    {u.role === 'admin' && <FiShield className="h-3 w-3 text-[#B8911D]" />}
                    {u.role || 'user'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                <td className="px-5 py-3.5 text-right">
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(u)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        u.isBlocked
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      {u.isBlocked ? (
                        <>
                          <FiCheckCircle /> Unblock
                        </>
                      ) : (
                        <>
                          <FiSlash /> Block
                        </>
                      )}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
