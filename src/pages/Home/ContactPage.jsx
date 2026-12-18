import { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { submitContactInquiry } from '../../services/userFeaturesService';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Reservation Inquiry',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactInquiry(form);
      toast.success('Thank you! Our hospitality concierge will contact you within 2 hours.');
      setForm({ name: '', email: '', phone: '', subject: 'Reservation Inquiry', message: '' });
    } catch (err) {
      toast.error(err.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#B8911D]">
          We’re Here 24/7
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#0F3D2E]">
          Contact Concierge & Reservations
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          Planning a wedding retreat, corporate offsite, or private villa getaway? Reach out to our
          reservations specialists.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Info */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl bg-[#0F3D2E] p-8 text-white shadow-xl">
            <h2 className="font-display text-2xl font-bold text-[#D4AF37]">
              Hospitality Headquarters
            </h2>
            <p className="mt-2 text-sm text-emerald-100/80">
              Dedicated reservations & bespoke travel planning desk open daily.
            </p>
            <div className="mt-8 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <FiMapPin className="mt-1 h-5 w-5 text-[#D4AF37]" />
                <div>
                  <p className="font-semibold">Corporate Concierge Office</p>
                  <p className="text-emerald-100/75">
                    42 Cathedral Garden Road, Nungambakkam, Chennai, Tamil Nadu 600034
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiPhone className="mt-1 h-5 w-5 text-[#D4AF37]" />
                <div>
                  <p className="font-semibold">Reservations Desk</p>
                  <p className="text-emerald-100/75">
                    {import.meta.env.VITE_SUPPORT_PHONE || '+91 98765 43210'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiMail className="mt-1 h-5 w-5 text-[#D4AF37]" />
                <div>
                  <p className="font-semibold">Email Concierge</p>
                  <p className="text-emerald-100/75">
                    {import.meta.env.VITE_SUPPORT_EMAIL || 'concierge@nammaoruresort.com'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#0F3D2E]/10 bg-white p-8 shadow-sm lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-3 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-3 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-3 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
                Topic
              </label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-3 text-sm outline-none focus:border-[#0F3D2E]"
              >
                <option>Reservation Inquiry</option>
                <option>Private Events & Weddings</option>
                <option>Airport Transfers</option>
                <option>Payment & Invoice Support</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase text-[#0F3D2E]">
              Message *
            </label>
            <textarea
              rows={5}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us your preferred resort, dates, or special requests..."
              className="w-full rounded-xl border border-slate-200 bg-[#FAF9F5] px-4 py-3 text-sm outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#16533F] disabled:opacity-60"
          >
            <FiSend className="h-4 w-4 text-[#D4AF37]" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
