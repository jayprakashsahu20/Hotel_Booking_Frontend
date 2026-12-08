import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bookmark,
  CalendarCheck,
  Compass,
  Globe,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CURRENCIES } from '../data/hotels';
import {
  pushToast,
  selectCurrency,
  selectGuestUser,
  selectSavedHotelIds,
  setCurrency,
  toggleSignIn,
} from '../store/slices/uiSlice';
import { selectAllBookings } from '../store/slices/bookingSlice';
import './Navbar.css';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currency = useSelector(selectCurrency);
  const savedIds = useSelector(selectSavedHotelIds);
  const bookings = useSelector(selectAllBookings);
  const guestUser = useSelector(selectGuestUser);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [memberName, setMemberName] = useState('Maya Lin');
  const [memberEmail, setMemberEmail] = useState('maya.lin@example.com');

  const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCurrencyChange = (e) => {
    const next = e.target.value;
    dispatch(setCurrency(next));
    dispatch(pushToast({ message: `Currency switched to ${next}`, type: 'info' }));
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) return;
    dispatch(toggleSignIn({ name: memberName.trim(), email: memberEmail.trim() }));
    dispatch(pushToast({ message: `Welcome back, ${memberName.trim()}`, type: 'success' }));
    setAuthModalOpen(false);
  };

  const handleSignOut = () => {
    dispatch(toggleSignIn());
    dispatch(pushToast({ message: 'Signed out of guest account', type: 'info' }));
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark">
              <Sparkles size={18} />
            </span>
            <span className="brand-text">
              <strong>Aurelia</strong>
              <span>STAYS</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/hotels" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Compass size={15} />
              Explore Stays
            </NavLink>
            <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CalendarCheck size={15} />
              My Trips
              {upcomingCount > 0 && <span className="nav-pill">{upcomingCount}</span>}
            </NavLink>
            <button
              type="button"
              className="nav-link nav-link-btn"
              onClick={() => navigate('/bookings?tab=saved')}
            >
              <Bookmark size={15} />
              Saved
              {savedIds.length > 0 && <span className="nav-pill warm">{savedIds.length}</span>}
            </button>
          </nav>

          <div className="header-actions">
            <label className="currency-picker" aria-label="Select currency">
              <Globe size={14} />
              <select value={currency} onChange={handleCurrencyChange}>
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>

            {guestUser.signedIn ? (
              <div className="member-chip">
                <User size={14} />
                <span className="member-name">{guestUser.name.split(' ')[0]}</span>
                <button
                  type="button"
                  className="icon-btn"
                  title="Sign out"
                  aria-label="Sign out"
                  onClick={handleSignOut}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => setAuthModalOpen(true)}
              >
                <LogIn size={14} />
                Sign In
              </button>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            <nav className="mobile-nav" aria-label="Mobile navigation">
              <NavLink to="/" end onClick={() => setMobileOpen(false)}>
                Home
              </NavLink>
              <NavLink to="/hotels" onClick={() => setMobileOpen(false)}>
                Explore Stays
              </NavLink>
              <NavLink to="/bookings" onClick={() => setMobileOpen(false)}>
                My Trips ({upcomingCount})
              </NavLink>
              <Link to="/bookings?tab=saved" onClick={() => setMobileOpen(false)}>
                Saved Stays ({savedIds.length})
              </Link>
            </nav>
          </div>
        )}
      </header>

      {authModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="signin-title">
          <div className="modal-card animate-fade-up">
            <div className="modal-header">
              <div>
                <h2 id="signin-title">Member Sign In</h2>
                <p>Access saved properties, member rates, and instant receipts.</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => setAuthModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSignInSubmit} className="modal-form">
              <div className="field-group">
                <label className="field-label" htmlFor="member-name">
                  Full Name
                </label>
                <input
                  id="member-name"
                  className="input"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="member-email">
                  Email Address
                </label>
                <input
                  id="member-email"
                  type="email"
                  className="input"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Continue as Member
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
