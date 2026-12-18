const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const nodemailer = require('nodemailer');

admin.initializeApp();
const db = admin.firestore();

setGlobalOptions({ region: 'asia-south1', maxInstances: 10 });

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new HttpsError(
      'failed-precondition',
      'Payment gateway credentials are not configured on the server.'
    );
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function calculateNights(checkInStr, checkOutStr) {
  const start = new Date(`${checkInStr}T00:00:00Z`);
  const end = new Date(`${checkOutStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new HttpsError('invalid-argument', 'Invalid check-in or check-out date.');
  }
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  if (diffDays < 1 || diffDays > 60) {
    throw new HttpsError('invalid-argument', 'Stay duration must be between 1 and 60 nights.');
  }
  return diffDays;
}

function datesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

async function sendEmailNotification({ to, subject, html }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !to) {
    return { sent: false, reason: 'SMTP not configured' };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    await transporter.sendMail({
      from: MAIL_FROM || SMTP_USER,
      to,
      subject,
      html
    });
    return { sent: true };
  } catch (err) {
    console.error('Email dispatch error:', err);
    return { sent: false, reason: err.message };
  }
}

async function sendSmsNotification({ to, body }) {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER } = process.env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM_NUMBER || !to) {
    return { sent: false, reason: 'SMS provider not configured' };
  }
  try {
    const authHeader = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');
    const params = new URLSearchParams({
      To: to,
      From: TWILIO_FROM_NUMBER,
      Body: body
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      }
    );
    if (!res.ok) {
      const text = await res.text();
      console.error('Twilio API error:', text);
      return { sent: false, reason: text };
    }
    return { sent: true };
  } catch (err) {
    console.error('SMS dispatch error:', err);
    return { sent: false, reason: err.message };
  }
}

async function assertAdmin(auth) {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (auth.token?.admin === true) return true;
  const adminDoc = await db.collection('admins').doc(auth.uid).get();
  if (adminDoc.exists && adminDoc.data().active === true) return true;
  throw new HttpsError('permission-denied', 'Admin privileges required.');
}

/**
 * 1. Create Booking + Razorpay Order with Double-Booking Transaction Lock
 */
exports.createBookingOrder = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to book a resort.');
  }

  const uid = request.auth.uid;
  const {
    resortId,
    roomId,
    checkInDate,
    checkOutDate,
    roomsCount = 1,
    guestsCount = 2,
    couponCode = '',
    guestDetails = {}
  } = request.data || {};

  if (!resortId || !roomId || !checkInDate || !checkOutDate) {
    throw new HttpsError('invalid-argument', 'Missing required booking fields.');
  }

  const parsedRooms = Number(roomsCount);
  const parsedGuests = Number(guestsCount);
  if (!Number.isInteger(parsedRooms) || parsedRooms < 1 || parsedRooms > 10) {
    throw new HttpsError('invalid-argument', 'Rooms count must be between 1 and 10.');
  }
  if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 40) {
    throw new HttpsError('invalid-argument', 'Invalid guests count.');
  }

  const nights = calculateNights(checkInDate, checkOutDate);
  const nowMs = Date.now();
  const holdCutoffMs = nowMs - 15 * 60 * 1000;

  // Run Firestore transaction to verify room inventory and create pending booking
  const txResult = await db.runTransaction(async (tx) => {
    const resortRef = db.collection('resorts').doc(resortId);
    const roomRef = db.collection('rooms').doc(roomId);
    const [resortSnap, roomSnap] = await Promise.all([tx.get(resortRef), tx.get(roomRef)]);

    if (!resortSnap.exists) {
      throw new HttpsError('not-found', 'Selected resort not found.');
    }
    if (!roomSnap.exists) {
      throw new HttpsError('not-found', 'Selected room type not found.');
    }

    const resort = resortSnap.data();
    const room = roomSnap.data();

    if (room.resortId !== resortId) {
      throw new HttpsError('invalid-argument', 'Room does not belong to this resort.');
    }
    if (room.available === false) {
      throw new HttpsError('failed-precondition', 'This room type is currently unavailable.');
    }

    const maxGuestsAllowed = (Number(room.maxGuests) || 2) * parsedRooms;
    if (parsedGuests > maxGuestsAllowed) {
      throw new HttpsError(
        'invalid-argument',
        `Maximum ${maxGuestsAllowed} guests allowed for ${parsedRooms} room(s).`
      );
    }

    // Check overlapping bookings in the transaction
    const overlapQuery = db
      .collection('bookings')
      .where('roomId', '==', roomId)
      .where('status', 'in', ['confirmed', 'pending_payment']);

    const existingSnap = await tx.get(overlapQuery);
    let bookedRooms = 0;

    existingSnap.forEach((docSnap) => {
      const b = docSnap.data();
      if (b.status === 'pending_payment') {
        const createdMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        if (createdMs < holdCutoffMs) return; // expired unpaid hold
      }
      if (datesOverlap(checkInDate, checkOutDate, b.checkInDate, b.checkOutDate)) {
        bookedRooms += Number(b.roomsCount) || 1;
      }
    });

    const totalInventory = Number(room.totalRooms || room.totalInventory || 5);
    const remainingRooms = totalInventory - bookedRooms;
    if (remainingRooms < parsedRooms) {
      throw new HttpsError(
        'resource-exhausted',
        remainingRooms <= 0
          ? 'Sorry, all rooms of this category are sold out for the selected dates.'
          : `Only ${remainingRooms} room(s) remaining for the selected dates.`
      );
    }

    const pricePerNight = Number(room.pricePerNight);
    const baseAmount = pricePerNight * parsedRooms * nights;

    // Coupon validation
    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode && couponCode.trim()) {
      const normalizedCode = couponCode.trim().toUpperCase();
      const couponSnap = await tx.get(
        db.collection('coupons').where('code', '==', normalizedCode).limit(1)
      );
      if (couponSnap.empty) {
        throw new HttpsError('not-found', 'Invalid coupon code.');
      }
      const couponDoc = couponSnap.docs[0];
      const coupon = couponDoc.data();
      if (!coupon.active) {
        throw new HttpsError('failed-precondition', 'This coupon is no longer active.');
      }
      if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
        throw new HttpsError('failed-precondition', 'This coupon has expired.');
      }
      if (coupon.minBookingAmount && baseAmount < Number(coupon.minBookingAmount)) {
        throw new HttpsError(
          'failed-precondition',
          `Minimum booking amount of ₹${coupon.minBookingAmount} required for this coupon.`
        );
      }
      if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
        throw new HttpsError('failed-precondition', 'Coupon usage limit reached.');
      }

      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((baseAmount * Number(coupon.discountValue)) / 100);
        if (coupon.maxDiscount && discountAmount > Number(coupon.maxDiscount)) {
          discountAmount = Number(coupon.maxDiscount);
        }
      } else {
        discountAmount = Math.min(baseAmount, Number(coupon.discountValue));
      }
      appliedCoupon = {
        id: couponDoc.id,
        code: normalizedCode,
        discountAmount
      };
    }

    const discountedSubtotal = Math.max(0, baseAmount - discountAmount);
    const gstRate = pricePerNight >= 7500 ? 0.18 : 0.12;
    const taxAmount = Math.round(discountedSubtotal * gstRate);
    const finalAmount = discountedSubtotal + taxAmount;

    const bookingRef = db.collection('bookings').doc();
    const bookingCode = `NOR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const bookingPayload = {
      bookingCode,
      userId: uid,
      resortId,
      resortName: resort.name,
      resortLocation: resort.location,
      resortImage: resort.images?.[0] || '',
      roomId,
      roomName: room.name,
      roomType: room.type || room.name,
      checkInDate,
      checkOutDate,
      nights,
      roomsCount: parsedRooms,
      guestsCount: parsedGuests,
      pricePerNight,
      baseAmount,
      discountAmount,
      couponCode: appliedCoupon?.code || null,
      couponId: appliedCoupon?.id || null,
      gstRate,
      taxAmount,
      finalAmount,
      currency: 'INR',
      guestDetails: {
        fullName: guestDetails.fullName || request.auth.token?.name || 'Guest',
        email: guestDetails.email || request.auth.token?.email || '',
        phone: guestDetails.phone || '',
        specialRequests: guestDetails.specialRequests || ''
      },
      status: 'pending_payment',
      paymentStatus: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    tx.set(bookingRef, bookingPayload);

    return {
      bookingId: bookingRef.id,
      bookingCode,
      finalAmount,
      pricing: {
        nights,
        pricePerNight,
        baseAmount,
        discountAmount,
        gstRate,
        taxAmount,
        finalAmount
      }
    };
  });

  // Create Razorpay order outside transaction
  const razorpay = getRazorpayInstance();
  const order = await razorpay.orders.create({
    amount: Math.round(txResult.finalAmount * 100), // in paise
    currency: 'INR',
    receipt: txResult.bookingCode,
    notes: {
      bookingId: txResult.bookingId,
      userId: uid,
      resortId
    }
  });

  await db.collection('bookings').doc(txResult.bookingId).update({
    razorpayOrderId: order.id,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return {
    bookingId: txResult.bookingId,
    bookingCode: txResult.bookingCode,
    razorpayOrderId: order.id,
    amount: order.amount,
    currency: order.currency,
    pricing: txResult.pricing
  };
});

/**
 * 2. Verify Razorpay Payment Signature & Confirm Booking
 */
exports.verifyRazorpayPayment = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const {
    bookingId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    preferredMethod = 'online'
  } = request.data || {};

  if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new HttpsError('invalid-argument', 'Missing payment verification parameters.');
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new HttpsError('failed-precondition', 'Razorpay secret not configured on server.');
  }

  // Cryptographically verify Razorpay signature
  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const isValidSignature =
    generatedSignature.length === razorpay_signature.length &&
    crypto.timingSafeEqual(
      Buffer.from(generatedSignature, 'utf8'),
      Buffer.from(razorpay_signature, 'utf8')
    );

  if (!isValidSignature) {
    throw new HttpsError('permission-denied', 'Payment signature verification failed.');
  }

  // Fetch non-sensitive payment metadata from Razorpay
  const razorpay = getRazorpayInstance();
  let paymentMethod = preferredMethod;
  let rzpStatus = 'captured';
  try {
    const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);
    paymentMethod = rzpPayment.method || preferredMethod;
    rzpStatus = rzpPayment.status || 'captured';
  } catch (err) {
    console.warn('Could not fetch payment details from Razorpay:', err.message);
  }

  const bookingRef = db.collection('bookings').doc(bookingId);
  let bookingData;

  await db.runTransaction(async (tx) => {
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists) {
      throw new HttpsError('not-found', 'Booking not found.');
    }
    bookingData = bookingSnap.data();

    if (bookingData.userId !== request.auth.uid) {
      throw new HttpsError('permission-denied', 'You do not own this booking.');
    }
    if (bookingData.razorpayOrderId !== razorpay_order_id) {
      throw new HttpsError('invalid-argument', 'Order ID mismatch.');
    }
    if (bookingData.paymentStatus === 'paid') {
      return; // idempotent
    }

    const paymentRef = db.collection('payments').doc(razorpay_payment_id);
    // NEVER store card numbers, CVV, or expiry in Firestore
    tx.set(paymentRef, {
      bookingId,
      bookingCode: bookingData.bookingCode,
      userId: bookingData.userId,
      resortId: bookingData.resortId,
      resortName: bookingData.resortName,
      amount: bookingData.finalAmount,
      currency: 'INR',
      method: paymentMethod,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status: rzpStatus,
      verified: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    tx.update(bookingRef, {
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentId: razorpay_payment_id,
      paymentMethod,
      confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    if (bookingData.couponId) {
      const couponRef = db.collection('coupons').doc(bookingData.couponId);
      tx.update(couponRef, {
        usedCount: admin.firestore.FieldValue.increment(1)
      });
    }

    const notifRef = db.collection('notifications').doc();
    tx.set(notifRef, {
      userId: bookingData.userId,
      title: 'Booking Confirmed!',
      message: `Your stay at ${bookingData.resortName} (${bookingData.checkInDate} to ${bookingData.checkOutDate}) is confirmed. Ref: ${bookingData.bookingCode}`,
      type: 'booking_confirmed',
      bookingId,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });

  // Dispatch Email & SMS confirmations asynchronously
  const guestEmail = bookingData?.guestDetails?.email;
  const guestPhone = bookingData?.guestDetails?.phone;
  if (guestEmail) {
    await sendEmailNotification({
      to: guestEmail,
      subject: `Booking Confirmed: ${bookingData.resortName} (${bookingData.bookingCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #1B2420; max-width: 600px; margin: auto;">
          <h2 style="color: #0F3D2E;">NAMMA ORU RESORT</h2>
          <p>Dear ${bookingData.guestDetails?.fullName || 'Guest'},</p>
          <p>Your luxury stay has been <strong>confirmed</strong>!</p>
          <div style="background: #FAF9F5; border: 1px solid #D4AF37; padding: 16px; border-radius: 8px;">
            <p><strong>Booking Ref:</strong> ${bookingData.bookingCode}</p>
            <p><strong>Resort:</strong> ${bookingData.resortName} (${bookingData.resortLocation})</p>
            <p><strong>Room:</strong> ${bookingData.roomName} × ${bookingData.roomsCount}</p>
            <p><strong>Check-in:</strong> ${bookingData.checkInDate}</p>
            <p><strong>Check-out:</strong> ${bookingData.checkOutDate}</p>
            <p><strong>Total Paid:</strong> ₹${bookingData.finalAmount}</p>
          </div>
          <p style="margin-top: 16px;">Warm regards,<br/>NAMMA ORU RESORT Concierge</p>
        </div>
      `
    });
  }

  if (guestPhone) {
    await sendSmsNotification({
      to: guestPhone,
      body: `NAMMA ORU RESORT: Booking ${bookingData.bookingCode} confirmed at ${bookingData.resortName} (${bookingData.checkInDate} - ${bookingData.checkOutDate}). Total ₹${bookingData.finalAmount}.`
    });
  }

  return {
    verified: true,
    bookingId,
    paymentId: razorpay_payment_id,
    status: 'confirmed'
  };
});

/**
 * 3. Record Failed Payment Attempt
 */
exports.markPaymentFailed = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  const { bookingId, reason = 'Payment failed or cancelled by user' } = request.data || {};
  if (!bookingId) throw new HttpsError('invalid-argument', 'bookingId required');

  const bookingRef = db.collection('bookings').doc(bookingId);
  const snap = await bookingRef.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Booking not found');
  const booking = snap.data();
  if (booking.userId !== request.auth.uid) {
    throw new HttpsError('permission-denied', 'Unauthorized');
  }
  if (booking.paymentStatus === 'paid') {
    return { status: 'already_paid' };
  }

  await bookingRef.update({
    status: 'payment_failed',
    paymentStatus: 'failed',
    failureReason: reason,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('payments').add({
    bookingId,
    bookingCode: booking.bookingCode,
    userId: booking.userId,
    resortId: booking.resortId,
    resortName: booking.resortName,
    amount: booking.finalAmount,
    currency: 'INR',
    method: 'online',
    status: 'failed',
    failureReason: reason,
    verified: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { recorded: true };
});

/**
 * 4. Cancel Booking (User Owner or Admin)
 */
exports.cancelBooking = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  const { bookingId, reason = 'Cancelled by guest' } = request.data || {};
  if (!bookingId) throw new HttpsError('invalid-argument', 'bookingId required');

  const bookingRef = db.collection('bookings').doc(bookingId);
  const snap = await bookingRef.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Booking not found.');

  const booking = snap.data();
  let isAdminUser = false;
  try {
    await assertAdmin(request.auth);
    isAdminUser = true;
  } catch {
    isAdminUser = false;
  }

  if (booking.userId !== request.auth.uid && !isAdminUser) {
    throw new HttpsError('permission-denied', 'Unauthorized to cancel this booking.');
  }

  if (booking.status === 'cancelled') {
    return { status: 'cancelled' };
  }

  await bookingRef.update({
    status: 'cancelled',
    cancellationReason: reason,
    cancelledAt: admin.firestore.FieldValue.serverTimestamp(),
    refundStatus: booking.paymentStatus === 'paid' ? 'initiated' : 'not_applicable',
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('notifications').add({
    userId: booking.userId,
    title: 'Booking Cancelled',
    message: `Booking ${booking.bookingCode} at ${booking.resortName} has been cancelled.`,
    type: 'booking_cancelled',
    bookingId,
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  if (booking.guestDetails?.email) {
    await sendEmailNotification({
      to: booking.guestDetails.email,
      subject: `Booking Cancelled: ${booking.bookingCode}`,
      html: `<p>Your booking <strong>${booking.bookingCode}</strong> at ${booking.resortName} has been cancelled. ${
        booking.paymentStatus === 'paid'
          ? 'Your refund has been initiated and will reflect within 5-7 business days.'
          : ''
      }</p>`
    });
  }

  return { status: 'cancelled' };
});

/**
 * 5. Submit Verified Review (Only users with eligible confirmed/completed bookings)
 */
exports.submitVerifiedReview = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to submit a review.');
  }
  const { resortId, rating, title, comment, photos = [] } = request.data || {};
  const numericRating = Number(rating);

  if (!resortId || !comment || Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new HttpsError('invalid-argument', 'Valid resortId, rating (1-5), and comment are required.');
  }

  // Check if user has a confirmed or completed booking for this resort
  const eligibleBookings = await db
    .collection('bookings')
    .where('userId', '==', request.auth.uid)
    .where('resortId', '==', resortId)
    .where('status', 'in', ['confirmed', 'completed'])
    .limit(1)
    .get();

  if (eligibleBookings.empty) {
    throw new HttpsError(
      'failed-precondition',
      'Only guests with a confirmed or completed booking at this resort can submit a review.'
    );
  }

  const userSnap = await db.collection('users').doc(request.auth.uid).get();
  const userData = userSnap.exists ? userSnap.data() : {};

  const reviewRef = await db.collection('reviews').add({
    resortId,
    userId: request.auth.uid,
    userName: userData.fullName || request.auth.token?.name || 'Verified Guest',
    userPhoto: userData.photoURL || request.auth.token?.picture || '',
    bookingId: eligibleBookings.docs[0].id,
    rating: numericRating,
    title: title || 'Memorable Stay',
    comment: comment.trim(),
    photos: Array.isArray(photos) ? photos.slice(0, 5) : [],
    verifiedStay: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  // Recompute resort rating
  const allReviewsSnap = await db.collection('reviews').where('resortId', '==', resortId).get();
  let total = 0;
  allReviewsSnap.forEach((docSnap) => {
    total += Number(docSnap.data().rating || 0);
  });
  const count = allReviewsSnap.size;
  const avg = count > 0 ? Number((total / count).toFixed(1)) : 0;

  await db.collection('resorts').doc(resortId).update({
    rating: avg,
    reviewCount: count,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { reviewId: reviewRef.id, rating: avg, reviewCount: count };
});

/**
 * 6. Bootstrap or Grant Admin Access
 */
exports.grantAdminAccess = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const { targetUid, setupSecret } = request.data || {};
  const uidToPromote = targetUid || request.auth.uid;

  const adminsSnap = await db.collection('admins').limit(1).get();
  if (adminsSnap.empty) {
    // First-time bootstrap requires matching ADMIN_SETUP_SECRET
    if (!process.env.ADMIN_SETUP_SECRET || setupSecret !== process.env.ADMIN_SETUP_SECRET) {
      throw new HttpsError('permission-denied', 'Invalid admin bootstrap secret.');
    }
  } else {
    await assertAdmin(request.auth);
  }

  await admin.auth().setCustomUserClaims(uidToPromote, { admin: true });
  const userRecord = await admin.auth().getUser(uidToPromote);

  await db.collection('admins').doc(uidToPromote).set(
    {
      uid: uidToPromote,
      email: userRecord.email || '',
      name: userRecord.displayName || 'Administrator',
      role: 'super_admin',
      active: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  await db.collection('users').doc(uidToPromote).set(
    {
      role: 'admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return { success: true, uid: uidToPromote };
});
