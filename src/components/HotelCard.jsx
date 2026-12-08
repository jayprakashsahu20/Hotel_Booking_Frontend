import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import {
  pushToast,
  selectCurrency,
  selectSavedHotelIds,
  toggleSavedHotel,
} from '../store/slices/uiSlice';
import { formatPrice } from '../utils/formatters';
import './HotelCard.css';

export default function HotelCard({ hotel, layout = 'grid' }) {
  const dispatch = useDispatch();
  const currency = useSelector(selectCurrency);
  const savedIds = useSelector(selectSavedHotelIds);
  const isSaved = savedIds.includes(hotel.id);

  const handleToggleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleSavedHotel(hotel.id));
    dispatch(
      pushToast({
        message: isSaved
          ? `Removed ${hotel.name} from Saved Stays`
          : `Saved ${hotel.name} to your wishlist`,
        type: isSaved ? 'info' : 'success',
      })
    );
  };

  return (
    <article className={`hotel-card hotel-card-${layout} card`}>
      <Link to={`/hotels/${hotel.id}`} className="hotel-card-media">
        <img src={hotel.images[0]} alt={`${hotel.name} in ${hotel.city}`} loading="lazy" />
        <div className="media-overlay-top">
          {hotel.badge && <span className="badge badge-warm">{hotel.badge}</span>}
          <button
            type="button"
            className={`save-heart-btn ${isSaved ? 'saved' : ''}`}
            onClick={handleToggleSave}
            aria-label={isSaved ? `Remove ${hotel.name} from saved` : `Save ${hotel.name}`}
          >
            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <span className="property-type-tag">{hotel.propertyType}</span>
      </Link>

      <div className="hotel-card-body">
        <div className="hotel-card-top">
          <div className="hotel-location">
            <MapPin size={13} />
            <span>
              {hotel.city}, {hotel.country}
            </span>
          </div>
          <div className="hotel-rating" title={`${hotel.reviewCount} verified reviews`}>
            <Star size={14} fill="currentColor" />
            <strong>{hotel.rating.toFixed(1)}</strong>
            <span>({hotel.reviewCount})</span>
          </div>
        </div>

        <Link to={`/hotels/${hotel.id}`} className="hotel-title-link">
          <h3>{hotel.name}</h3>
        </Link>

        {layout === 'list' && <p className="hotel-summary">{hotel.description}</p>}

        <div className="hotel-amenities-row">
          {hotel.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="amenity-chip">
              {amenity}
            </span>
          ))}
        </div>

        <div className="hotel-card-footer">
          <div className="hotel-perks">
            {hotel.freeCancellation ? (
              <span className="perk-green">
                <ShieldCheck size={14} /> Free cancellation
              </span>
            ) : (
              <span className="perk-muted">Non-refundable rate</span>
            )}
          </div>

          <div className="hotel-price-block">
            {hotel.originalPrice > hotel.pricePerNight && (
              <span className="price-strike">{formatPrice(hotel.originalPrice, currency)}</span>
            )}
            <div className="price-main">
              <strong>{formatPrice(hotel.pricePerNight, currency)}</strong>
              <span>/ night</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
