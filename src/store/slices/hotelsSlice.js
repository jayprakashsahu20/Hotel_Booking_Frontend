import { createSelector, createSlice } from '@reduxjs/toolkit';
import { HOTELS_DATA } from '../../data/hotels';

const initialFilters = {
  searchQuery: '',
  maxPrice: 1200,
  minRating: 0,
  propertyTypes: [],
  amenities: [],
  freeCancellationOnly: false,
  sortBy: 'recommended',
};

const hotelsSlice = createSlice({
  name: 'hotels',
  initialState: {
    items: HOTELS_DATA,
    filters: initialFilters,
    viewMode: 'grid',
  },
  reducers: {
    setSearchQuery(state, action) {
      state.filters.searchQuery = action.payload;
    },
    setMaxPrice(state, action) {
      state.filters.maxPrice = Number(action.payload);
    },
    setMinRating(state, action) {
      state.filters.minRating = Number(action.payload);
    },
    togglePropertyType(state, action) {
      const type = action.payload;
      const exists = state.filters.propertyTypes.includes(type);
      state.filters.propertyTypes = exists
        ? state.filters.propertyTypes.filter((item) => item !== type)
        : [...state.filters.propertyTypes, type];
    },
    toggleAmenity(state, action) {
      const amenity = action.payload;
      const exists = state.filters.amenities.includes(amenity);
      state.filters.amenities = exists
        ? state.filters.amenities.filter((item) => item !== amenity)
        : [...state.filters.amenities, amenity];
    },
    setFreeCancellationOnly(state, action) {
      state.filters.freeCancellationOnly = Boolean(action.payload);
    },
    setSortBy(state, action) {
      state.filters.sortBy = action.payload;
    },
    setViewMode(state, action) {
      state.viewMode = action.payload;
    },
    resetFilters(state) {
      state.filters = { ...initialFilters };
    },
    addReview(state, action) {
      const { hotelId, review } = action.payload;
      const hotel = state.items.find((item) => item.id === hotelId);
      if (!hotel) return;
      hotel.reviews.unshift(review);
      hotel.reviewCount += 1;
      const total = hotel.reviews.reduce((sum, r) => sum + Number(r.rating), 0);
      hotel.rating = Number((total / hotel.reviews.length).toFixed(2));
    },
  },
});

export const {
  setSearchQuery,
  setMaxPrice,
  setMinRating,
  togglePropertyType,
  toggleAmenity,
  setFreeCancellationOnly,
  setSortBy,
  setViewMode,
  resetFilters,
  addReview,
} = hotelsSlice.actions;

export const selectAllHotels = (state) => state.hotels.items;
export const selectHotelFilters = (state) => state.hotels.filters;
export const selectViewMode = (state) => state.hotels.viewMode;

export const selectFilteredHotels = createSelector(
  [selectAllHotels, selectHotelFilters, (state) => state.booking.searchDates.guests],
  (hotels, filters, guests) => {
    const query = filters.searchQuery.trim().toLowerCase();

    const filtered = hotels.filter((hotel) => {
      if (query) {
        const searchable = `${hotel.name} ${hotel.city} ${hotel.country} ${hotel.propertyType}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      if (hotel.pricePerNight > filters.maxPrice) return false;
      if (hotel.rating < filters.minRating) return false;
      if (
        filters.propertyTypes.length > 0 &&
        !filters.propertyTypes.includes(hotel.propertyType)
      ) {
        return false;
      }
      if (
        filters.amenities.length > 0 &&
        !filters.amenities.every((a) => hotel.amenities.includes(a))
      ) {
        return false;
      }
      if (filters.freeCancellationOnly && !hotel.freeCancellation) return false;

      // Ensure at least one room accommodates the requested guest count
      const maxRoomCapacity = Math.max(...hotel.rooms.map((r) => r.maxGuests));
      if (guests > maxRoomCapacity) return false;

      return true;
    });

    const sorted = [...filtered];
    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.pricePerNight - b.pricePerNight);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.pricePerNight - a.pricePerNight);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
        break;
    }
    return sorted;
  }
);

export default hotelsSlice.reducer;
