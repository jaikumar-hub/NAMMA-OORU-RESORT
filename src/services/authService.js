import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  confirmPasswordReset,
  updateProfile,
  updatePassword
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import {
  auth,
  db,
  storage,
  functions,
  googleProvider,
  isFirebaseConfigured
} from './firebase';

const AUTH_ERROR_MESSAGES = {
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
  'auth/email-already-in-use': 'An account with this email already exists. Please sign in instead.',
  'auth/weak-password': 'Password is too weak. Please use at least 6 characters.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled. Please contact concierge support.',
  'auth/too-many-requests': 'Too many failed attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'Network error connecting to Firebase. Please check your internet connection.',
  'auth/popup-closed-by-user': 'Google sign-in popup was closed before completing.',
  'auth/popup-blocked': 'Browser blocked the sign-in popup. Redirecting to Google sign-in...',
  'auth/cancelled-popup-request': 'Sign-in request was cancelled. Please try again.',
  'auth/unauthorized-domain':
    'This domain is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.',
  'auth/operation-not-allowed':
    'This sign-in method is not enabled in Firebase Console → Authentication → Sign-in method.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'Invalid Firebase API key. Please verify VITE_FIREBASE_API_KEY in .env.',
  'auth/requires-recent-login': 'Please sign out and sign back in before changing your password.'
};

export function formatAuthError(err) {
  const code = err?.code || '';
  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }
  return err?.message || 'Authentication failed. Please try again.';
}

function assertFirebaseReady() {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Please check VITE_FIREBASE_* variables in your .env file.'
    );
  }
}

async function syncUserDocumentSafely(user, extraFields = {}, isNewUser = false) {
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists() && snap.data().isBlocked) {
      await signOut(auth);
      throw new Error('Your account has been suspended. Please contact concierge support.');
    }

    if (!snap.exists() || isNewUser) {
      await setDoc(
        userRef,
        {
          uid: user.uid,
          fullName: extraFields.fullName || user.displayName || 'Valued Guest',
          email: user.email || extraFields.email || '',
          phone: extraFields.phone || user.phoneNumber || '',
          photoURL: user.photoURL || '',
          address: '',
          city: '',
          preferences: '',
          role: 'user',
          isBlocked: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        },
        { merge: true }
      );
    } else {
      await setDoc(
        userRef,
        {
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    }
  } catch (err) {
    if (err.message?.includes('suspended')) {
      throw err;
    }
    // Keep Firebase Authentication functional even if Firestore API/rules are not yet enabled
    console.warn('Firestore user profile sync skipped:', err.code || err.message);
  }
}

export async function registerUser({ fullName, email, password, phone = '' }) {
  assertFirebaseReady();
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: fullName });
    await syncUserDocumentSafely(credential.user, { fullName, email, phone }, true);
    return credential.user;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function loginUser(email, password) {
  assertFirebaseReady();
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await syncUserDocumentSafely(credential.user);
    return credential.user;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function loginWithGoogle() {
  assertFirebaseReady();
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    await syncUserDocumentSafely(credential.user);
    return credential.user;
  } catch (err) {
    if (err?.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw new Error(formatAuthError(err));
  }
}

export async function completeGoogleRedirectLogin() {
  if (!isFirebaseConfigured) return null;
  try {
    const result = await getRedirectResult(auth);
    if (result?.user) {
      await syncUserDocumentSafely(result.user);
      return result.user;
    }
    return null;
  } catch (err) {
    console.warn('Google redirect check:', err.code || err.message);
    return null;
  }
}

export async function logoutUser() {
  return signOut(auth);
}

export async function requestPasswordReset(email) {
  assertFirebaseReady();
  try {
    return await sendPasswordResetEmail(auth, email);
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function resetPasswordWithCode(oobCode, newPassword) {
  assertFirebaseReady();
  try {
    return await confirmPasswordReset(auth, oobCode, newPassword);
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function changeCurrentPassword(newPassword) {
  assertFirebaseReady();
  if (!auth.currentUser) throw new Error('No authenticated user.');
  try {
    return await updatePassword(auth.currentUser, newPassword);
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function fetchUserProfile(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    console.warn('Unable to read Firestore user profile:', err.code || err.message);
    return null;
  }
}

export async function updateUserProfile(uid, updates) {
  if (auth.currentUser && updates.fullName) {
    await updateProfile(auth.currentUser, {
      displayName: updates.fullName,
      ...(updates.photoURL ? { photoURL: updates.photoURL } : {})
    });
  }
  await setDoc(
    doc(db, 'users', uid),
    {
      ...updates,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  return fetchUserProfile(uid);
}

export async function uploadProfileAvatar(uid, file) {
  const fileRef = ref(storage, `users/${uid}/avatar_${Date.now()}_${file.name}`);
  await uploadBytes(fileRef, file);
  const url = await getDownloadURL(fileRef);
  await updateUserProfile(uid, { photoURL: url });
  return url;
}

export async function verifyAdminStatus(user) {
  if (!user) return false;
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.admin === true) return true;
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists() && adminSnap.data().active === true;
  } catch {
    return false;
  }
}

export async function bootstrapAdminAccount(setupSecret) {
  const callable = httpsCallable(functions, 'grantAdminAccess');
  const result = await callable({ setupSecret });
  if (auth.currentUser) {
    await auth.currentUser.getIdToken(true);
  }
  return result.data;
}

export async function fetchAllUsersAdmin() {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function toggleUserBlockAdmin(uid, isBlocked) {
  await updateDoc(doc(db, 'users', uid), {
    isBlocked,
    updatedAt: serverTimestamp()
  });
}
