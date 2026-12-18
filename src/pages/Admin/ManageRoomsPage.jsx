import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  fetchResorts,
  fetchAllRoomsAdmin,
  saveRoomAdmin,
  deleteRoomAdmin
} from '../../services/resortService';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_ROOM = {
  resortId: '',
  name: '',
  type: 'Suite',
  pricePerNight: 9500,
  maxGuests: 3,
  totalRooms: 5,
  sizeSqFt: 560,
  bedType: 'King Bed',
  available: true
};

export default function ManageRoomsPage() {
  const [resorts, setResorts] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(EMPTY_ROOM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resortsData, roomsData] = await Promise.all([
        fetchResorts(),
        fetchAllRoomsAdmin().catch(() => [])
      ]);
      setResorts(resortsData);
      setRooms(roomsData);
      if (!form.resortId && resortsData[0]) {
        setForm((f) => ({ ...f, resortId: resortsData[0].id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const resortObj = resorts.find((r) => r.id === form.resortId);
    try {
      await saveRoomAdmin(
        {
          ...form,
          resortName: resortObj?.name || ''
        },
        editingId
      );
      toast.success(editingId ? 'Room updated!' : 'Room added!');
      setEditingId(null);
      setForm({ ...EMPTY_ROOM, resortId: resorts[0]?.id || '' });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to save room.');
    }
  };

  const handleToggleAvailability = async (room) => {
    try {
      await saveRoomAdmin({ available: !room.available }, room.id);
      toast.success(`Room marked ${!room.available ? 'Available' : 'Unavailable'}`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Update failed.');
    }
  };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Delete this room category?')) return;
    try {
      await deleteRoomAdmin(roomId);
      toast.success('Room removed.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading room inventory..." />;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm"
      >
        <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
          {editingId ? 'Edit Room & Tariff' : 'Add Room Category'}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <select
            required
            value={form.resortId}
            onChange={(e) => setForm({ ...form, resortId: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          >
            {resorts.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Room Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Type (Suite, Villa, Cottage)"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Price / Night (INR)"
            value={form.pricePerNight}
            onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          />
          <input
            type="number"
            min={1}
            placeholder="Max Guests"
            value={form.maxGuests}
            onChange={(e) => setForm({ ...form, maxGuests: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          />
          <input
            type="number"
            min={1}
            placeholder="Total Inventory Rooms"
            value={form.totalRooms}
            onChange={(e) => setForm({ ...form, totalRooms: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm"
          />
          <label className="flex items-center gap-2 text-sm font-medium text-[#0F3D2E]">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
            />
            Available for Booking
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <FiPlus /> {editingId ? 'Update Room' : 'Add Room'}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Room Name</th>
              <th className="px-5 py-3.5">Resort</th>
              <th className="px-5 py-3.5">Tariff / Night</th>
              <th className="px-5 py-3.5">Inventory</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                  No rooms in Firestore yet. Add a room above or click “Seed Sample Resorts &amp;
                  Offers” on the Admin Dashboard.
                </td>
              </tr>
            ) : (
              rooms.map((rm) => (
                <tr key={rm.id}>
                  <td className="px-5 py-3.5 font-bold text-[#0F3D2E]">{rm.name}</td>
                  <td className="px-5 py-3.5 text-xs">{rm.resortName || rm.resortId}</td>
                  <td className="px-5 py-3.5 font-semibold">{formatCurrency(rm.pricePerNight)}</td>
                  <td className="px-5 py-3.5">{rm.totalRooms} units</td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(rm)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        rm.available !== false
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {rm.available !== false ? 'Available' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(rm.id);
                        setForm({ ...EMPTY_ROOM, ...rm });
                      }}
                      className="rounded-lg p-1.5 text-[#0F3D2E] hover:bg-[#E7F2ED]"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(rm.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
