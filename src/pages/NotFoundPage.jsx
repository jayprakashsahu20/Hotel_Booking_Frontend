import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div
      className="container"
      style={{
        padding: '96px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '14px',
      }}
    >
      <span className="badge badge-warm">404</span>
      <h1 style={{ fontSize: '36px' }}>This destination isn’t on our map</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '420px' }}>
        The page you requested could not be found. Return to our curated stays to continue
        planning your trip.
      </p>
      <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
        <Link to="/" className="btn btn-outline">
          Back Home
        </Link>
        <Link to="/hotels" className="btn btn-primary">
          <Compass size={16} /> Explore Stays
        </Link>
      </div>
    </div>
  );
}
