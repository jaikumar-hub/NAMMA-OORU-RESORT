import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import { SAMPLE_RESORTS, SAMPLE_OFFERS, SAMPLE_COUPONS } from '../utils/seedData';

export async function fetchResorts(filters = {}) {
  let resorts = [];
  if (isFirebaseConfigured) {
    try {
      const snap = await getDocs(collection(db, 'resorts'));
      resorts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.warn('Firestore resorts read skipped:', err.code || err.message);
    }
  }

  // Fallback showcase catalog only if Firestore hasn't been seeded yet
  if (resorts.length === 0) {
    resorts = SAMPLE_RESORTS.map(({ rooms, ...rest }) => ({ ...rest, isSamplePreview: true }));
  }

  let result = [...resorts];

  if (filters.location) {
    const term = filters.location.toLowerCase().trim();
    result = result.filter(
      (r) =>
        r.location?.toLowerCase().includes(term) ||
        r.state?.toLowerCase().includes(term) ||
        r.name?.toLowerCase().includes(term)
    );
  }

  if (filters.resortType && filters.resortType !== 'All') {
    result = result.filter((r) => r.resortType === filters.resortType);
  }

  if (filters.minPrice) {
    result = result.filter((r) => Number(r.priceStarting || 0) >= Number(filters.minPrice));
  }

  if (filters.maxPrice) {
    result = result.filter((r) => Number(r.priceStarting || 0) <= Number(filters.maxPrice));
  }

  if (filters.minRating) {
    result = result.filter((r) => Number(r.rating || 0) >= Number(filters.minRating));
  }

  if (filters.sortBy === 'price_asc') {
    result.sort((a, b) => Number(a.priceStarting || 0) - Number(b.priceStarting || 0));
  } else if (filters.sortBy === 'price_desc') {
    result.sort((a, b) => Number(b.priceStarting || 0) - Number(a.priceStarting || 0));
  } else if (filters.sortBy === 'rating') {
    result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  } else if (filters.sortBy === 'popularity') {
    result.sort((a, b) => Number(b.popularityScore || 0) - Number(a.popularityScore || 0));
  }

  return result;
}

export async function fetchResortById(resortId) {
  if (isFirebaseConfigured) {
    try {
      const snap = await getDoc(doc(db, 'resorts', resortId));
      if (snap.exists()) return { id: snap.id, ...snap.data() };
    } catch (err) {
      console.warn('Firestore resort read skipped:', err.code || err.message);
    }
  }
  const sample = SAMPLE_RESORTS.find((r) => r.id === resortId);
  if (sample) {
    const { rooms, ...rest } = sample;
    return { ...rest, isSamplePreview: true };
  }
  return null;
}

export async function fetchRoomsByResort(resortId) {
  if (isFirebaseConfigured) {
    try {
      const q = query(collection(db, 'rooms'), where('resortId', '==', resortId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch (err) {
      console.warn('Firestore rooms read skipped:', err.code || err.message);
    }
  }
  const sample = SAMPLE_RESORTS.find((r) => r.id === resortId);
  return sample ? sample.rooms.map((rm) => ({ ...rm, resortId })) : [];
}

export async function fetchAllRoomsAdmin() {
  const snap = await getDocs(collection(db, 'rooms'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveResortAdmin(resortData, resortId = null) {
  const payload = {
    ...resortData,
    priceStarting: Number(resortData.priceStarting) || 0,
    rating: Number(resortData.rating) || 4.8,
    popularityScore: Number(resortData.popularityScore) || 85,
    updatedAt: serverTimestamp()
  };

  if (resortId) {
    await setDoc(doc(db, 'resorts', resortId), payload, { merge: true });
    return resortId;
  }
  const refDoc = await addDoc(collection(db, 'resorts'), {
    ...payload,
    reviewCount: 0,
    createdAt: serverTimestamp()
  });
  return refDoc.id;
}

export async function deleteResortAdmin(resortId) {
  await deleteDoc(doc(db, 'resorts', resortId));
  const roomsSnap = await getDocs(query(collection(db, 'rooms'), where('resortId', '==', resortId)));
  await Promise.all(roomsSnap.docs.map((d) => deleteDoc(d.ref)));
}

export async function uploadResortImage(resortKey, file) {
  const storageRef = ref(storage, `resorts/${resortKey}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function saveRoomAdmin(roomData, roomId = null) {
  const payload = {
    ...roomData,
    pricePerNight: Number(roomData.pricePerNight) || 0,
    maxGuests: Number(roomData.maxGuests) || 2,
    totalRooms: Number(roomData.totalRooms) || 1,
    sizeSqFt: Number(roomData.sizeSqFt) || 450,
    updatedAt: serverTimestamp()
  };
  if (roomId) {
    await setDoc(doc(db, 'rooms', roomId), payload, { merge: true });
    return roomId;
  }
  const created = await addDoc(collection(db, 'rooms'), {
    ...payload,
    createdAt: serverTimestamp()
  });
  return created.id;
}

export async function deleteRoomAdmin(roomId) {
  await deleteDoc(doc(db, 'rooms', roomId));
}

export async function fetchOffers() {
  if (isFirebaseConfigured) {
    try {
      const snap = await getDocs(collection(db, 'offers'));
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch (err) {
      console.warn('Firestore offers read skipped:', err.code || err.message);
    }
  }
  return SAMPLE_OFFERS;
}

export async function saveOfferAdmin(offerData, offerId = null) {
  if (offerId) {
    await setDoc(doc(db, 'offers', offerId), offerData, { merge: true });
    return offerId;
  }
  const created = await addDoc(collection(db, 'offers'), offerData);
  return created.id;
}

export async function deleteOfferAdmin(offerId) {
  await deleteDoc(doc(db, 'offers', offerId));
}

export async function fetchCouponsAdmin() {
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveCouponAdmin(couponData) {
  const code = couponData.code.trim().toUpperCase();
  await setDoc(
    doc(db, 'coupons', code),
    {
      ...couponData,
      code,
      discountValue: Number(couponData.discountValue) || 0,
      maxDiscount: Number(couponData.maxDiscount) || 0,
      minBookingAmount: Number(couponData.minBookingAmount) || 0,
      usageLimit: Number(couponData.usageLimit) || 100
    },
    { merge: true }
  );
  return code;
}

export async function deleteCouponAdmin(couponId) {
  await deleteDoc(doc(db, 'coupons', couponId));
}

export async function validateCoupon(code, subtotal) {
  const normalized = (code || '').trim().toUpperCase();
  if (!normalized) throw new Error('Please enter a coupon code.');

  let coupon = null;
  if (isFirebaseConfigured) {
    try {
      const q = query(collection(db, 'coupons'), where('code', '==', normalized));
      const snap = await getDocs(q);
      if (!snap.empty) {
        coupon = { id: snap.docs[0].id, ...snap.docs[0].data() };
      }
    } catch (err) {
      console.warn('Firestore coupon lookup skipped:', err.code || err.message);
    }
  }

  if (!coupon) {
    coupon = SAMPLE_COUPONS.find((c) => c.code === normalized) || null;
  }

  if (!coupon) throw new Error('Coupon code not found.');
  if (!coupon.active) throw new Error('This coupon is currently inactive.');
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    throw new Error('This coupon has expired.');
  }
  if (coupon.minBookingAmount && subtotal < Number(coupon.minBookingAmount)) {
    throw new Error(`Minimum subtotal of ₹${coupon.minBookingAmount} required for ${normalized}.`);
  }
  if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
    throw new Error('This coupon has reached its maximum redemption limit.');
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * Number(coupon.discountValue)) / 100);
    if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) {
      discount = Number(coupon.maxDiscount);
    }
  } else {
    discount = Math.min(subtotal, Number(coupon.discountValue));
  }

  return { coupon, discount };
}
