import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowRight, Sparkles } from 'lucide-react';
import { pushToast } from '../store/slices/uiSlice';
import './Footer.css';

export default function Footer() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    dispatch(
      pushToast({
        message: 'Subscribed! Use code WELCOME15 at checkout for 15% off.',
        type: 'success',
      })
    );
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <Sparkles size={18} />
            <span>Aurelia Stays</span>
          </div>
          <p>
            A curated collection of architectural hotels, coastal sanctuaries, and mountain lodges
            crafted for unhurried travel.
          </p>
          <div className="promo-callout">
            <span>Member Codes:</span>
            <code>WELCOME15</code>
            <code>LUXURY20</code>
          </div>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li>
              <Link to="/hotels">All Properties</Link>
            </li>
            <li>
              <Link to="/hotels?q=Amalfi">Amalfi Coast</Link>
            </li>
            <li>
              <Link to="/hotels?q=Kyoto">Kyoto Ryokans</Link>
            </li>
            <li>
              <Link to="/hotels?q=Maldives">Maldives Villas</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Guest Care</h4>
          <ul>
            <li>
              <Link to="/bookings">Manage Reservations</Link>
            </li>
            <li>
              <Link to="/bookings?tab=saved">Saved Wishlist</Link>
            </li>
            <li>
              <Link to="/hotels?freeCancel=true">Flexible Cancellation</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Seasonal Dispatch</h4>
          <p className="footer-subtext">Get private seasonal offers and new openings.</p>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email for newsletter"
              required
            />
            <button type="submit" aria-label="Subscribe">
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Aurelia Stays POC — Built with React, Redux Toolkit & Router</span>
        <span>Demo Reservation Platform</span>
      </div>
    </footer>
  );
}
