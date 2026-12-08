import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Award, CalendarCheck, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { DESTINATIONS } from '../data/hotels';
import { resetFilters, selectAllHotels, setSearchQuery, toggleAmenity } from '../store/slices/hotelsSlice';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import SearchBar from '../components/SearchBar';
import HotelCard from '../components/HotelCard';
import './HomePage.css';

const CURATED_COLLECTIONS = [
  { label: 'Infinity Pools', amenity: 'Infinity Pool' },
  { label: 'Spa & Wellness', amenity: 'Spa & Wellness' },
  { label: 'Ocean Views', amenity: 'Ocean View' },
  { label: 'Fine Dining', amenity: 'Fine Dining' },
  { label: 'Breakfast Included', amenity: 'Breakfast Included' },
];

export default function HomePage() {
  useDocumentTitle('Curated Luxury Hotels & Resorts');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const hotels = useSelector(selectAllHotels);

  const featuredHotels = hotels.filter((h) => h.featured).slice(0, 6);

  const handleDestinationClick = (cityName) => {
    dispatch(resetFilters());
    dispatch(setSearchQuery(cityName));
    navigate(`/hotels?q=${encodeURIComponent(cityName)}`);
  };

  const handleCollectionClick = (amenity) => {
    dispatch(resetFilters());
    dispatch(toggleAmenity(amenity));
    navigate(`/hotels?amenity=${encodeURIComponent(amenity)}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-media">
          <img
            src="/images/hero-resort.jpg"
            alt="Mediterranean infinity pool overlooking ocean cliffs at sunset"
          />
          <div className="hero-scrim" />
        </div>

        <div className="container hero-content animate-fade-up">
          <span className="hero-eyebrow">
            <Sparkles size={14} /> Handpicked Architectural Stays
          </span>
          <h1>
            Stay somewhere <em>unforgettable</em>.
          </h1>
          <p className="hero-subtitle">
            Discover cliffside villas, cedar ryokans, and alpine glass lodges vetted for design,
            service, and extraordinary settings.
          </p>

          <div className="hero-search-wrap">
            <SearchBar variant="hero" />
          </div>

          <div className="hero-quick-chips">
            <span>Collections:</span>
            {CURATED_COLLECTIONS.map((col) => (
              <button
                key={col.amenity}
                type="button"
                className="hero-chip"
                onClick={() => handleCollectionClick(col.amenity)}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Section */}
      <section className="container page-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Where to next</span>
            <h2>Iconic Destinations</h2>
          </div>
          <Link to="/hotels" className="btn btn-outline btn-sm">
            View all destinations <ArrowRight size={15} />
          </Link>
        </div>

        <div className="destinations-grid">
          {DESTINATIONS.map((dest) => (
            <button
              key={dest.name}
              type="button"
              className="destination-card"
              onClick={() => handleDestinationClick(dest.name)}
            >
              <img src={dest.image} alt={`${dest.name}, ${dest.country}`} loading="lazy" />
              <div className="destination-scrim" />
              <div className="destination-info">
                <span className="dest-count">{dest.staysCount} curated stays</span>
                <h3>{dest.name}</h3>
                <p>{dest.tagline}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="container page-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Editor’s Selection</span>
            <h2>Featured Sanctuaries</h2>
          </div>
          <Link to="/hotels" className="btn btn-dark btn-sm">
            Explore all {hotels.length} properties <ArrowRight size={15} />
          </Link>
        </div>

        <div className="featured-grid">
          {featuredHotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} layout="grid" />
          ))}
        </div>
      </section>

      {/* Value Pillars + Promo Banner */}
      <section className="container page-section">
        <div className="pillars-banner card">
          <div className="pillars-grid">
            <div className="pillar-item">
              <div className="pillar-icon">
                <Award size={20} />
              </div>
              <h3>Curated Design</h3>
              <p>Every property is vetted for architectural character, calm, and local craft.</p>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon">
                <ShieldCheck size={20} />
              </div>
              <h3>Flexible Policies</h3>
              <p>Instant room availability with free cancellation on most boutique rates.</p>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon">
                <CalendarCheck size={20} />
              </div>
              <h3>Transparent Pricing</h3>
              <p>Clear nightly breakdown, multi-currency switcher, and instant receipts.</p>
            </div>
          </div>

          <div className="promo-strip">
            <div className="promo-strip-text">
              <Tag size={18} />
              <div>
                <strong>Save 15% on your next booking</strong>
                <span>
                  Apply code <code>WELCOME15</code> (or <code>LUXURY20</code> for 3+ nights) at
                  checkout.
                </span>
              </div>
            </div>
            <Link to="/hotels" className="btn btn-primary">
              Browse Stays
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
