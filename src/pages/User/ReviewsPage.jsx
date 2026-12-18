import { useEffect, useState } from 'react';
import { FiStar, FiEdit2, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import {
  fetchAllReviews,
  updateReview,
  deleteReview
} from '../../services/reviewService';
import { formatDate } from '../../utils/formatters';

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ rating: 5, title: '', comment: '' });

  const loadReviews = async () => {
    setLoading(true);
    try {
      const data = await fetchAllReviews();
      setReviews(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleStartEdit = (rev) => {
    setEditingId(rev.id);
    setEditDraft({ rating: rev.rating, title: rev.title, comment: rev.comment });
  };

  const handleSaveEdit = async (reviewId) => {
    try {
      await updateReview(reviewId, editDraft);
      toast.success('Review updated!');
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      toast.error(err.message || 'Could not update review.');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await deleteReview(reviewId);
      toast.success('Review deleted.');
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      toast.error(err.message || 'Could not delete review.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading guest stories..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
        Verified Community Feedback
      </span>
      <h1 className="font-display mt-1 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
        Guest Reviews &amp; Experiences
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Reviews are posted exclusively by guests with verified resort bookings. Visit any resort
        page to share your own stay story.
      </p>

      <div className="mt-8 space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-10 text-center text-sm text-slate-500">
            No reviews submitted yet. After completing a stay, publish a verified review from the
            resort details page!
          </div>
        ) : (
          reviews.map((rev) => {
            const isOwner = user && rev.userId === user.uid;
            const isEditing = editingId === rev.id;
            return (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={editDraft.rating}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, rating: Number(e.target.value) })
                        }
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editDraft.title}
                        onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={editDraft.comment}
                      onChange={(e) => setEditDraft({ ...editDraft, comment: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(rev.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white"
                      >
                        <FiSave /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
                      >
                        <FiX /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-bold text-[#0F3D2E]">{rev.userName}</p>
                        <p className="text-xs text-slate-400">
                          Resort ID: {rev.resortId} • {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6E6] px-3 py-1 text-xs font-bold text-[#B8911D]">
                          <FiStar className="fill-current" /> {rev.rating}.0
                        </span>
                        {isOwner && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(rev)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                              title="Edit review"
                            >
                              <FiEdit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(rev.id)}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete review"
                            >
                              <FiTrash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#1B2420]">{rev.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
