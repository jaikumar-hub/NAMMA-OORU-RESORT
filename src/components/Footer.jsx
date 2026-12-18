import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="border-t border-[#D4AF37]/30 bg-[#09261C] text-[#FAF9F5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#0F3D2E]">
                <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
                  <path
                    d="M18 5L29 27H7L18 5Z"
                    stroke="#D4AF37"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="18" cy="21" r="2.8" fill="#D4AF37" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold tracking-wider text-white">
                  NAMMA ORU RESORT
                </h3>
                <p className="text-[10px] tracking-[0.25em] text-[#D4AF37]">
                  SANCTUARY OF SERENITY
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">
              Handcrafted luxury resorts nestled across the misty Western Ghats, serene Kerala
              backwaters, and pristine Coromandel coastlines.
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-700 text-emerald-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <FiInstagram className="h-4 w-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-700 text-emerald-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <FiFacebook className="h-4 w-4" />
              </a>
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-700 text-emerald-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <FiTwitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-widest text-[#D4AF37]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link to="/resorts" className="hover:text-white transition">
                  All Luxury Resorts
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  Our Heritage & Philosophy
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-white transition">
                  Guest Stories & Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Concierge & Support
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#D4AF37] transition">
                  Management Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-widest text-[#D4AF37]">
              Destinations
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link to="/search?location=Munnar" className="hover:text-white transition">
                  Munnar Tea Valleys
                </Link>
              </li>
              <li>
                <Link to="/search?location=Kumarakom" className="hover:text-white transition">
                  Kumarakom Backwaters
                </Link>
              </li>
              <li>
                <Link to="/search?location=Coorg" className="hover:text-white transition">
                  Coorg Coffee Estates
                </Link>
              </li>
              <li>
                <Link to="/search?location=Pondicherry" className="hover:text-white transition">
                  Pondicherry Coastline
                </Link>
              </li>
              <li>
                <Link to="/search?location=Ooty" className="hover:text-white transition">
                  Ooty Heritage Hills
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-widest text-[#D4AF37]">
              24/7 Concierge
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-start gap-2.5">
                <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>42 Cathedral Garden Road, Nungambakkam, Chennai, Tamil Nadu 600034</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiPhone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{import.meta.env.VITE_SUPPORT_PHONE || '+91 98765 43210'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiMail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{import.meta.env.VITE_SUPPORT_EMAIL || 'concierge@nammaoruresort.com'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-emerald-800/70 pt-6 text-xs text-emerald-200/70 sm:flex-row">
          <p>© {new Date().getFullYear()} NAMMA ORU RESORT Hospitality Pvt. Ltd. All rights reserved.</p>
          <p>Secured by Firebase & Razorpay Verified Payments</p>
        </div>
      </div>
    </footer>
  );
}
