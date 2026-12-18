import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase';

let razorpayScriptPromise = null;

export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

export async function verifyPaymentServer(payload) {
  const callable = httpsCallable(functions, 'verifyRazorpayPayment');
  const response = await callable(payload);
  return response.data;
}

export async function reportPaymentFailureServer(bookingId, reason) {
  const callable = httpsCallable(functions, 'markPaymentFailed');
  const response = await callable({ bookingId, reason });
  return response.data;
}

export async function openRazorpayCheckout({
  booking,
  razorpayOrderId,
  amountPaise,
  preferredMethod,
  onSuccess,
  onFailure
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    throw new Error('Failed to load Razorpay Checkout SDK. Please check your network connection.');
  }

  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!keyId || keyId.includes('your_key_id')) {
    throw new Error('Razorpay Public Key ID (VITE_RAZORPAY_KEY_ID) is not configured.');
  }

  const options = {
    key: keyId,
    amount: amountPaise,
    currency: 'INR',
    name: 'NAMMA ORU RESORT',
    description: `${booking.resortName} — ${booking.roomName}`,
    order_id: razorpayOrderId,
    prefill: {
      name: booking.guestDetails?.fullName || '',
      email: booking.guestDetails?.email || '',
      contact: booking.guestDetails?.phone || '',
      method: preferredMethod === 'upi' ? 'upi' : undefined
    },
    notes: {
      bookingId: booking.id || booking.bookingId,
      bookingCode: booking.bookingCode
    },
    theme: {
      color: '#0F3D2E'
    },
    modal: {
      ondismiss: () => {
        onFailure?.('Payment window closed before completion.');
      }
    },
    handler: async (response) => {
      try {
        const verification = await verifyPaymentServer({
          bookingId: booking.id || booking.bookingId,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          preferredMethod
        });
        onSuccess?.(verification);
      } catch (err) {
        onFailure?.(err.message || 'Server payment verification failed.');
      }
    }
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (resp) => {
    const reason = resp?.error?.description || 'Transaction declined by payment gateway.';
    onFailure?.(reason);
  });
  rzp.open();
}

export async function fetchUserPayments(userId) {
  const q = query(
    collection(db, 'payments'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchAllPaymentsAdmin() {
  const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
