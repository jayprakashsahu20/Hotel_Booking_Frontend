import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Maximize2,
  Share2,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { addReview, selectAllHotels } from '../store/slices/hotelsSlice';
import {
  selectRoomForBooking,
  selectSearchDates,
  setSearchDates,
} from '../store/slices/bookingSlice';
import {
  pushToast,
  selectCurrency,
  selectGuestUser,
  selectSavedHotelIds,
  toggleSavedHotel,
} from '../store/slices/uiSlice';
import { calculateNights, formatPrice, toISODate } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './HotelDetailPage.css';

export default function HotelDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const roomsSectionRef = useRef(null);

  const hotels = useSelector(selectAllHotels);
  const hotel = hotels.find((item) => item.id === id);
  const searchDates = useSelector(selectSearchDates);
  const currency = useSelector(selectCurrency);
  const savedIds = useSelector(selectSavedHotelIds);
  const guestUser = useSelector(selectGuestUser);

  useDocumentTitle(hotel ? hotel.name : 'Property Not Found');

  const [selectedRoomId, setSelectedRoomId] = useState(hotel?.rooms[0]?.id || '');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    author: guestUser.signedIn ? guestUser.name : '',
    origin: '',
    rating: 5,
    stayType: 'Leisure',
    comment: '',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (hotel && !hotel.rooms.some((r) => r.id === selectedRoomId)) {
      setSelectedRoomId(hotel.rooms[0]?.id || '');
    }
  }, [hotel, selectedRoomId]);

  useEffect(() => {
    if (lightboxIndex === null || !hotel) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % hotel.images.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + hotel.images.length) % hotel.images.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, hotel]);

  const nights = useMemo(
    () => calculateNights(searchDates.checkIn, searchDates.checkOut),
    [searchDates.checkIn, searchDates.checkOut]
  );

  if (!hotel) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h1>Property not found</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
          The stay you are looking for may have moved or been removed.
        </p>
        <Link to="/hotels" className="btn btn-primary">
          Back to Explore Stays
        </Link>
      </div>
    );
  }

  const selectedRoom = hotel.rooms.find((r) => r.id === selectedRoomId) || hotel.rooms[0];
  const isSaved = savedIds.includes(hotel.id);

  const subtotal = selectedRoom.pricePerNight * nights * searchDates.roomsCount;
  const taxes = Math.round(subtotal * 0.12);
  const serviceFee = 45;
  const totalEstimate = subtotal + taxes + serviceFee;

  const handleReserve = () => {
    dispatch(selectRoomForBooking({ hotelId: hotel.id, roomId: selectedRoom.id }));
    navigate('/checkout');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      dispatch(pushToast({ message: 'Property link copied to clipboard', type: 'success' }));
    } catch {
      dispatch(pushToast({ message: 'Share link ready in browser address bar', type: 'info' }));
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.comment.trim()) return;
    dispatch(
      addReview({
        hotelId: hotel.id,
        review: {
          id: `rev-${Date.now()}`,
          author: reviewForm.author.trim(),
          origin: reviewForm.origin.trim() || 'Verified Guest',
          date: toISODate(new Date()),
          rating: Number(reviewForm.rating),
          stayType: reviewForm.stayType,
          comment: reviewForm.comment.trim(),
        },
      })
    );
    dispatch(pushToast({ message: 'Thank you! Your review is now live.', type: 'success' }));
    setReviewForm((prev) => ({ ...prev, comment: '' }));
  };

  return (
    <div className="detail-page container">
      {/* Breadcrumb & Actions */}
      <div className="detail-topbar">
        <Link to="/hotels" className="back-link">
          <ArrowLeft size={16} /> Back to all stays
        </Link>

        <div className="detail-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={handleShare}>
            <Share2 size={14} /> Share
          </button>
          <button
            type="button"
            className={`btn btn-sm ${isSaved ? 'btn-dark' : 'btn-outline'}`}
            onClick={() => {
              dispatch(toggleSavedHotel(hotel.id));
              dispatch(
                pushToast({
                  message: isSaved ? 'Removed from Saved Stays' : 'Saved to wishlist',
                  type: isSaved ? 'info' : 'success',
                })
              );
            }}
          >
            <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Title Block */}
      <header className="detail-header">
        <div>
          <div className="detail-badges">
            <span className="badge badge-warm">{hotel.propertyType}</span>
            {hotel.freeCancellation && (
              <span className="badge badge-success">
                <ShieldCheck size={12} /> Free Cancellation
              </span>
            )}
            <span className="badge badge-neutral">{hotel.stars}-Star Property</span>
          </div>
          <h1>{hotel.name}</h1>
          <p className="detail-address">
            <MapPin size={15} /> {hotel.address} · <span>{hotel.distanceFromCenter}</span>
          </p>
        </div>

        <div className="detail-rating-box card">
          <div className="rating-score">
            <Star size={18} fill="currentColor" />
            <strong>{hotel.rating.toFixed(1)}</strong>
          </div>
          <span>{hotel.reviewCount} verified reviews</span>
        </div>
      </header>

      {/* Gallery Grid */}
      <section className="gallery-grid" aria-label="Property gallery">
        <button
          type="button"
          className="gallery-main"
          onClick={() => setLightboxIndex(0)}
          aria-label="Open main photo in lightbox"
        >
          <img src={hotel.images[0]} alt={hotel.name} />
          <span className="gallery-expand-pill">
            <Maximize2 size={14} /> View all {hotel.images.length} photos
          </span>
        </button>

        <div className="gallery-thumbs">
          {hotel.images.slice(1, 4).map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              className="gallery-thumb"
              onClick={() => setLightboxIndex(idx + 1)}
              aria-label={`Open photo ${idx + 2}`}
            >
              <img src={img} alt={`${hotel.name} view ${idx + 2}`} />
            </button>
          ))}
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="detail-body-grid">
        <div className="detail-main-col">
          {/* Overview */}
          <section className="detail-section">
            <h2>About this sanctuary</h2>
            <p className="detail-description">{hotel.description}</p>

            <div className="highlights-box">
              <h3>Stay Highlights</h3>
              <ul>
                {hotel.highlights.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Amenities & Landmarks */}
          <section className="detail-section">
            <h2>Amenities & Nearby</h2>
            <div className="amenities-grid">
              {hotel.amenities.map((amenity) => (
                <div key={amenity} className="amenity-pill-box">
                  <Check size={15} />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>

            <div className="landmarks-grid">
              {hotel.nearbyLandmarks.map((landmark) => (
                <div key={landmark.name} className="landmark-item card">
                  <MapPin size={15} />
                  <div>
                    <strong>{landmark.name}</strong>
                    <span>{landmark.distance}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Rooms Selection */}
          <section className="detail-section" ref={roomsSectionRef}>
            <div className="section-row-head">
              <h2>Choose your room</h2>
              <span className="nights-indicator">
                Rates shown per night · {nights} {nights === 1 ? 'night' : 'nights'} selected
              </span>
            </div>

            <div className="rooms-list">
              {hotel.rooms.map((room) => {
                const isSelected = room.id === selectedRoom.id;
                return (
                  <article
                    key={room.id}
                    className={`room-card card ${isSelected ? 'is-selected' : ''}`}
                  >
                    <div className="room-info">
                      <div className="room-title-row">
                        <h3>{room.name}</h3>
                        <span className="availability-tag">
                          {room.available <= 2 ? `Only ${room.available} left` : `${room.available} available`}
                        </span>
                      </div>

                      <div className="room-specs">
                        <span>
                          <Maximize2 size={14} /> {room.sizeSqm} m²
                        </span>
                        <span>
                          <BedDouble size={14} /> {room.beds}
                        </span>
                        <span>
                          <Users size={14} /> Up to {room.maxGuests} guests
                        </span>
                      </div>

                      <div className="room-perks">
                        {room.perks.map((perk) => (
                          <span key={perk} className="amenity-chip">
                            {perk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="room-pricing">
                      <div className="room-rate">
                        <strong>{formatPrice(room.pricePerNight, currency)}</strong>
                        <span>/ night</span>
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-dark' : 'btn-outline'}`}
                        onClick={() => setSelectedRoomId(room.id)}
                      >
                        {isSelected ? 'Selected' : 'Select Room'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className="detail-section">
            <h2>Guest Reviews ({hotel.reviewCount})</h2>
            <div className="reviews-list">
              {hotel.reviews.map((rev) => (
                <article key={rev.id} className="review-card card">
                  <div className="review-head">
                    <div>
                      <strong>{rev.author}</strong>
                      <span>
                        {rev.origin} · {rev.stayType} · {rev.date}
                      </span>
                    </div>
                    <span className="badge badge-warm">
                      <Star size={12} fill="currentColor" /> {rev.rating}
                    </span>
                  </div>
                  <p>{rev.comment}</p>
                </article>
              ))}
            </div>

            <form className="review-form card" onSubmit={handleReviewSubmit}>
              <h3>Share your experience</h3>
              <div className="review-form-grid">
                <div className="field-group">
                  <label className="field-label" htmlFor="rev-author">
                    Your Name
                  </label>
                  <input
                    id="rev-author"
                    className="input"
                    value={reviewForm.author}
                    onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                    placeholder="e.g. Jordan Lee"
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="rev-origin">
                    City / Country
                  </label>
                  <input
                    id="rev-origin"
                    className="input"
                    value={reviewForm.origin}
                    onChange={(e) => setReviewForm({ ...reviewForm, origin: e.target.value })}
                    placeholder="e.g. Toronto, Canada"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="rev-rating">
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    className="select"
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  >
                    <option value={5}>5.0 — Extraordinary</option>
                    <option value={4.5}>4.5 — Wonderful</option>
                    <option value={4}>4.0 — Very Good</option>
                    <option value={3.5}>3.5 — Good</option>
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="rev-comment">
                  Review
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  className="textarea"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="What stood out about the architecture, location, or hospitality?"
                  required
                />
              </div>
              <button type="submit" className="btn btn-dark btn-sm">
                Post Review
              </button>
            </form>
          </section>
        </div>

        {/* Sticky Reservation Widget */}
        <aside className="booking-sidebar">
          <div className="booking-widget card">
            <div className="widget-price-head">
              <div>
                <strong>{formatPrice(selectedRoom.pricePerNight, currency)}</strong>
                <span>/ night</span>
              </div>
              <span className="badge badge-teal">{selectedRoom.name.split(' ')[0]} Tier</span>
            </div>

            <div className="widget-dates-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="widget-checkin">
                  Check-in
                </label>
                <input
                  id="widget-checkin"
                  type="date"
                  className="input"
                  min={toISODate(new Date())}
                  value={searchDates.checkIn}
                  onChange={(e) => dispatch(setSearchDates({ checkIn: e.target.value }))}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="widget-checkout">
                  Check-out
                </label>
                <input
                  id="widget-checkout"
                  type="date"
                  className="input"
                  min={searchDates.checkIn}
                  value={searchDates.checkOut}
                  onChange={(e) => dispatch(setSearchDates({ checkOut: e.target.value }))}
                />
              </div>
            </div>

            <div className="widget-guests-row">
              <div className="field-group">
                <label className="field-label" htmlFor="widget-guests">
                  Guests
                </label>
                <select
                  id="widget-guests"
                  className="select"
                  value={searchDates.guests}
                  onChange={(e) => dispatch(setSearchDates({ guests: Number(e.target.value) }))}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="widget-rooms">
                  Rooms
                </label>
                <select
                  id="widget-rooms"
                  className="select"
                  value={searchDates.roomsCount}
                  onChange={(e) => dispatch(setSearchDates({ roomsCount: Number(e.target.value) }))}
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n} disabled={n > selectedRoom.available}>
                      {n} {n === 1 ? 'Room' : 'Rooms'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="widget-selected-room">
              <span>Selected suite</span>
              <strong>{selectedRoom.name}</strong>
              <button
                type="button"
                className="change-room-link"
                onClick={() => roomsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                Compare rooms
              </button>
            </div>

            <div className="widget-breakdown">
              <div>
                <span>
                  {formatPrice(selectedRoom.pricePerNight, currency)} × {nights}{' '}
                  {nights === 1 ? 'night' : 'nights'}
                  {searchDates.roomsCount > 1 ? ` × ${searchDates.roomsCount} rooms` : ''}
                </span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <div>
                <span>Taxes & tourism levy (12%)</span>
                <span>{formatPrice(taxes, currency)}</span>
              </div>
              <div>
                <span>Concierge & booking fee</span>
                <span>{formatPrice(serviceFee, currency)}</span>
              </div>
              <div className="breakdown-total">
                <strong>Estimated Total</strong>
                <strong>{formatPrice(totalEstimate, currency)}</strong>
              </div>
            </div>

            <button type="button" className="btn btn-primary btn-lg" onClick={handleReserve}>
              Reserve This Stay
            </button>

            <p className="widget-footnote">
              <Clock size={13} /> Check-in {hotel.checkInTime} · Check-out {hotel.checkOutTime}
            </p>
          </div>
        </aside>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close photo viewer"
            onClick={() => setLightboxIndex(null)}
          >
            <X size={22} />
          </button>
          <button
            type="button"
            className="lightbox-nav prev"
            aria-label="Previous photo"
            onClick={() =>
              setLightboxIndex((lightboxIndex - 1 + hotel.images.length) % hotel.images.length)
            }
          >
            <ChevronLeft size={26} />
          </button>
          <img
            src={hotel.images[lightboxIndex]}
            alt={`${hotel.name} gallery ${lightboxIndex + 1}`}
            className="lightbox-img"
          />
          <button
            type="button"
            className="lightbox-nav next"
            aria-label="Next photo"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % hotel.images.length)}
          >
            <ChevronRight size={26} />
          </button>
          <span className="lightbox-counter">
            {lightboxIndex + 1} / {hotel.images.length}
          </span>
        </div>
      )}
    </div>
  );
}
