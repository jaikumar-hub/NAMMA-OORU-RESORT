import { useEffect, useState } from 'react';
import { FiStar, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchAllReviews, deleteReview } from '../../services/reviewService';
import { formatDate } from '../../utils/formatters';

export default function ManageReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this guest review?')) return;
    try {
      await deleteReview(id);
      toast.success('Review removed.');
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      toast.error(err.message || 'Could not remove review.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading customer feedback..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">
          Customer Feedback &amp; Reviews
        </h2>
        <p className="text-sm text-slate-600">
          Review verified guest ratings and moderate community submissions.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-10 text-center text-sm text-slate-500">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-[#0F3D2E]/10 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#0F3D2E]">{rev.userName}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6E6] px-2.5 py-0.5 text-xs font-bold text-[#B8911D]">
                    <FiStar className="fill-current" /> {rev.rating}.0
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">Resort: {rev.resortId}</p>
                <h4 className="mt-2 font-semibold text-[#1B2420]">{rev.title}</h4>
                <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(rev.id)}
                className="rounded-xl p-2 text-rose-600 hover:bg-rose-50"
                title="Delete review"
              >
                <FiTrash2 />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
