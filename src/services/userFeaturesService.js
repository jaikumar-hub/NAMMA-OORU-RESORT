import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

// Wishlist
export async function fetchUserWishlist(userId) {
  if (!isFirebaseConfigured || !userId) return [];
  const q = query(collection(db, 'wishlists'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addToWishlist(userId, resort) {
  const docId = `${userId}_${resort.id}`;
  await setDoc(doc(db, 'wishlists', docId), {
    userId,
    resortId: resort.id,
    resortName: resort.name,
    resortLocation: resort.location,
    priceStarting: resort.priceStarting,
    rating: resort.rating,
    image: resort.images?.[0] || '',
    resortType: resort.resortType || '',
    createdAt: serverTimestamp()
  });
}

export async function removeFromWishlist(userId, resortId) {
  const docId = `${userId}_${resortId}`;
  await deleteDoc(doc(db, 'wishlists', docId));
}

// Notifications
export async function fetchUserNotifications(userId) {
  if (!isFirebaseConfigured || !userId) return [];
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function markNotificationRead(notificationId) {
  await updateDoc(doc(db, 'notifications', notificationId), {
    read: true,
    readAt: serverTimestamp()
  });
}

// Contact & Newsletter
export async function submitContactInquiry(payload) {
  return addDoc(collection(db, 'contacts'), {
    ...payload,
    status: 'open',
    createdAt: serverTimestamp()
  });
}

export async function subscribeNewsletter(email) {
  const clean = email.trim().toLowerCase();
  await setDoc(doc(db, 'newsletter', clean), {
    email: clean,
    subscribedAt: serverTimestamp(),
    active: true
  });
}

// Support Chat Persistence
export async function fetchUserSupportChats(userId) {
  if (!isFirebaseConfigured || !userId) return [];
  const q = query(
    collection(db, 'supportChats'),
    where('userId', '==', userId),
    orderBy('createdAt', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function sendSupportChatMessage(userId, userName, message) {
  return addDoc(collection(db, 'supportChats'), {
    userId,
    userName,
    sender: 'user',
    message,
    createdAt: serverTimestamp()
  });
}
