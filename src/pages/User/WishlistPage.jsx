import { Link } from 'react-router-dom';
import { FiHeart, FiTrash2, FiArrowRight } from 'react-icons/fi';
import { useWishlist } from '../../hooks/useWishlist';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';

export default function WishlistPage() {
  const { wishlist, loading, toggleWishlist } = useWishlist();

  if (loading) return <LoadingSpinner fullScreen label="Loading saved resorts..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Saved Sanctuary Wishlist</h1>
      <p className="mt-1 text-sm text-slate-600">
        Your curated list of favourite NAMMA ORU luxury resorts.
      </p>

      {wishlist.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#0F3D2E]/10 bg-white p-12 text-center">
          <FiHeart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="font-display mt-3 text-2xl font-bold text-[#0F3D2E]">
            Your Wishlist is Empty
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart icon on any resort to save it for your upcoming vacation.
          </p>
          <Link
            to="/resorts"
            className="mt-5 inline-block rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
          >
            Explore Resorts
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm"
            >
              <img
                src={item.image}
                alt={item.resortName}
                className="h-48 w-full object-cover"
              />
              <div className="p-5">
                <p className="text-xs font-semibold text-[#B8911D]">{item.resortLocation}</p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#0F3D2E]">
                  {item.resortName}
                </h3>
                <p className="mt-2 text-sm font-bold text-[#0F3D2E]">
                  From {formatCurrency(item.priceStarting)} / night
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Link
                    to={`/resorts/${item.resortId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white"
                  >
                    View &amp; Book <FiArrowRight />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist({ id: item.resortId, name: item.resortName })}
                    className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    title="Remove"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
