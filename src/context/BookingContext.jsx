import { createContext, useContext, useState } from 'react';
import { getTodayISO, addDaysISO, calculateNights, calculateGstRate } from '../utils/formatters';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState({
    resort: null,
    room: null,
    checkInDate: addDaysISO(2),
    checkOutDate: addDaysISO(4),
    roomsCount: 1,
    guestsCount: 2,
    couponCode: '',
    discountAmount: 0,
    guestDetails: {
      fullName: '',
      email: '',
      phone: '',
      specialRequests: ''
    },
    activeOrder: null
  });

  const updateDraft = (updates) => {
    setDraft((prev) => ({ ...prev, ...updates }));
  };

  const resetDraft = () => {
    setDraft({
      resort: null,
      room: null,
      checkInDate: addDaysISO(2),
      checkOutDate: addDaysISO(4),
      roomsCount: 1,
      guestsCount: 2,
      couponCode: '',
      discountAmount: 0,
      guestDetails: {
        fullName: '',
        email: '',
        phone: '',
        specialRequests: ''
      },
      activeOrder: null
    });
  };

  const nights = calculateNights(draft.checkInDate, draft.checkOutDate);
  const pricePerNight = Number(draft.room?.pricePerNight || 0);
  const baseAmount = pricePerNight * (Number(draft.roomsCount) || 1) * nights;
  const discountAmount = Math.min(baseAmount, Number(draft.discountAmount || 0));
  const discountedSubtotal = Math.max(0, baseAmount - discountAmount);
  const gstRate = calculateGstRate(pricePerNight);
  const taxAmount = Math.round(discountedSubtotal * gstRate);
  const finalAmount = discountedSubtotal + taxAmount;

  return (
    <BookingContext.Provider
      value={{
        draft,
        updateDraft,
        resetDraft,
        minCheckIn: getTodayISO(),
        pricing: {
          nights,
          pricePerNight,
          baseAmount,
          discountAmount,
          gstRate,
          taxAmount,
          finalAmount
        }
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider');
  return ctx;
}
