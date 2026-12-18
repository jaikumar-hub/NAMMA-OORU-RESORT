import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiUpload, FiTag } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  fetchResorts,
  saveResortAdmin,
  deleteResortAdmin,
  uploadResortImage,
  fetchOffers,
  saveOfferAdmin,
  deleteOfferAdmin
} from '../../services/resortService';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_RESORT = {
  name: '',
  location: '',
  state: '',
  resortType: 'Hilltop Eco Resort',
  tagline: '',
  description: '',
  priceStarting: 8500,
  swimmingPoolDetails: '',
  restaurantDetails: '',
  parkingDetails: '',
  freeWifi: true,
  featured: true,
  popular: true,
  amenitiesText: 'Heated Pool, Spa, Free Wi-Fi, Valet Parking',
  images: []
};

const EMPTY_OFFER = {
  title: '',
  subtitle: '',
  badge: 'SEASONAL OFFER',
  code: '',
  discountText: '15% OFF',
  validUntil: '2027-12-31',
  resortLocation: 'All Resorts',
  image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  active: true
};

export default function ManageResortsPage() {
  const [resorts, setResorts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_RESORT);
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER);
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [rData, oData] = await Promise.all([fetchResorts(), fetchOffers()]);
      setResorts(rData);
      setOffers(oData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const urls = await Promise.all(
        files.map((f) => uploadResortImage(editingId || 'new-resort', f))
      );
      setForm((prev) => ({ ...prev, images: [...(prev.images || []), ...urls] }));
      toast.success('Resort image(s) uploaded to Firebase Storage!');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveResort = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        amenities: form.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };
      delete payload.amenitiesText;
      await saveResortAdmin(payload, editingId);
      toast.success(editingId ? 'Resort updated!' : 'New resort added!');
      setEditingId(null);
      setForm(EMPTY_RESORT);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Failed to save resort.');
    }
  };

  const handleEditResort = (r) => {
    setEditingId(r.id);
    setForm({
      ...EMPTY_RESORT,
      ...r,
      amenitiesText: (r.amenities || []).join(', ')
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteResort = async (id) => {
    if (!window.confirm('Delete this resort and all its rooms?')) return;
    try {
      await deleteResortAdmin(id);
      toast.success('Resort deleted.');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    try {
      await saveOfferAdmin({ ...offerForm, code: offerForm.code.toUpperCase() });
      toast.success('Special offer saved!');
      setOfferForm(EMPTY_OFFER);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Could not save offer.');
    }
  };

  const handleDeleteOffer = async (offerId) => {
    try {
      await deleteOfferAdmin(offerId);
      toast.success('Offer deleted.');
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading resorts & offers..." />;

  return (
    <div className="space-y-8">
      {/* Add / Edit Resort Form */}
      <form
        onSubmit={handleSaveResort}
        className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
            {editingId ? 'Update Resort Details' : 'Add New Luxury Resort'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_RESORT);
              }}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Resort Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Location (e.g., Munnar, Kerala) *"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
          <select
            value={form.resortType}
            onChange={(e) => setForm({ ...form, resortType: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          >
            <option>Hilltop Eco Resort</option>
            <option>Backwater Luxury Resort</option>
            <option>Forest &amp; Plantation Resort</option>
            <option>Beachfront Resort</option>
            <option>Heritage Luxury Resort</option>
            <option>Wildlife &amp; Spa Resort</option>
          </select>
          <input
            type="number"
            required
            placeholder="Starting Price (INR) *"
            value={form.priceStarting}
            onChange={(e) => setForm({ ...form, priceStarting: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Swimming Pool Details"
            value={form.swimmingPoolDetails}
            onChange={(e) => setForm({ ...form, swimmingPoolDetails: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Restaurant Details"
            value={form.restaurantDetails}
            onChange={(e) => setForm({ ...form, restaurantDetails: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Tagline"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Amenities (comma-separated)"
            value={form.amenitiesText}
            onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3.5 py-2.5 text-sm"
          />
        </div>

        <textarea
          rows={3}
          required
          placeholder="Resort Description *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="mt-4 w-full rounded-xl border border-slate-200 bg-[#FAF9F5] p-3.5 text-sm"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#0F3D2E] hover:bg-[#E7F2ED]">
              <FiUpload />
              {uploading ? 'Uploading...' : 'Upload Resort Photos'}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.popular}
                onChange={(e) => setForm({ ...form, popular: e.target.checked })}
              />
              Popular
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16533F]"
          >
            <FiPlus />
            {editingId ? 'Save Resort Updates' : 'Create Resort'}
          </button>
        </div>
      </form>

      {/* Resorts List */}
      <div className="overflow-x-auto rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FAF9F5] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Resort</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Base Price</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resorts.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3.5 font-bold text-[#0F3D2E]">
                  {r.name}{' '}
                  {r.isSamplePreview && (
                    <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                      Preview
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5">{r.location}</td>
                <td className="px-5 py-3.5 text-xs">{r.resortType}</td>
                <td className="px-5 py-3.5 font-semibold">{formatCurrency(r.priceStarting)}</td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => handleEditResort(r)}
                    className="rounded-lg p-1.5 text-[#0F3D2E] hover:bg-[#E7F2ED]"
                    title="Edit"
                  >
                    <FiEdit2 />
                  </button>
                  {!r.isSamplePreview && (
                    <button
                      type="button"
                      onClick={() => handleDeleteResort(r.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Special Offers Management */}
      <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
        <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#0F3D2E]">
          <FiTag className="text-[#D4AF37]" /> Manage Special &amp; Seasonal Offers
        </h2>
        <form onSubmit={handleSaveOffer} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Offer Title"
            value={offerForm.title}
            onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Promo Code (e.g. WINTER20)"
            value={offerForm.code}
            onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm uppercase"
          />
          <input
            type="text"
            required
            placeholder="Discount Label (e.g. 20% OFF)"
            value={offerForm.discountText}
            onChange={(e) => setOfferForm({ ...offerForm, discountText: e.target.value })}
            className="rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-sm font-semibold text-white"
          >
            Add Offer
          </button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {offers.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAF9F5] p-3.5"
            >
              <div>
                <p className="text-sm font-bold text-[#0F3D2E]">{o.title}</p>
                <p className="text-xs text-[#B8911D]">
                  Code: {o.code} • {o.discountText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteOffer(o.id)}
                className="text-rose-600 hover:text-rose-800"
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
