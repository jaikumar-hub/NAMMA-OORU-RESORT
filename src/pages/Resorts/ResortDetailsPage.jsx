import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiMapPin,
  FiStar,
  FiHeart,
  FiWifi,
  FiCheck,
  FiCompass,
  FiUsers,
  FiMaximize2
} from 'react-icons/fi';
import { FaSwimmingPool, FaUtensils, FaParking } from 'react-icons/fa';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import GoogleMapEmbed from '../../components/GoogleMapEmbed';
import { fetchResortById, fetchRoomsByResort } from '../../services/resortService';
import {
  fetchReviewsByResort,
  submitReviewServer,
  uploadReviewPhoto
} from '../../services/reviewService';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useWishlist } from '../../hooks/useWishlist';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function ResortDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { updateDraft } = useBooking();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { recordView } = useRecentlyViewed();

  const [resort, setResort] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);

  // Review state
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewPhotos, setReviewPhotos] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchResortById(id), fetchRoomsByResort(id), fetchReviewsByResort(id)])
      .then(([resortData, roomsData, reviewsData]) => {
        setResort(resortData);
        setRooms(roomsData);
        setReviews(reviewsData);
        if (resortData) recordView(resortData);
      })
      .finally(() => setLoading(false));
  }, [id, recordView]);

  if (loading) return <LoadingSpinner fullScreen label="Opening resort sanctuary..." />;

  if (!resort) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Resort Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The resort you are looking for may have moved or been archived.
        </p>
      </div>
    );
  }

  const images =
    resort.images?.length > 0
      ? resort.images
      : ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'];

  const handleBookRoom = (room) => {
    updateDraft({ resort, room });
    navigate(`/book/${resort.id}?roomId=${room.id}`);
  };

  const handleBookNowDefault = () => {
    const firstAvailable = rooms.find((r) => r.available !== false) || rooms[0];
    if (firstAvailable) {
      handleBookRoom(firstAvailable);
    } else {
      document.getElementById('rooms-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePhotoUpload = async (e) => {
    if (!user) return;
    const files = Array.from(e.target.files || []).slice(0, 3);
    try {
      const urls = await Promise.all(files.map((f) => uploadReviewPhoto(user.uid, f)));
      setReviewPhotos((prev) => [...prev, ...urls].slice(0, 3));
      toast.success('Photo uploaded!');
    } catch (err) {
      toast.error(err.message || 'Could not upload review photo.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to submit a verified guest review.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitReviewServer({
        resortId: resort.id,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
        photos: reviewPhotos
      });
      toast.success('Thank you! Your verified review has been published.');
      setReviewForm({ rating: 5, title: '', comment: '' });
      setReviewPhotos([]);
      const updated = await fetchReviewsByResort(resort.id);
      setReviews(updated);
    } catch (err) {
      toast.error(err.message || 'Only guests with confirmed/completed stays can submit reviews.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-block rounded-full bg-[#E7F2ED] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
            {resort.resortType}
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-5xl">
            {resort.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B8911D]">
              <FiMapPin className="h-4 w-4" />
              {resort.location}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F3D2E]">
              <FiStar className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" />
              {Number(resort.rating || 4.8).toFixed(1)} ({resort.reviewCount || reviews.length}{' '}
              reviews)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleWishlist(resort)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              isWishlisted(resort.id)
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-[#0F3D2E] hover:bg-[#FAF9F5]'
            }`}
          >
            <FiHeart className={isWishlisted(resort.id) ? 'fill-current' : ''} />
            {isWishlisted(resort.id) ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={handleBookNowDefault}
            className="rounded-xl bg-[#0F3D2E] px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#16533F]"
          >
            Book Now • From {formatCurrency(resort.priceStarting)}
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="mt-6 grid gap-3 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl bg-[#E7F2ED] lg:col-span-8">
          <img
            src={images[activeImage]}
            alt={resort.name}
            className="h-80 w-full object-cover sm:h-[430px]"
          />
        </div>
        <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1">
          {images.slice(0, 3).map((img, idx) => (
            <button
              key={img + idx}
              type="button"
              onClick={() => setActiveImage(idx)}
              className={`overflow-hidden rounded-2xl border-2 transition ${
                activeImage === idx ? 'border-[#D4AF37]' : 'border-transparent opacity-85 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`${resort.name} ${idx + 1}`} className="h-24 w-full object-cover lg:h-[135px]" />
            </button>
          ))}
        </div>
      </div>

      {/* Overview & Facilities */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
              About the Sanctuary
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">{resort.description}</p>

            {/* Core Highlight Cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF9F5] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                  <FaSwimmingPool className="text-[#B8911D]" />
                  Swimming Pool
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {resort.swimmingPoolDetails || 'Temperature-controlled Infinity Pool'}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                  <FaUtensils className="text-[#B8911D]" />
                  Fine Dining &amp; Restaurant
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {resort.restaurantDetails || 'Signature Multi-cuisine & Regional Dining'}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                  <FiWifi className="text-[#B8911D]" />
                  Complimentary High-Speed Wi-Fi
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {resort.freeWifi !== false
                    ? 'Fiber Wi-Fi across all suites, lounges, and poolside decks.'
                    : 'Wi-Fi available in lobby lounges.'}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                  <FaParking className="text-[#B8911D]" />
                  Parking &amp; Valet
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {resort.parkingDetails || 'Complimentary Secured Valet Parking'}
                </p>
              </div>
            </div>

            {/* Amenities Chips */}
            <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#0F3D2E]">
              Resort Amenities
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(resort.amenities || []).map((am) => (
                <span
                  key={am}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/15 bg-[#FAF9F5] px-3.5 py-1.5 text-xs font-medium text-[#0F3D2E]"
                >
                  <FiCheck className="h-3.5 w-3.5 text-[#B8911D]" />
                  {am}
                </span>
              ))}
            </div>
          </section>

          {/* Rooms Section */}
          <section id="rooms-section" className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
              Suites &amp; Private Villas
            </h2>
            {rooms.map((room) => (
              <div
                key={room.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#0F3D2E]/10 bg-white shadow-sm sm:flex-row"
              >
                <img
                  src={room.image || images[0]}
                  alt={room.name}
                  className="h-52 w-full object-cover sm:h-auto sm:w-64"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[#0F3D2E]">
                        {room.name}
                      </h3>
                      <span className="rounded-full bg-[#FBF6E6] px-3 py-1 text-xs font-semibold text-[#B8911D]">
                        {room.type}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <FiUsers className="text-[#0F3D2E]" /> Max {room.maxGuests} Guests
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiMaximize2 className="text-[#0F3D2E]" /> {room.sizeSqFt || 520} sq.ft
                      </span>
                      <span>• {room.bedType || 'King Bed'}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(room.facilities || []).map((fac) => (
                        <span
                          key={fac}
                          className="rounded-md bg-[#FAF9F5] px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          {fac}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="text-xl font-bold text-[#0F3D2E]">
                        {formatCurrency(room.pricePerNight)}
                      </span>
                      <span className="text-xs text-slate-500"> / night + taxes</span>
                    </div>
                    <button
                      type="button"
                      disabled={room.available === false}
                      onClick={() => handleBookRoom(room)}
                      className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#16533F] disabled:bg-slate-300"
                    >
                      {room.available === false ? 'Unavailable' : 'Select & Book'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Reviews Section */}
          <section className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
              Guest Reviews &amp; Ratings
            </h2>

            {/* Submit Verified Review */}
            <form
              onSubmit={handleReviewSubmit}
              className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF9F5] p-5"
            >
              <h3 className="text-sm font-bold text-[#0F3D2E]">
                Share Your Stay Experience (Verified Guests)
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Star Rating
                  </label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Magical misty mornings!"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <textarea
                rows={3}
                required
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Tell future guests about the suites, food, and hospitality..."
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <label className="cursor-pointer text-xs font-semibold text-[#0F3D2E] hover:underline">
                  + Upload Stay Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-[#0F3D2E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#16533F] disabled:opacity-60"
                >
                  {submittingReview ? 'Publishing...' : 'Publish Verified Review'}
                </button>
              </div>
            </form>

            {/* Review List */}
            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No verified reviews yet for this property. Be the first guest to review after your
                  stay!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-slate-100 pb-4 last:border-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-[#0F3D2E]">{rev.userName}</p>
                        <p className="text-xs text-slate-400">{formatDate(rev.createdAt)}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6E6] px-2.5 py-1 text-xs font-bold text-[#B8911D]">
                        <FiStar className="h-3.5 w-3.5 fill-current" /> {rev.rating}.0
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-[#1B2420]">{rev.title}</h4>
                    <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                    {rev.photos?.length > 0 && (
                      <div className="mt-2 flex gap-2">
                        {rev.photos.map((p) => (
                          <img
                            key={p}
                            src={p}
                            alt="Guest stay"
                            className="h-16 w-16 rounded-lg object-cover"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar: Google Map & Nearby Attractions */}
        <aside className="space-y-6 lg:col-span-4">
          <GoogleMapEmbed
            name={resort.name}
            location={resort.location}
            coordinates={resort.coordinates}
          />

          <div className="rounded-2xl border border-[#0F3D2E]/10 bg-white p-5 shadow-sm">
            <h3 className="font-display flex items-center gap-2 text-xl font-bold text-[#0F3D2E]">
              <FiCompass className="text-[#D4AF37]" />
              Nearby Tourist Attractions
            </h3>
            <ul className="mt-4 space-y-3">
              {(resort.nearbyAttractions || []).map((attr) => (
                <li
                  key={attr.name}
                  className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm last:border-0"
                >
                  <span className="font-medium text-[#1B2420]">{attr.name}</span>
                  <span className="rounded-full bg-[#E7F2ED] px-2.5 py-0.5 text-xs font-semibold text-[#0F3D2E]">
                    {attr.distance}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
