import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiShield,
  FiAward,
  FiHeadphones,
  FiCompass,
  FiCopy,
  FiStar,
  FiArrowRight,
  FiCheckCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import SearchBar from '../../components/SearchBar';
import ResortCard from '../../components/ResortCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { fetchResorts, fetchOffers } from '../../services/resortService';
import { subscribeNewsletter } from '../../services/userFeaturesService';
import { useWishlist } from '../../hooks/useWishlist';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { formatCurrency } from '../../utils/formatters';

const POPULAR_DESTINATIONS = [
  {
    name: 'Munnar',
    state: 'Kerala',
    tagline: 'Misty Tea Hills',
    image:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Kumarakom',
    state: 'Kerala',
    tagline: 'Emerald Backwaters',
    image:
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Coorg',
    state: 'Karnataka',
    tagline: 'Coffee & Rainforests',
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pondicherry',
    state: 'Tamil Nadu',
    tagline: 'Coastal Heritage',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Ooty',
    state: 'Tamil Nadu',
    tagline: 'Nilgiri Queen of Hills',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Kabini',
    state: 'Karnataka',
    tagline: 'Wilderness Safaris',
    image:
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80'
  }
];

const WHY_CHOOSE_US = [
  {
    icon: FiAward,
    title: 'Curated Luxury Sanctuaries',
    desc: 'Every NAMMA ORU property is hand-inspected for architectural elegance, sustainable luxury, and serene nature immersion.'
  },
  {
    icon: FiShield,
    title: 'Zero Double-Booking Lock',
    desc: 'Real-time transactional room locks and verified Razorpay checkout guarantee instant, tamper-proof confirmation.'
  },
  {
    icon: FiHeadphones,
    title: '24/7 Personal Concierge',
    desc: 'From private helicopter pads and chauffeur pickups to candlelit dining, our concierge crafts every detail.'
  },
  {
    icon: FiCompass,
    title: 'Authentic Local Experiences',
    desc: 'Guided spice plantation walks, backwater shikara cruises, and Ayurvedic wellness rituals included with select stays.'
  }
];

const TESTIMONIALS = [
  {
    name: 'Ananya & Karthik R.',
    location: 'Bengaluru',
    resort: 'Namma Oru Mist Valley Resort, Munnar',
    quote:
      'Waking up above rolling tea clouds in our private plunge villa felt surreal. The booking and instant PDF invoice process was effortless.'
  },
  {
    name: 'Dr. Vikram Sundaram',
    location: 'Chennai',
    resort: 'Namma Oru Backwater Pavilion, Kumarakom',
    quote:
      'True South Indian hospitality elevated to world-class luxury. The sunset lagoon cruise and seafood grill were unforgettable.'
  },
  {
    name: 'Meera Krishnan',
    location: 'Hyderabad',
    resort: 'Namma Oru Coromandel Shores, Pondicherry',
    quote:
      'Immaculate rooms, responsive concierge chat, and serene ocean mornings. Our new family favorite for long weekend getaways.'
  }
];

export default function HomePage() {
  const [resorts, setResorts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const { isWishlisted, toggleWishlist } = useWishlist();
  const { recentlyViewed } = useRecentlyViewed();

  useEffect(() => {
    Promise.all([fetchResorts(), fetchOffers()])
      .then(([resortsData, offersData]) => {
        setResorts(resortsData);
        setOffers(offersData);
      })
      .finally(() => setLoading(false));
  }, []);

  const featuredResorts = resorts.filter((r) => r.featured).slice(0, 3);
  const popularResorts = [...resorts]
    .sort((a, b) => Number(b.popularityScore || 0) - Number(a.popularityScore || 0))
    .slice(0, 3);

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Coupon code ${code} copied to clipboard!`);
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      toast.success('Welcome to the NAMMA ORU Private Circle! Check your inbox for seasonal privileges.');
      setNewsletterEmail('');
    } catch (err) {
      toast.error(err.message || 'Unable to subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#09261C] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=85')"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09261C]/80 via-[#09261C]/55 to-[#09261C]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:pb-28 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#0F3D2E]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37] backdrop-blur-sm">
              South India’s Finest Luxury Collection
            </span>
            <h1 className="font-display mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Discover Your Perfect Getaway
            </h1>
            <p className="mt-5 text-base leading-relaxed text-emerald-100/90 sm:text-xl">
              Experience Luxury, Comfort and Nature with NAMMA ORU RESORT
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mx-auto mt-10 max-w-5xl"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
              Curated Regions
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/resorts"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B8911D]"
          >
            View all destinations <FiArrowRight />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {POPULAR_DESTINATIONS.map((dest) => (
            <Link
              key={dest.name}
              to={`/search?location=${encodeURIComponent(dest.name)}`}
              className="group relative h-52 overflow-hidden rounded-2xl shadow-sm"
            >
              <img
                src={dest.image}
                alt={dest.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09261C]/90 via-black/20 to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#D4AF37]">
                  {dest.state}
                </span>
                <h3 className="font-display text-lg font-bold leading-tight">{dest.name}</h3>
                <p className="text-[11px] text-emerald-100/80">{dest.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Resorts */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
                Handpicked Sanctuary Villas
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
                Featured Resorts
              </h2>
            </div>
            <Link
              to="/resorts"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B8911D]"
            >
              Explore full collection <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredResorts.map((resort) => (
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
      </section>

      {/* Special & Seasonal Offers */}
      <section id="offers" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
            Exclusive Privileges
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
            Seasonal Offers & Packages
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Apply any seasonal privilege code at checkout for instant savings on suites and private
            pool villas.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-white shadow-sm transition hover:shadow-xl"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={offer.image}
                  alt={offer.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09261C]/80 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#D4AF37] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#09261C]">
                  {offer.badge}
                </span>
                <span className="absolute bottom-3 left-4 text-xl font-bold text-white">
                  {offer.discountText}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-[#B8911D]">{offer.resortLocation}</p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#0F3D2E]">
                  {offer.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{offer.subtitle}</p>

                <div className="mt-auto flex items-center justify-between pt-5">
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(offer.code)}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#0F3D2E] bg-[#FAF9F5] px-3.5 py-2 text-xs font-bold tracking-wider text-[#0F3D2E] transition hover:bg-[#E7F2ED]"
                  >
                    <span>{offer.code}</span>
                    <FiCopy className="h-3.5 w-3.5 text-[#B8911D]" />
                  </button>
                  <Link
                    to="/resorts"
                    className="text-xs font-semibold text-[#0F3D2E] hover:text-[#B8911D]"
                  >
                    Book Offer →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Resorts */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
                Guest Favorites
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
                Most Popular Resorts
              </h2>
            </div>
            <Link
              to="/resorts?sortBy=popularity"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B8911D]"
            >
              See top rated <FiArrowRight />
            </Link>
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {popularResorts.map((resort) => (
              <ResortCard
                key={resort.id}
                resort={resort}
                isWishlisted={isWishlisted(resort.id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed Resorts (Dynamic) */}
      {recentlyViewed.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#0F3D2E]">
            Recently Viewed Resorts
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to={`/resorts/${item.id}`}
                className="flex items-center gap-3.5 rounded-2xl border border-[#0F3D2E]/10 bg-white p-3 shadow-sm transition hover:shadow-md"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-bold text-[#0F3D2E]">{item.name}</h4>
                  <p className="truncate text-xs text-slate-500">{item.location}</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#B8911D]">
                    From {formatCurrency(item.priceStarting)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="bg-[#0F3D2E] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
              The NAMMA ORU Standard
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Why Discerning Travelers Choose Us
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-emerald-700/60 bg-[#16533F]/50 p-6 backdrop-blur-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display mt-4 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-100/80">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
            Verified Stays
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
            Guest Testimonials
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex flex-col justify-between rounded-2xl border border-[#0F3D2E]/10 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex gap-1 text-[#D4AF37]">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm italic leading-relaxed text-slate-700">“{t.quote}”</p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-[#0F3D2E]">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {t.location} • {t.resort}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-r from-[#0F3D2E] via-[#16533F] to-[#0F3D2E] px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <FiCheckCircle className="mx-auto h-8 w-8 text-[#D4AF37]" />
          <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
            Join the NAMMA ORU Private Circle
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-emerald-100/85">
            Receive seasonal villa previews, members-only rates, and complimentary spa privileges
            directly in your inbox.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-xl border border-emerald-600 bg-white/95 px-4 py-3 text-sm text-[#1B2420] outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#09261C] transition hover:bg-[#e0be4e] disabled:opacity-60"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
