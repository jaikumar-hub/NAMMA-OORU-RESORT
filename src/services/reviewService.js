import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, storage, functions, isFirebaseConfigured } from './firebase';

export async function fetchReviewsByResort(resortId) {
  if (!isFirebaseConfigured) return [];
  try {
    const q = query(
      collection(db, 'reviews'),
      where('resortId', '==', resortId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore reviews read skipped:', err.code || err.message);
    return [];
  }
}

export async function fetchAllReviews() {
  if (!isFirebaseConfigured) return [];
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore reviews read skipped:', err.code || err.message);
    return [];
  }
}

export async function fetchUserReviews(userId) {
  if (!isFirebaseConfigured) return [];
  try {
    const q = query(
      collection(db, 'reviews'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore user reviews read skipped:', err.code || err.message);
    return [];
  }
}

export async function submitReviewServer({ resortId, rating, title, comment, photos = [] }) {
  const callable = httpsCallable(functions, 'submitVerifiedReview');
  const res = await callable({ resortId, rating, title, comment, photos });
  return res.data;
}

export async function uploadReviewPhoto(userId, file) {
  const fileRef = ref(storage, `reviews/${userId}/${Date.now()}_${file.name}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function updateReview(reviewId, updates) {
  await updateDoc(doc(db, 'reviews', reviewId), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteReview(reviewId) {
  await deleteDoc(doc(db, 'reviews', reviewId));
}
