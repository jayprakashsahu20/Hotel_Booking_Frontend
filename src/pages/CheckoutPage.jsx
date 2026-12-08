import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { PROMO_CODES } from '../data/hotels';
import { selectAllHotels } from '../store/slices/hotelsSlice';
import {
  applyPromoCode,
  clearPromoCode,
  confirmBooking,
  selectDraftBooking,
  selectSearchDates,
} from '../store/slices/bookingSlice';
import { pushToast, selectCurrency, selectGuestUser } from '../store/slices/uiSlice';
import { calculateNights, formatDisplayDate, formatPrice } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './CheckoutPage.css';

export default function CheckoutPage() {
  useDocumentTitle('Complete Your Reservation');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const hotels = useSelector(selectAllHotels);
  const draftBooking = useSelector(selectDraftBooking);
  const searchDates = useSelector(selectSearchDates);
  const currency = useSelector(selectCurrency);
  const guestUser = useSelector(selectGuestUser);

  const hotel = hotels.find((h) => h.id === draftBooking.hotelId) || hotels[0];
  const room = hotel.rooms.find((r) => r.id === draftBooking.roomId) || hotel.rooms[0];

  const nights = useMemo(
    () => calculateNights(searchDates.checkIn, searchDates.checkOut),
    [searchDates.checkIn, searchDates.checkOut]
  );

  const [guestForm, setGuestForm] = useState({
    fullName: guestUser.signedIn ? guestUser.name : '',
    email: guestUser.signedIn ? guestUser.email : '',
    phone: '+1 (415) 555-0148',
    arrivalTime: '15:00 - 16:00',
    specialRequests: '',
  });

  const [paymentType, setPaymentType] = useState('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [promoInput, setPromoInput] = useState(draftBooking.promoCode || '');
  const [errors, setErrors] = useState({});
  const [confirmedReservation, setConfirmedReservation] = useState(null);

  const subtotal = room.pricePerNight * nights * searchDates.roomsCount;
  const taxes = Math.round(subtotal * 0.12);
  const serviceFee = 45;

  const activePromo = PROMO_CODES[draftBooking.promoCode];
  const discountAmount =
    activePromo && nights >= activePromo.minNights
      ? Math.round((subtotal * activePromo.discountPercent) / 100)
      : 0;

  const totalAmount = Math.max(0, subtotal + taxes + serviceFee - discountAmount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.toUpperCase().trim();
    if (!code) return;
    const found = PROMO_CODES[code];
    if (!found) {
      dispatch(pushToast({ message: 'Invalid promo code. Try WELCOME15 or LUXURY20.', type: 'warning' }));
      return;
    }
    if (nights < found.minNights) {
      dispatch(
        pushToast({
          message: `${code} requires at least ${found.minNights} nights.`,
          type: 'warning',
        })
      );
      return;
    }
    dispatch(applyPromoCode(code));
    dispatch(pushToast({ message: `Applied ${code}: ${found.label}`, type: 'success' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!guestForm.fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!/^\S+@\S+\.\S+$/.test(guestForm.email)) nextErrors.email = 'Valid email address required';
    if (!guestForm.phone.trim()) nextErrors.phone = 'Phone number is required';
    if (paymentType === 'card') {
      if (cardNumber.replace(/\s+/g, '').length < 12) nextErrors.cardNumber = 'Enter card number';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) nextErrors.cardExpiry = 'MM/YY';
      if (cardCvc.trim().length < 3) nextErrors.cardCvc = '3+ digits';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!validate()) {
      dispatch(pushToast({ message: 'Please review the highlighted checkout fields.', type: 'warning' }));
      return;
    }

    const reservation = {
      id: `AUR-${Math.floor(10000 + Math.random() * 90000)}`,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelCity: `${hotel.city}, ${hotel.country}`,
      hotelImage: hotel.images[0],
      roomId: room.id,
      roomName: room.name,
      checkIn: searchDates.checkIn,
      checkOut: searchDates.checkOut,
      nights,
      guests: searchDates.guests,
      roomsCount: searchDates.roomsCount,
      nightlyRate: room.pricePerNight,
      subtotal,
      taxes,
      serviceFee,
      discount: discountAmount,
      promoCode: discountAmount > 0 ? draftBooking.promoCode : '',
      totalAmount,
      guestDetails: guestForm,
      paymentMethod:
        paymentType === 'card'
          ? `Card ending in ${cardNumber.slice(-4)}`
          : paymentType === 'wallet'
          ? 'Digital Wallet'
          : 'Pay at Property',
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };

    dispatch(confirmBooking(reservation));
    dispatch(pushToast({ message: `Reservation ${reservation.id} confirmed!`, type: 'success' }));
    setConfirmedReservation(reservation);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (confirmedReservation) {
    return (
      <div className="container checkout-confirmed animate-fade-up">
        <div className="confirmed-card card">
          <div className="confirmed-badge">
            <CheckCircle2 size={36} />
          </div>
          <span className="badge badge-success">Reservation Confirmed</span>
          <h1>We’re expecting you, {confirmedReservation.guestDetails.fullName.split(' ')[0]}</h1>
          <p className="confirmed-ref">
            Confirmation Reference: <strong>{confirmedReservation.id}</strong>
          </p>

          <div className="confirmed-summary">
            <img src={confirmedReservation.hotelImage} alt={confirmedReservation.hotelName} />
            <div>
              <h3>{confirmedReservation.hotelName}</h3>
              <p>{confirmedReservation.hotelCity}</p>
              <p className="confirmed-room">{confirmedReservation.roomName}</p>
              <p>
                {formatDisplayDate(confirmedReservation.checkIn)} →{' '}
                {formatDisplayDate(confirmedReservation.checkOut)} ({confirmedReservation.nights}{' '}
                nights)
              </p>
              <p className="confirmed-total">
                Total: <strong>{formatPrice(confirmedReservation.totalAmount, currency)}</strong>
              </p>
            </div>
          </div>

          <div className="confirmed-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/bookings')}>
              View in My Trips
            </button>
            <Link to="/hotels" className="btn btn-outline">
              Explore More Stays
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page container">
      <Link to={`/hotels/${hotel.id}`} className="back-link">
        <ArrowLeft size={16} /> Back to {hotel.name}
      </Link>

      <div className="checkout-heading">
        <h1>Confirm and pay</h1>
        <p>Instant confirmation with transparent pricing and encrypted demo checkout.</p>
      </div>

      <div className="checkout-grid">
        <form className="checkout-form-col" onSubmit={handleConfirmBooking} noValidate>
          <section className="checkout-card card">
            <h2>1. Guest Details</h2>
            <div className="checkout-fields-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="guest-name">
                  Full Name
                </label>
                <input
                  id="guest-name"
                  className={`input ${errors.fullName ? 'input-error' : ''}`}
                  value={guestForm.fullName}
                  onChange={(e) => setGuestForm({ ...guestForm, fullName: e.target.value })}
                />
                {errors.fullName && <span className="error-text">{errors.fullName}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="guest-email">
                  Email Address
                </label>
                <input
                  id="guest-email"
                  type="email"
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  value={guestForm.email}
                  onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="guest-phone">
                  Phone Number
                </label>
                <input
                  id="guest-phone"
                  className={`input ${errors.phone ? 'input-error' : ''}`}
                  value={guestForm.phone}
                  onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="arrival-time">
                  Estimated Arrival
                </label>
                <select
                  id="arrival-time"
                  className="select"
                  value={guestForm.arrivalTime}
                  onChange={(e) => setGuestForm({ ...guestForm, arrivalTime: e.target.value })}
                >
                  <option value="14:00 - 15:00">14:00 - 15:00</option>
                  <option value="15:00 - 16:00">15:00 - 16:00</option>
                  <option value="16:00 - 18:00">16:00 - 18:00</option>
                  <option value="18:00 - 21:00">18:00 - 21:00</option>
                </select>
              </div>
            </div>

            <div className="field-group" style={{ marginTop: 14 }}>
              <label className="field-label" htmlFor="special-req">
                Special Requests (optional)
              </label>
              <textarea
                id="special-req"
                rows={2}
                className="textarea"
                placeholder="Late check-in, hypoallergenic pillows, airport transfer..."
                value={guestForm.specialRequests}
                onChange={(e) => setGuestForm({ ...guestForm, specialRequests: e.target.value })}
              />
            </div>
          </section>

          <section className="checkout-card card">
            <h2>2. Payment Method</h2>
            <div className="payment-methods">
              <button
                type="button"
                className={`pay-tab ${paymentType === 'card' ? 'active' : ''}`}
                onClick={() => setPaymentType('card')}
              >
                <CreditCard size={16} /> Credit / Debit Card
              </button>
              <button
                type="button"
                className={`pay-tab ${paymentType === 'wallet' ? 'active' : ''}`}
                onClick={() => setPaymentType('wallet')}
              >
                Digital Wallet
              </button>
              {hotel.freeCancellation && (
                <button
                  type="button"
                  className={`pay-tab ${paymentType === 'property' ? 'active' : ''}`}
                  onClick={() => setPaymentType('property')}
                >
                  Pay at Property
                </button>
              )}
            </div>

            {paymentType === 'card' ? (
              <div className="card-inputs-grid">
                <div className="field-group card-number-col">
                  <label className="field-label" htmlFor="card-num">
                    Card Number (Demo)
                  </label>
                  <input
                    id="card-num"
                    className={`input ${errors.cardNumber ? 'input-error' : ''}`}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                  {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="card-exp">
                    Expiry
                  </label>
                  <input
                    id="card-exp"
                    className={`input ${errors.cardExpiry ? 'input-error' : ''}`}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="card-cvc">
                    CVC
                  </label>
                  <input
                    id="card-cvc"
                    className={`input ${errors.cardCvc ? 'input-error' : ''}`}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <p className="payment-alt-note">
                {paymentType === 'wallet'
                  ? 'Express digital wallet authorization will simulate on confirmation.'
                  : 'No prepayment charged today — settle directly at check-in.'}
              </p>
            )}
          </section>

          <button type="submit" className="btn btn-primary btn-lg confirm-pay-btn">
            <Lock size={16} />
            Confirm Reservation · {formatPrice(totalAmount, currency)}
          </button>
        </form>

        {/* Right Summary Sidebar */}
        <aside className="checkout-summary-col">
          <div className="summary-card card">
            <div className="summary-hotel-row">
              <img src={hotel.images[0]} alt={hotel.name} />
              <div>
                <span className="summary-type">{hotel.propertyType}</span>
                <h3>{hotel.name}</h3>
                <p>
                  {hotel.city}, {hotel.country}
                </p>
              </div>
            </div>

            <div className="summary-meta">
              <div>
                <span>Dates</span>
                <strong>
                  {formatDisplayDate(searchDates.checkIn)} –{' '}
                  {formatDisplayDate(searchDates.checkOut)}
                </strong>
              </div>
              <div>
                <span>Suite</span>
                <strong>{room.name}</strong>
              </div>
              <div>
                <span>Guests & Rooms</span>
                <strong>
                  {searchDates.guests} Guests · {searchDates.roomsCount}{' '}
                  {searchDates.roomsCount === 1 ? 'Room' : 'Rooms'}
                </strong>
              </div>
            </div>

            {/* Promo Code Form */}
            <form className="promo-form" onSubmit={handleApplyPromo}>
              <div className="promo-input-wrap">
                <Tag size={14} />
                <input
                  type="text"
                  placeholder="Promo code (WELCOME15)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  aria-label="Promo code"
                />
                {draftBooking.promoCode && (
                  <button
                    type="button"
                    aria-label="Remove promo code"
                    onClick={() => {
                      dispatch(clearPromoCode());
                      setPromoInput('');
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <button type="submit" className="btn btn-outline btn-sm">
                Apply
              </button>
            </form>

            <div className="summary-price-rows">
              <div>
                <span>
                  {formatPrice(room.pricePerNight, currency)} × {nights}{' '}
                  {nights === 1 ? 'night' : 'nights'}
                </span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <div>
                <span>Taxes & tourism levy</span>
                <span>{formatPrice(taxes, currency)}</span>
              </div>
              <div>
                <span>Concierge service fee</span>
                <span>{formatPrice(serviceFee, currency)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="discount-row">
                  <span>Promo ({draftBooking.promoCode})</span>
                  <span>-{formatPrice(discountAmount, currency)}</span>
                </div>
              )}
              <div className="summary-total-row">
                <strong>Total ({currency})</strong>
                <strong>{formatPrice(totalAmount, currency)}</strong>
              </div>
            </div>

            {hotel.freeCancellation && (
              <div className="summary-shield">
                <ShieldCheck size={16} />
                <span>Free cancellation up to 48 hours before check-in.</span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
