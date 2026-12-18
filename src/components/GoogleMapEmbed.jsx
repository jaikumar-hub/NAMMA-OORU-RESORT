import { FiMapPin, FiExternalLink } from 'react-icons/fi';

export default function GoogleMapEmbed({ name, location, coordinates }) {
  const lat = coordinates?.lat || 10.0889;
  const lng = coordinates?.lng || 77.0595;
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasApiKey = Boolean(mapsApiKey && !mapsApiKey.includes('your_google_maps'));

  const queryStr = encodeURIComponent(`${name || ''} ${location || ''}`.trim() || `${lat},${lng}`);
  const iframeSrc = hasApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${lat},${lng}&zoom=13`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=13&output=embed`;

  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${queryStr}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#0F3D2E]/15 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
          <FiMapPin className="h-4 w-4 text-[#D4AF37]" />
          <span>{location || 'Resort Location Map'}</span>
        </div>
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:text-[#B8911D]"
        >
          Open in Google Maps
          <FiExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="relative h-72 w-full bg-[#E7F2ED]">
        <iframe
          title={`Map of ${name}`}
          src={iframeSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
}
