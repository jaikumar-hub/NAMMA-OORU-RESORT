import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import { UserProtectedRoute, AdminProtectedRoute } from './routes/ProtectedRoutes';

// Public & Auth Pages
import HomePage from './pages/Home/HomePage';
import AboutPage from './pages/Home/AboutPage';
import ContactPage from './pages/Home/ContactPage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';

// Resort Pages
import ResortListingPage from './pages/Resorts/ResortListingPage';
import SearchResultsPage from './pages/Resorts/SearchResultsPage';
import ResortDetailsPage from './pages/Resorts/ResortDetailsPage';

// Booking & Payment Pages
import RoomSelectionPage from './pages/Booking/RoomSelectionPage';
import BookingConfirmationPage from './pages/Booking/BookingConfirmationPage';
import PaymentPage from './pages/Payment/PaymentPage';
import PaymentSuccessPage from './pages/Payment/PaymentSuccessPage';
import PaymentFailurePage from './pages/Payment/PaymentFailurePage';

// User Pages
import UserDashboardPage from './pages/User/UserDashboardPage';
import UserProfilePage from './pages/User/UserProfilePage';
import MyBookingsPage from './pages/User/MyBookingsPage';
import WishlistPage from './pages/User/WishlistPage';
import ReviewsPage from './pages/User/ReviewsPage';

// Admin Pages
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';
import ManageResortsPage from './pages/Admin/ManageResortsPage';
import ManageRoomsPage from './pages/Admin/ManageRoomsPage';
import ManageUsersPage from './pages/Admin/ManageUsersPage';
import ManageBookingsPage from './pages/Admin/ManageBookingsPage';
import ManagePaymentsPage from './pages/Admin/ManagePaymentsPage';
import ManageReviewsPage from './pages/Admin/ManageReviewsPage';

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Layout */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/resorts" element={<ResortListingPage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/resorts/:id" element={<ResortDetailsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />

              {/* Authenticated User Routes */}
              <Route element={<UserProtectedRoute />}>
                <Route path="/book/:resortId" element={<RoomSelectionPage />} />
                <Route path="/booking/confirm" element={<BookingConfirmationPage />} />
                <Route path="/payment/:bookingId" element={<PaymentPage />} />
                <Route path="/payment/success/:bookingId" element={<PaymentSuccessPage />} />
                <Route path="/payment/failure/:bookingId" element={<PaymentFailurePage />} />
                <Route path="/dashboard" element={<UserDashboardPage />} />
                <Route path="/profile" element={<UserProfilePage />} />
                <Route path="/my-bookings" element={<MyBookingsPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
              </Route>
            </Route>

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route element={<AdminProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="resorts" element={<ManageResortsPage />} />
                <Route path="rooms" element={<ManageRoomsPage />} />
                <Route path="users" element={<ManageUsersPage />} />
                <Route path="bookings" element={<ManageBookingsPage />} />
                <Route path="payments" element={<ManagePaymentsPage />} />
                <Route path="reviews" element={<ManageReviewsPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <ToastContainer
            position="bottom-left"
            autoClose={3500}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
          />
        </BrowserRouter>
      </BookingProvider>
    </AuthProvider>
  );
}
