import { createSlice } from '@reduxjs/toolkit';

const SAVED_KEY = 'aurelia_saved_v1';

function loadSavedIds() {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return ['villa-sole-amalfi', 'kuda-lagoon-maldives'];
}

function persistSavedIds(ids) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    currency: 'USD',
    savedHotelIds: loadSavedIds(),
    toasts: [],
    guestUser: {
      signedIn: true,
      name: 'Maya Lin',
      email: 'maya.lin@example.com',
      tier: 'Aurelia Gold Member',
    },
  },
  reducers: {
    setCurrency(state, action) {
      state.currency = action.payload;
    },
    toggleSavedHotel(state, action) {
      const id = action.payload;
      const exists = state.savedHotelIds.includes(id);
      state.savedHotelIds = exists
        ? state.savedHotelIds.filter((item) => item !== id)
        : [...state.savedHotelIds, id];
      persistSavedIds(state.savedHotelIds);
    },
    pushToast(state, action) {
      const { id, message, type = 'info' } = action.payload;
      state.toasts.push({
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        type,
      });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    toggleSignIn(state, action) {
      if (state.guestUser.signedIn) {
        state.guestUser.signedIn = false;
      } else {
        state.guestUser = {
          signedIn: true,
          name: action.payload?.name || 'Maya Lin',
          email: action.payload?.email || 'maya.lin@example.com',
          tier: 'Aurelia Gold Member',
        };
      }
    },
  },
});

export const {
  setCurrency,
  toggleSavedHotel,
  pushToast,
  dismissToast,
  toggleSignIn,
} = uiSlice.actions;

export const selectCurrency = (state) => state.ui.currency;
export const selectSavedHotelIds = (state) => state.ui.savedHotelIds;
export const selectToasts = (state) => state.ui.toasts;
export const selectGuestUser = (state) => state.ui.guestUser;

export default uiSlice.reducer;
