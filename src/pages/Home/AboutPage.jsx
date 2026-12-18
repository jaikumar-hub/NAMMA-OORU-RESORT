import { Link } from 'react-router-dom';
import { FiAward, FiHeart, FiFeather, FiShield } from 'react-icons/fi';

export default function AboutPage() {
  return (
    <div>
      <section className="bg-[#0F3D2E] py-20 text-center text-white">
        <div className="mx-auto max-w-4xl px-4">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
            Our Story
          </span>
          <h1 className="font-display mt-3 text-4xl font-bold sm:text-5xl">
            Warm Hospitality Rooted in Nature & Heritage
          </h1>
          <p className="mt-4 text-base text-emerald-100/85">
            “Namma Oru” celebrates the timeless soul of our homeland — crafting intimate luxury
            sanctuaries across misty tea valleys, tranquil backwaters, and sun-kissed shores.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80"
            alt="NAMMA ORU RESORT Architecture"
            className="h-96 w-full rounded-3xl object-cover shadow-xl"
          />
          <div>
            <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">
              Designed Around Preservation & Serenity
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Every NAMMA ORU RESORT property is built with locally quarried stone, reclaimed teak,
              and rainwater harvesting systems, ensuring zero disruption to surrounding ecosystems.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Whether you seek an Ayurvedic rejuvenation week in Kumarakom, a mist-shrouded tea
              estate escape in Munnar, or a private coastal villa in Pondicherry, our dedicated
              concierge team turns every stay into an enduring memory.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { icon: FiAward, label: '6 Iconic Sanctuaries' },
                { icon: FiHeart, label: '98% Guest Satisfaction' },
                { icon: FiFeather, label: '100% Eco-Certified' },
                { icon: FiShield, label: 'Verified Secure Booking' }
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex items-center gap-3 rounded-xl border border-[#0F3D2E]/10 bg-white p-3.5"
                  >
                    <Icon className="h-5 w-5 text-[#D4AF37]" />
                    <span className="text-sm font-semibold text-[#0F3D2E]">{stat.label}</span>
                  </div>
                );
              })}
            </div>
            <Link
              to="/resorts"
              className="mt-8 inline-block rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#16533F]"
            >
              Explore Our Resorts
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
