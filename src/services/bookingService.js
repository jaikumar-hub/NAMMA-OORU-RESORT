import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase';

export async function createBookingOrderServer(bookingInput) {
  const callable = httpsCallable(functions, 'createBookingOrder');
  const response = await callable(bookingInput);
  return response.data;
}

export async function cancelBookingServer(bookingId, reason = 'Cancelled by guest') {
  const callable = httpsCallable(functions, 'cancelBooking');
  const response = await callable({ bookingId, reason });
  return response.data;
}

export async function fetchUserBookings(userId) {
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchBookingById(bookingId) {
  const snap = await getDoc(doc(db, 'bookings', bookingId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function fetchAllBookingsAdmin() {
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateBookingStatusAdmin(bookingId, status) {
  await updateDoc(doc(db, 'bookings', bookingId), {
    status,
    updatedAt: serverTimestamp()
  });
}
