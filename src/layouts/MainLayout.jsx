import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatSupportWidget from '../components/ChatSupportWidget';
import { isFirebaseConfigured } from '../services/firebase';
import { FiAlertCircle } from 'react-icons/fi';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F5]">
      {!isFirebaseConfigured && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            Firebase environment variables are not configured yet. Copy <code>.env.example</code> to{' '}
            <code>.env.local</code> with your Firebase &amp; Razorpay credentials to enable live auth,
            bookings, and payments.
          </span>
        </div>
      )}
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatSupportWidget />
    </div>
  );
}
