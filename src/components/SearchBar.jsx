import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, MapPin, Search, Users } from 'lucide-react';
import { selectSearchDates, setSearchDates } from '../store/slices/bookingSlice';
import { setSearchQuery } from '../store/slices/hotelsSlice';
import { toISODate } from '../utils/formatters';
import './SearchBar.css';

const QUICK_DESTINATIONS = ['Amalfi Coast', 'Kyoto', 'Zermatt', 'Maldives', 'Santorini', 'New York'];

export default function SearchBar({ initialQuery = '', variant = 'hero' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const searchDates = useSelector(selectSearchDates);

  const [destination, setDestination] = useState(initialQuery);
  const [checkIn, setCheckIn] = useState(searchDates.checkIn);
  const [checkOut, setCheckOut] = useState(searchDates.checkOut);
  const [guests, setGuests] = useState(searchDates.guests);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const todayISO = toISODate(new Date());

  const handleCheckInChange = (val) => {
    setCheckIn(val);
    if (val && checkOut && val >= checkOut) {
      const next = new Date(`${val}T00:00:00`);
      next.setDate(next.getDate() + 1);
      setCheckOut(toISODate(next));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(setSearchQuery(destination));
    dispatch(setSearchDates({ checkIn, checkOut, guests: Number(guests) }));
    const params = new URLSearchParams();
    if (destination.trim()) params.set('q', destination.trim());
    params.set('checkIn', checkIn);
    params.set('checkOut', checkOut);
    params.set('guests', String(guests));
    navigate(`/hotels?${params.toString()}`);
    setShowSuggestions(false);
  };

  return (
    <form className={`search-bar search-bar-${variant}`} onSubmit={handleSubmit}>
      <div className="search-field search-destination">
        <label htmlFor={`dest-${variant}`}>
          <MapPin size={16} />
          <span>Destination</span>
        </label>
        <input
          id={`dest-${variant}`}
          type="text"
          placeholder="Where are you going?"
          value={destination}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
          onChange={(e) => setDestination(e.target.value)}
          autoComplete="off"
        />
        {showSuggestions && (
          <div className="destination-dropdown" role="listbox" aria-label="Popular destinations">
            <span className="dropdown-heading">Popular escapes</span>
            {QUICK_DESTINATIONS.filter((d) =>
              d.toLowerCase().includes(destination.toLowerCase())
            ).map((place) => (
              <button
                key={place}
                type="button"
                className="dropdown-option"
                onMouseDown={() => {
                  setDestination(place);
                  setShowSuggestions(false);
                }}
              >
                <MapPin size={14} />
                <span>{place}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="search-divider" />

      <div className="search-field">
        <label htmlFor={`checkin-${variant}`}>
          <Calendar size={16} />
          <span>Check-in</span>
        </label>
        <input
          id={`checkin-${variant}`}
          type="date"
          min={todayISO}
          value={checkIn}
          onChange={(e) => handleCheckInChange(e.target.value)}
        />
      </div>

      <div className="search-divider" />

      <div className="search-field">
        <label htmlFor={`checkout-${variant}`}>
          <Calendar size={16} />
          <span>Check-out</span>
        </label>
        <input
          id={`checkout-${variant}`}
          type="date"
          min={checkIn || todayISO}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </div>

      <div className="search-divider" />

      <div className="search-field search-guests">
        <label htmlFor={`guests-${variant}`}>
          <Users size={16} />
          <span>Guests</span>
        </label>
        <select
          id={`guests-${variant}`}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
        >
          {[1, 2, 3, 4].map((num) => (
            <option key={num} value={num}>
              {num} {num === 1 ? 'Guest' : 'Guests'}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn btn-primary search-submit">
        <Search size={17} />
        <span>Search</span>
      </button>
    </form>
  );
}
