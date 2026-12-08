import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ALL_AMENITIES, PROPERTY_TYPES } from '../data/hotels';
import {
  resetFilters,
  selectFilteredHotels,
  selectHotelFilters,
  selectViewMode,
  setFreeCancellationOnly,
  setMaxPrice,
  setMinRating,
  setSearchQuery,
  setSortBy,
  setViewMode,
  toggleAmenity,
  togglePropertyType,
} from '../store/slices/hotelsSlice';
import { selectSearchDates, setSearchDates } from '../store/slices/bookingSlice';
import { selectCurrency } from '../store/slices/uiSlice';
import { formatPrice } from '../utils/formatters';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import SearchBar from '../components/SearchBar';
import HotelCard from '../components/HotelCard';
import './HotelsPage.css';

export default function HotelsPage() {
  useDocumentTitle('Explore Hotels & Resorts');
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useSelector(selectHotelFilters);
  const filteredHotels = useSelector(selectFilteredHotels);
  const viewMode = useSelector(selectViewMode);
  const currency = useSelector(selectCurrency);
  const searchDates = useSelector(selectSearchDates);

  const [localSearch, setLocalSearch] = useState(filters.searchQuery);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(localSearch, 250);

  // Sync URL query params -> Redux on initial load / navigation
  useEffect(() => {
    const qParam = searchParams.get('q');
    const amenityParam = searchParams.get('amenity');
    const freeCancelParam = searchParams.get('freeCancel');
    const checkInParam = searchParams.get('checkIn');
    const checkOutParam = searchParams.get('checkOut');
    const guestsParam = searchParams.get('guests');

    if (qParam !== null) {
      setLocalSearch(qParam);
      dispatch(setSearchQuery(qParam));
    }
    if (amenityParam && !filters.amenities.includes(amenityParam)) {
      dispatch(toggleAmenity(amenityParam));
    }
    if (freeCancelParam === 'true') {
      dispatch(setFreeCancellationOnly(true));
    }
    if (checkInParam || checkOutParam || guestsParam) {
      dispatch(
        setSearchDates({
          ...(checkInParam ? { checkIn: checkInParam } : {}),
          ...(checkOutParam ? { checkOut: checkOutParam } : {}),
          ...(guestsParam ? { guests: Number(guestsParam) } : {}),
        })
      );
    }
    // Only run when URL search params change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Sync debounced sidebar keyword input -> Redux
  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const handleResetAll = () => {
    setLocalSearch('');
    dispatch(resetFilters());
    setSearchParams({});
  };

  const activeFilterCount =
    (filters.searchQuery ? 1 : 0) +
    (filters.maxPrice < 1200 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    filters.propertyTypes.length +
    filters.amenities.length +
    (filters.freeCancellationOnly ? 1 : 0);

  return (
    <div className="hotels-page container">
      <div className="hotels-top-search">
        <SearchBar initialQuery={localSearch} variant="compact" />
      </div>

      <div className="hotels-layout">
        {/* Sidebar Filters */}
        <aside className={`filters-sidebar card ${mobileFiltersOpen ? 'is-open' : ''}`}>
          <div className="filters-header">
            <div className="filters-title">
              <SlidersHorizontal size={16} />
              <h2>Filters</h2>
              {activeFilterCount > 0 && <span className="badge badge-warm">{activeFilterCount}</span>}
            </div>
            <div className="filters-header-actions">
              {activeFilterCount > 0 && (
                <button type="button" className="text-reset-btn" onClick={handleResetAll}>
                  <RotateCcw size={13} /> Reset
                </button>
              )}
              <button
                type="button"
                className="close-filters-btn"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="filter-block">
            <label className="field-label" htmlFor="filter-keyword">
              Keyword or city
            </label>
            <div className="filter-search-input">
              <Search size={15} />
              <input
                id="filter-keyword"
                type="text"
                placeholder="e.g. Kyoto, Villa, Alps..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              {localSearch && (
                <button
                  type="button"
                  aria-label="Clear keyword"
                  onClick={() => setLocalSearch('')}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-block">
            <div className="range-header">
              <label className="field-label" htmlFor="max-price">
                Max nightly price
              </label>
              <strong>{formatPrice(filters.maxPrice, currency)}</strong>
            </div>
            <input
              id="max-price"
              type="range"
              min={200}
              max={1200}
              step={20}
              value={filters.maxPrice}
              onChange={(e) => dispatch(setMaxPrice(e.target.value))}
              className="price-slider"
            />
            <div className="range-scale">
              <span>{formatPrice(200, currency)}</span>
              <span>{formatPrice(1200, currency)}+</span>
            </div>
          </div>

          <div className="filter-block">
            <span className="field-label">Guest Rating</span>
            <div className="rating-pills">
              {[
                { label: 'Any', value: 0 },
                { label: '4.5+', value: 4.5 },
                { label: '4.8+', value: 4.8 },
                { label: '4.9+', value: 4.9 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`rating-pill ${filters.minRating === opt.value ? 'active' : ''}`}
                  onClick={() => dispatch(setMinRating(opt.value))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <span className="field-label">Property Type</span>
            <div className="checkbox-list">
              {PROPERTY_TYPES.map((type) => (
                <label key={type} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={filters.propertyTypes.includes(type)}
                    onChange={() => dispatch(togglePropertyType(type))}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <span className="field-label">Flexibility</span>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.freeCancellationOnly}
                onChange={(e) => dispatch(setFreeCancellationOnly(e.target.checked))}
              />
              <span>Free cancellation only</span>
            </label>
          </div>

          <div className="filter-block">
            <span className="field-label">Amenities</span>
            <div className="checkbox-list">
              {ALL_AMENITIES.map((amenity) => (
                <label key={amenity} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={filters.amenities.includes(amenity)}
                    onChange={() => dispatch(toggleAmenity(amenity))}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Panel */}
        <section className="results-panel">
          <div className="results-toolbar">
            <div>
              <h1>
                {filteredHotels.length} {filteredHotels.length === 1 ? 'stay' : 'stays'} available
              </h1>
              <p className="results-subtitle">
                Showing stays accommodating {searchDates.guests}{' '}
                {searchDates.guests === 1 ? 'guest' : 'guests'}
                {filters.searchQuery ? ` matching “${filters.searchQuery}”` : ''}
              </p>
            </div>

            <div className="toolbar-controls">
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={15} />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>

              <label className="sort-select">
                <span>Sort:</span>
                <select
                  value={filters.sortBy}
                  onChange={(e) => dispatch(setSortBy(e.target.value))}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </label>

              <div className="view-toggle" role="group" aria-label="View layout">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  aria-label="Grid view"
                  onClick={() => dispatch(setViewMode('grid'))}
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'active' : ''}
                  aria-label="List view"
                  onClick={() => dispatch(setViewMode('list'))}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Chips */}
          {activeFilterCount > 0 && (
            <div className="active-chips-bar">
              {filters.propertyTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="active-chip"
                  onClick={() => dispatch(togglePropertyType(type))}
                >
                  {type} <X size={12} />
                </button>
              ))}
              {filters.amenities.map((am) => (
                <button
                  key={am}
                  type="button"
                  className="active-chip"
                  onClick={() => dispatch(toggleAmenity(am))}
                >
                  {am} <X size={12} />
                </button>
              ))}
              {filters.freeCancellationOnly && (
                <button
                  type="button"
                  className="active-chip"
                  onClick={() => dispatch(setFreeCancellationOnly(false))}
                >
                  Free cancellation <X size={12} />
                </button>
              )}
              {filters.minRating > 0 && (
                <button
                  type="button"
                  className="active-chip"
                  onClick={() => dispatch(setMinRating(0))}
                >
                  Rating {filters.minRating}+ <X size={12} />
                </button>
              )}
            </div>
          )}

          {filteredHotels.length > 0 ? (
            <div className={`results-grid ${viewMode === 'list' ? 'is-list' : ''}`}>
              {filteredHotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} layout={viewMode} />
              ))}
            </div>
          ) : (
            <div className="empty-results card">
              <h3>No properties match these exact filters</h3>
              <p>Try widening your price range, clearing amenities, or searching another city.</p>
              <button type="button" className="btn btn-primary" onClick={handleResetAll}>
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
