import { jsPDF } from 'jspdf';
import { formatDate } from './formatters';

export function downloadBookingInvoicePDF(booking, payment = null) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner (Deep Emerald Green)
  doc.setFillColor(15, 61, 46);
  doc.rect(0, 0, pageWidth, 110, 'F');

  // Gold Accent Strip
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 110, pageWidth, 4, 'F');

  doc.setTextColor(250, 249, 245);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('NAMMA ORU RESORT', 40, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  doc.text('LUXURY RESORTS & NATURE RETREATS', 40, 68);
  doc.setTextColor(230, 238, 234);
  doc.text('concierge@nammaoruresort.com  |  +91 98765 43210', 40, 86);

  // Invoice Meta Right Side
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TAX INVOICE / RECEIPT', pageWidth - 40, 50, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Ref: ${booking.bookingCode || booking.id}`, pageWidth - 40, 68, { align: 'right' });
  doc.text(`Issued: ${formatDate(new Date())}`, pageWidth - 40, 86, { align: 'right' });

  // Guest & Resort Info Cards
  let y = 145;
  doc.setTextColor(27, 36, 32);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('BILLED TO', 40, y);
  doc.text('RESORT DETAILS', 310, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(booking.guestDetails?.fullName || 'Valued Guest', 40, y);
  doc.text(booking.resortName || 'NAMMA ORU RESORT', 310, y);

  y += 16;
  doc.text(booking.guestDetails?.email || '—', 40, y);
  doc.text(booking.resortLocation || 'South India', 310, y);

  y += 16;
  doc.text(booking.guestDetails?.phone || '—', 40, y);
  doc.text(`Room: ${booking.roomName || booking.roomType}`, 310, y);

  // Stay Summary Box
  y += 32;
  doc.setFillColor(250, 249, 245);
  doc.setDrawColor(212, 175, 55);
  doc.roundedRect(40, y, pageWidth - 80, 64, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 61, 46);
  doc.text('CHECK-IN', 60, y + 22);
  doc.text('CHECK-OUT', 190, y + 22);
  doc.text('NIGHTS', 320, y + 22);
  doc.text('ROOMS / GUESTS', 410, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(27, 36, 32);
  doc.text(String(booking.checkInDate || '—'), 60, y + 42);
  doc.text(String(booking.checkOutDate || '—'), 190, y + 42);
  doc.text(`${booking.nights || 1} Night(s)`, 320, y + 42);
  doc.text(`${booking.roomsCount || 1} Room / ${booking.guestsCount || 2} Guests`, 410, y + 42);

  // Price Breakdown Table
  y += 96;
  doc.setFillColor(15, 61, 46);
  doc.rect(40, y, pageWidth - 80, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DESCRIPTION', 55, y + 18);
  doc.text('AMOUNT (INR)', pageWidth - 55, y + 18, { align: 'right' });

  const rows = [
    [
      `${booking.roomName || 'Luxury Room'} (${booking.roomsCount || 1} × ${booking.nights || 1} night(s) @ INR ${booking.pricePerNight || 0})`,
      `INR ${Number(booking.baseAmount || 0).toLocaleString('en-IN')}`
    ]
  ];

  if (Number(booking.discountAmount) > 0) {
    rows.push([
      `Discount Applied (${booking.couponCode || 'PROMO'})`,
      `- INR ${Number(booking.discountAmount).toLocaleString('en-IN')}`
    ]);
  }

  rows.push([
    `GST & Hospitality Taxes (${Math.round((booking.gstRate || 0.12) * 100)}%)`,
    `INR ${Number(booking.taxAmount || 0).toLocaleString('en-IN')}`
  ]);

  doc.setTextColor(27, 36, 32);
  doc.setFont('helvetica', 'normal');
  y += 28;

  rows.forEach(([label, val], idx) => {
    const rowY = y + idx * 30;
    doc.setDrawColor(230, 235, 232);
    doc.line(40, rowY + 30, pageWidth - 40, rowY + 30);
    doc.text(label, 55, rowY + 19);
    doc.text(val, pageWidth - 55, rowY + 19, { align: 'right' });
  });

  y += rows.length * 30 + 14;
  doc.setFillColor(251, 246, 230);
  doc.rect(40, y, pageWidth - 80, 34, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 61, 46);
  doc.text('TOTAL PAID', 55, y + 22);
  doc.text(
    `INR ${Number(booking.finalAmount || 0).toLocaleString('en-IN')}`,
    pageWidth - 55,
    y + 22,
    { align: 'right' }
  );

  // Payment Metadata
  y += 64;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 61, 46);
  doc.text('PAYMENT VERIFICATION', 40, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 80, 75);
  doc.text(
    `Payment Status: ${(booking.paymentStatus || 'PAID').toUpperCase()}   |   Method: ${(
      payment?.method ||
      booking.paymentMethod ||
      'Razorpay Online'
    ).toUpperCase()}`,
    40,
    y
  );
  y += 16;
  doc.text(
    `Transaction ID: ${payment?.razorpayPaymentId || booking.paymentId || 'Verified via Razorpay'}`,
    40,
    y
  );

  // Footer
  doc.setDrawColor(212, 175, 55);
  doc.line(40, 760, pageWidth - 40, 760);
  doc.setFontSize(8.5);
  doc.setTextColor(110, 120, 115);
  doc.text(
    'This is a computer-generated invoice and does not require a physical signature. Thank you for choosing NAMMA ORU RESORT.',
    pageWidth / 2,
    780,
    { align: 'center' }
  );

  doc.save(`NAMMA-ORU-RESORT-Invoice-${booking.bookingCode || booking.id}.pdf`);
}
