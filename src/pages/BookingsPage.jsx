import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bookmark,
  Calendar,
  FileText,
  MapPin,
  Printer,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { cancelBooking, selectAllBookings } from '../store/slices/bookingSlice';
import { selectAllHotels } from '../store/slices/hotelsSlice';
import { pushToast, selectCurrency, selectSavedHotelIds } from '../store/slices/uiSlice';
import { formatDisplayDate, formatPrice } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import HotelCard from '../components/HotelCard';
import './BookingsPage.css';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'saved', label: 'Saved Stays' },
];

export default function BookingsPage() {
  useDocumentTitle('My Trips & Saved Stays');
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const bookings = useSelector(selectAllBookings);
  const hotels = useSelector(selectAllHotels);
  const savedIds = useSelector(selectSavedHotelIds);
  const currency = useSelector(selectCurrency);

  const initialTab = searchParams.get('tab') || 'upcoming';
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'upcoming'
  );
  const [receiptBooking, setReceiptBooking] = useState(null);
  const [cancelTargetId, setCancelTargetId] = useState(null);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && TABS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'upcoming' ? {} : { tab: tabId });
  };

  const savedHotels = hotels.filter((h) => savedIds.includes(h.id));
  const tabBookings = bookings.filter((b) => b.status === activeTab);

  const handleConfirmCancel = () => {
    if (!cancelTargetId) return;
    dispatch(cancelBooking(cancelTargetId));
    dispatch(
      pushToast({
        message: `Reservation ${cancelTargetId} cancelled. Full refund initiated.`,
        type: 'info',
      })
    );
    setCancelTargetId(null);
  };

  return (
    <div className="bookings-page container">
      <header className="bookings-header">
        <div>
          <span className="section-kicker">Guest Concierge</span>
          <h1>My Trips & Saved Stays</h1>
        </div>
        <Link to="/hotels" className="btn btn-primary btn-sm">
          Book Another Stay
        </Link>
      </header>

      <div className="bookings-tabs" role="tablist">
        {TABS.map((tab) => {
          const count =
            tab.id === 'saved'
              ? savedHotels.length
              : bookings.filter((b) => b.status === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.id === 'saved' && <Bookmark size={14} />}
              <span>{tab.label}</span>
              <span className="tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'saved' ? (
        savedHotels.length > 0 ? (
          <div className="saved-grid">
            {savedHotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <h3>No saved stays yet</h3>
            <p>Tap the heart icon on any hotel card to build your personal travel wishlist.</p>
            <Link to="/hotels" className="btn btn-dark">
              Explore Properties
            </Link>
          </div>
        )
      ) : tabBookings.length > 0 ? (
        <div className="bookings-list">
          {tabBookings.map((booking) => (
            <article key={booking.id} className="booking-card card">
              <img src={booking.hotelImage} alt={booking.hotelName} className="booking-thumb" />

              <div className="booking-info">
                <div className="booking-top-row">
                  <span className="booking-ref">Ref: {booking.id}</span>
                  <span
                    className={`badge ${
                      booking.status === 'upcoming'
                        ? 'badge-success'
                        : booking.status === 'cancelled'
                        ? 'badge-danger'
                        : 'badge-neutral'
                    }`}
                  >
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>

                <Link to={`/hotels/${booking.hotelId}`}>
                  <h3>{booking.hotelName}</h3>
                </Link>
                <p className="booking-room-name">{booking.roomName}</p>

                <div className="booking-meta-row">
                  <span>
                    <MapPin size={14} /> {booking.hotelCity}
                  </span>
                  <span>
                    <Calendar size={14} /> {formatDisplayDate(booking.checkIn)} →{' '}
                    {formatDisplayDate(booking.checkOut)} ({booking.nights} nights)
                  </span>
                  <span>
                    <Users size={14} /> {booking.guests} Guests
                  </span>
                </div>
              </div>

              <div className="booking-actions-col">
                <div className="booking-total">
                  <span>Total</span>
                  <strong>{formatPrice(booking.totalAmount, currency)}</strong>
                </div>

                <div className="booking-btns">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setReceiptBooking(booking)}
                  >
                    <FileText size={14} /> Receipt
                  </button>

                  {booking.status === 'upcoming' && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setCancelTargetId(booking.id)}
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                  )}

                  {booking.status !== 'upcoming' && (
                    <Link to={`/hotels/${booking.hotelId}`} className="btn btn-dark btn-sm">
                      Book Again
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <h3>No {activeTab} reservations</h3>
          <p>
            {activeTab === 'upcoming'
              ? 'Ready for your next escape? Browse curated boutique stays worldwide.'
              : `You currently have no ${activeTab} bookings on record.`}
          </p>
          <Link to="/hotels" className="btn btn-primary">
            Discover Stays
          </Link>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptBooking && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
          <div className="receipt-modal card animate-fade-up">
            <div className="modal-header">
              <div>
                <span className="badge badge-warm">Official Receipt</span>
                <h2 id="receipt-title">{receiptBooking.hotelName}</h2>
                <p>Confirmation #{receiptBooking.id}</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close receipt"
                onClick={() => setReceiptBooking(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="receipt-details">
              <div>
                <span>Guest</span>
                <strong>{receiptBooking.guestDetails?.fullName}</strong>
              </div>
              <div>
                <span>Suite</span>
                <strong>{receiptBooking.roomName}</strong>
              </div>
              <div>
                <span>Check-in / Check-out</span>
                <strong>
                  {formatDisplayDate(receiptBooking.checkIn)} –{' '}
                  {formatDisplayDate(receiptBooking.checkOut)}
                </strong>
              </div>
              <div>
                <span>Payment Method</span>
                <strong>{receiptBooking.paymentMethod}</strong>
              </div>
            </div>

            <div className="receipt-totals">
              <div>
                <span>Accommodation ({receiptBooking.nights} nights)</span>
                <span>{formatPrice(receiptBooking.subtotal, currency)}</span>
              </div>
              <div>
                <span>Taxes & Levies</span>
                <span>{formatPrice(receiptBooking.taxes, currency)}</span>
              </div>
              <div>
                <span>Service Fee</span>
                <span>{formatPrice(receiptBooking.serviceFee, currency)}</span>
              </div>
              {receiptBooking.discount > 0 && (
                <div className="discount-row">
                  <span>Promo ({receiptBooking.promoCode})</span>
                  <span>-{formatPrice(receiptBooking.discount, currency)}</span>
                </div>
              )}
              <div className="receipt-grand-total">
                <strong>Total Paid</strong>
                <strong>{formatPrice(receiptBooking.totalAmount, currency)}</strong>
              </div>
            </div>

            <div className="receipt-footer">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                <Printer size={14} /> Print Receipt
              </button>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => setReceiptBooking(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTargetId && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cancel-title">
          <div className="modal-card animate-fade-up">
            <h2 id="cancel-title" style={{ marginBottom: 8 }}>
              Cancel reservation {cancelTargetId}?
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 22 }}>
              Your reservation will be marked as cancelled and any eligible refund will be returned
              to your original payment method.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setCancelTargetId(null)}
              >
                Keep Stay
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={handleConfirmCancel}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
