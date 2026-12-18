export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function addDaysISO(days, baseDateStr) {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  let dateObj;
  if (typeof dateInput === 'object' && dateInput.toDate) {
    dateObj = dateInput.toDate();
  } else if (typeof dateInput === 'object' && dateInput.seconds) {
    dateObj = new Date(dateInput.seconds * 1000);
  } else {
    dateObj = new Date(dateInput);
  }
  if (Number.isNaN(dateObj.getTime())) return String(dateInput);
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function calculateGstRate(pricePerNight) {
  return Number(pricePerNight) >= 7500 ? 0.18 : 0.12;
}

export function getStatusBadgeClasses(status) {
  const normalized = (status || '').toLowerCase();
  switch (normalized) {
    case 'confirmed':
    case 'paid':
    case 'captured':
    case 'completed':
    case 'active':
      return 'bg-emerald-100 text-emerald-900 border border-emerald-200';
    case 'pending':
    case 'pending_payment':
    case 'initiated':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'cancelled':
    case 'failed':
    case 'payment_failed':
    case 'blocked':
      return 'bg-rose-50 text-rose-800 border border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200';
  }
}

export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
