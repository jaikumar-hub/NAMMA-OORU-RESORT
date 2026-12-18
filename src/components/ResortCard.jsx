import { Link } from 'react-router-dom';
import { FiHeart, FiMapPin, FiStar, FiWifi, FiArrowRight } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/formatters';

export default function ResortCard({ resort, isWishlisted = false, onToggleWishlist }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative h-60 overflow-hidden bg-[#E7F2ED]">
        <img
          src={
            resort.images?.[0] ||
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
          }
          alt={resort.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Type Pill */}
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#0F3D2E]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#FAF9F5] backdrop-blur-sm">
          {resort.resortType || 'Luxury Resort'}
        </span>

        {/* Wishlist Button */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(resort);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
              isWishlisted
                ? 'bg-rose-600 text-white'
                : 'bg-white/90 text-[#0F3D2E] hover:bg-white'
            }`}
          >
            <FiHeart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Rating Badge */}
        <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0F3D2E] shadow">
          <FiStar className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
          <span>{Number(resort.rating || 4.8).toFixed(1)}</span>
          <span className="font-normal text-slate-500">({resort.reviewCount || 0})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#B8911D]">
          <FiMapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{resort.location}</span>
        </div>

        <Link to={`/resorts/${resort.id}`}>
          <h3 className="font-display mt-1.5 text-xl font-bold text-[#0F3D2E] transition-colors group-hover:text-[#16533F]">
            {resort.name}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {resort.tagline || resort.description}
        </p>

        {/* Quick Amenities */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {resort.freeWifi && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF9F5] px-2 py-1 text-[11px] font-medium text-[#0F3D2E]">
              <FiWifi className="h-3 w-3 text-[#B8911D]" /> Free Wi-Fi
            </span>
          )}
          {(resort.amenities || []).slice(0, 2).map((am) => (
            <span
              key={am}
              className="rounded-md bg-[#FAF9F5] px-2 py-1 text-[11px] font-medium text-slate-700"
            >
              {am}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-slate-400">
              Starting from
            </span>
            <span className="text-lg font-bold text-[#0F3D2E]">
              {formatCurrency(resort.priceStarting)}
            </span>
            <span className="text-xs text-slate-500"> / night</span>
          </div>

          <Link
            to={`/resorts/${resort.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#16533F]"
          >
            View Resort
            <FiArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
