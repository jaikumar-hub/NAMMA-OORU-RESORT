import { useEffect, useState, useCallback } from 'react';
import { FiSliders, FiRefreshCw } from 'react-icons/fi';
import SearchBar from './SearchBar';
import ResortCard from './ResortCard';
import LoadingSpinner from './LoadingSpinner';
import { fetchResorts } from '../services/resortService';
import { useWishlist } from '../hooks/useWishlist';

const RESORT_TYPES = [
  'All',
  'Hilltop Eco Resort',
  'Backwater Luxury Resort',
  'Forest & Plantation Resort',
  'Beachfront Resort',
  'Heritage Luxury Resort',
  'Wildlife & Spa Resort'
];

export default function ResortBrowser({
  title,
  subtitle,
  initialFilters = {}
}) {
  const [filters, setFilters] = useState({
    location: initialFilters.location || '',
    resortType: initialFilters.resortType || 'All',
    minPrice: initialFilters.minPrice || '',
    maxPrice: initialFilters.maxPrice || '',
    minRating: initialFilters.minRating || '',
    sortBy: initialFilters.sortBy || 'popularity'
  });

  const [resorts, setResorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isWishlisted, toggleWishlist } = useWishlist();

  const loadResorts = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const data = await fetchResorts(activeFilters);
      setResorts(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      location: initialFilters.location ?? prev.location,
      sortBy: initialFilters.sortBy ?? prev.sortBy
    }));
  }, [initialFilters.location, initialFilters.sortBy]);

  useEffect(() => {
    loadResorts(filters);
  }, [filters, loadResorts]);

  const resetFilters = () => {
    setFilters({
      location: '',
      resortType: 'All',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sortBy: 'popularity'
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
          NAMMA ORU Collection
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
      </div>

      <div className="mb-8">
        <SearchBar
          compact
          initialValues={{
            location: filters.location,
            checkIn: initialFilters.checkIn,
            checkOut: initialFilters.checkOut,
            guests: initialFilters.guests,
            rooms: initialFilters.rooms
          }}
          onSearch={(searchPayload) => {
            setFilters((prev) => ({ ...prev, location: searchPayload.location }));
          }}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-24 rounded-2xl border border-[#0F3D2E]/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                <FiSliders className="h-4 w-4 text-[#B8911D]" />
                Filter &amp; Sort
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8911D] hover:underline"
              >
                <FiRefreshCw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                >
                  <option value="popularity">Popularity</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Resort Type
                </label>
                <select
                  value={filters.resortType}
                  onChange={(e) => setFilters((f) => ({ ...f, resortType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                >
                  {RESORT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Price Range (INR / Night)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min ₹"
                    value={filters.minPrice}
                    onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max ₹"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Minimum Rating
                </label>
                <select
                  value={filters.minRating}
                  onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5★ &amp; above</option>
                  <option value="4.7">4.7★ &amp; above</option>
                  <option value="4.8">4.8★ &amp; above</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-sm text-slate-600">
            <span>
              Showing <strong className="text-[#0F3D2E]">{resorts.length}</strong> luxury resort(s)
              {filters.location ? ` matching "${filters.location}"` : ''}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : resorts.length === 0 ? (
            <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-12 text-center">
              <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">
                No Resorts Match Your Filters
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try clearing your price ceiling or searching another South Indian destination.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {resorts.map((resort) => (
                <ResortCard
                  key={resort.id}
                  resort={resort}
                  isWishlisted={isWishlisted(resort.id)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
