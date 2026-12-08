import { createSlice } from '@reduxjs/toolkit';
import { getDefaultDates } from '../../utils/formatters';

const STORAGE_KEY = 'aurelia_bookings_v1';

const SEED_BOOKINGS = [
  {
    id: 'AUR-84210',
    hotelId: 'kamo-cedar-ryokan',
    hotelName: 'Hoshinoya Kamo Ryokan',
    hotelCity: 'Kyoto, Japan',
    hotelImage: '/images/hotel-kyoto.jpg',
    roomId: 'kyoto-tatami',
    roomName: 'Maple Courtyard Tatami Suite',
    checkIn: '2026-12-22',
    checkOut: '2026-12-25',
    nights: 3,
    guests: 2,
    roomsCount: 1,
    nightlyRate: 520,
    subtotal: 1560,
    taxes: 187,
    serviceFee: 45,
    discount: 234,
    promoCode: 'WELCOME15',
    totalAmount: 1558,
    guestDetails: {
      fullName: 'Maya Lin',
      email: 'maya.lin@example.com',
      phone: '+1 (415) 555-0194',
      arrivalTime: '15:00 - 16:00',
      specialRequests: 'Quiet garden-facing room if available.',
    },
    paymentMethod: 'Visa ending in 4242',
    status: 'upcoming',
    createdAt: '2026-11-28T10:15:00Z',
  },
  {
    id: 'AUR-71904',
    hotelId: 'dar-zellig-marrakech',
    hotelName: 'Dar Zellig Courtyard Riad',
    hotelCity: 'Marrakech, Morocco',
    hotelImage: '/images/hotel-amalfi.jpg',
    roomId: 'riad-amber',
    roomName: 'Orange Blossom Courtyard Room',
    checkIn: '2026-09-12',
    checkOut: '2026-09-15',
    nights: 3,
    guests: 2,
    roomsCount: 1,
    nightlyRate: 245,
    subtotal: 735,
    taxes: 88,
    serviceFee: 45,
    discount: 0,
    promoCode: '',
    totalAmount: 868,
    guestDetails: {
      fullName: 'Maya Lin',
      email: 'maya.lin@example.com',
      phone: '+1 (415) 555-0194',
      arrivalTime: '14:00 - 15:00',
      specialRequests: 'Airport transfer requested.',
    },
    paymentMethod: 'Mastercard ending in 8819',
    status: 'completed',
    createdAt: '2026-08-20T14:30:00Z',
  },
];

function loadBookings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seed data
  }
  return SEED_BOOKINGS;
}

function saveBookings(bookings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage error
  }
}

const defaultDates = getDefaultDates();

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    searchDates: {
      checkIn: defaultDates.checkIn,
      checkOut: defaultDates.checkOut,
      guests: 2,
      roomsCount: 1,
    },
    draftBooking: {
      hotelId: 'villa-sole-amalfi',
      roomId: 'amalfi-classic',
      promoCode: '',
    },
    bookings: loadBookings(),
  },
  reducers: {
    setSearchDates(state, action) {
      state.searchDates = { ...state.searchDates, ...action.payload };
    },
    selectRoomForBooking(state, action) {
      const { hotelId, roomId } = action.payload;
      state.draftBooking.hotelId = hotelId;
      state.draftBooking.roomId = roomId;
    },
    applyPromoCode(state, action) {
      state.draftBooking.promoCode = action.payload.toUpperCase().trim();
    },
    clearPromoCode(state) {
      state.draftBooking.promoCode = '';
    },
    confirmBooking(state, action) {
      state.bookings.unshift(action.payload);
      saveBookings(state.bookings);
      state.draftBooking.promoCode = '';
    },
    cancelBooking(state, action) {
      const booking = state.bookings.find((b) => b.id === action.payload);
      if (booking && booking.status === 'upcoming') {
        booking.status = 'cancelled';
        booking.cancelledAt = new Date().toISOString();
        saveBookings(state.bookings);
      }
    },
  },
});

export const {
  setSearchDates,
  selectRoomForBooking,
  applyPromoCode,
  clearPromoCode,
  confirmBooking,
  cancelBooking,
} = bookingSlice.actions;

export const selectSearchDates = (state) => state.booking.searchDates;
export const selectDraftBooking = (state) => state.booking.draftBooking;
export const selectAllBookings = (state) => state.booking.bookings;

export default bookingSlice.reducer;
