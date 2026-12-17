# NAMMA ORU RESORT — Luxury Resort Booking Application

A production-ready, responsive Resort Booking Web Application built with **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **Firebase (Auth, Firestore, Storage, Cloud Functions)**, and **Razorpay Test Mode** payment verification.

---

## 1. Key Features

- **Guest Authentication**: Email/Password registration & login, Google Sign-In, Forgot Password & Reset Password, Profile editing & Firebase Storage avatar uploads.
- **Resort Discovery & Search**: Search by location, check-in/out dates, guests & rooms; filter by price range, resort type, and minimum rating; sort by popularity, price, or rating; Recently Viewed tracking & Wishlist saving.
- **Resort Details**: Multi-image gallery, suite/villa breakdown, swimming pool, dining, Wi-Fi & parking info, Google Maps embed, nearby attractions, and verified guest reviews (restricted to guests with confirmed/completed bookings).
- **Double-Booking Prevention & Payments**:
  - Atomic Firestore Transaction inside `createBookingOrder` Cloud Function verifies room inventory across overlapping dates.
  - Razorpay Checkout (UPI, Credit/Debit Card, Net Banking) verified cryptographically via HMAC-SHA256 in `verifyRazorpayPayment` Cloud Function.
  - **Zero card details are stored in Firestore.**
  - Automated PDF Tax Invoice generation (`jspdf`), Email (Nodemailer SMTP), and SMS (Twilio REST API) notifications.
- **Admin Command Portal**: Role-based access control, executive KPIs & Recharts analytics, 1-click catalog seeding, Resort/Room/Offer/Coupon CRUD, Booking & Payment ledgers, User blocking, and Review moderation.

---

## 2. Project Structure

```
├── .env.example
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── functions/
│   ├── .env.example
│   ├── index.js
│   └── package.json
└── src/
    ├── assets/
    ├── components/
    ├── context/
    ├── hooks/
    ├── layouts/
    ├── pages/
    │   ├── Admin/
    │   ├── Auth/
    │   ├── Booking/
    │   ├── Home/
    │   ├── Payment/
    │   ├── Resorts/
    │   └── User/
    ├── routes/
    ├── services/
    ├── utils/
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

---

## 3. Firebase Setup Instructions

1. **Create a Firebase Project** in [Firebase Console](https://console.firebase.google.com/).
2. **Authentication**:
   - Enable **Email/Password** and **Google** sign-in providers.
3. **Firestore Database**:
   - Create a Firestore database (e.g. `asia-south1`).
   - Deploy `firestore.rules` and `firestore.indexes.json`.
4. **Firebase Storage**:
   - Enable Storage and deploy `storage.rules`.
5. **Cloud Functions & Razorpay**:
   - Upgrade project to the **Blaze (Pay-as-you-go)** plan to deploy Cloud Functions and call external Razorpay / SMTP / Twilio APIs.
   - Create a [Razorpay](https://razorpay.com/) account in **Test Mode** and obtain your `Key ID` (`rzp_test_...`) and `Key Secret`.

---

## 4. Environment Configuration

### Frontend (`.env.local`)
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

### Cloud Functions (`functions/.env`)
Copy `functions/.env.example` to `functions/.env` and fill in:
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
- `ADMIN_SETUP_SECRET` (used once to promote your first admin user)
- Optional SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) and Twilio (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`) credentials for Email & SMS confirmations.

---

## 5. Installation & Running Locally

### Install Frontend Dependencies
```bash
npm install
```

### Install Cloud Functions Dependencies
```bash
cd functions
npm install
cd ..
```

### Run Development Server
```bash
npm run dev
```

### Optional: Run with Local Firebase Emulators
Set `VITE_USE_FIREBASE_EMULATORS=true` in `.env.local`, then run:
```bash
firebase emulators:start
```

---

## 6. First-Time Admin Bootstrap & Seeding Data

1. Register a normal account at `/register` with your admin email.
2. Navigate to `/admin/login`.
3. Click **"First-time admin bootstrap?"**, enter your password and the `ADMIN_SETUP_SECRET` configured in `functions/.env`, and sign in.
4. On the Admin Dashboard (`/admin`), click **"Seed Sample Resorts & Offers"** to populate Firestore with 6 luxury South Indian resorts, room categories, seasonal offers, and promo coupons (`NAMMA20`, `LAGOON15`, `GOLD2500`).

---

## 7. Production Build & Deployment

```bash
# Build optimized production bundle
npm run build

# Deploy Security Rules, Cloud Functions, and Hosting to Firebase
firebase login
firebase use <your-project-id>
firebase deploy
```
