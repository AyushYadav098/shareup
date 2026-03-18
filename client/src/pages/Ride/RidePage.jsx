import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import './RidePage.css';

export default function RidePage() {
  const navigate = useNavigate();
  return (
    <div className="ride-landing">
      <Header />
      <main className="ride-landing-main">
        <div className="ride-landing-hero">
          <div className="ride-landing-icon">🏍️</div>
          <h1 className="ride-landing-title">Ride Share</h1>
          <p className="ride-landing-sub">
            Find a ride to your destination or reserve a vehicle<br />
            — connect with your college community on the go.
          </p>
        </div>

        <div className="ride-options">
          {/* Book a Ride */}
          <div className="ride-option-card" onClick={() => navigate('/ride/book')}>
            <div className="ride-option-glow" style={{ background: '#9C27B022' }} />
            <div className="ride-option-emoji">🚗</div>
            <h2 className="ride-option-title">Book a Ride</h2>
            <p className="ride-option-desc">
              Find available rides, share your journey, or post a ride request.
              Connect with fellow students heading the same way.
            </p>
            <ul className="ride-option-features">
              <li>✓ Browse available rides</li>
              <li>✓ Offer a ride to others</li>
              <li>✓ Request a ride</li>
            </ul>
            <button className="ride-option-btn" style={{ borderColor:'#9C27B0', color:'#9C27B0' }}>
              Find a Ride →
            </button>
          </div>

          {/* Reserve Vehicle */}
          <div className="ride-option-card" onClick={() => navigate('/ride/reserve')}>
            <div className="ride-option-glow" style={{ background: '#2196F322' }} />
            <div className="ride-option-emoji">🛵</div>
            <h2 className="ride-option-title">Reserve a Vehicle</h2>
            <p className="ride-option-desc">
              Rent a bike, scooter, or car by the hour from fellow students.
              List your own vehicle and earn while you're not using it.
            </p>
            <ul className="ride-option-features">
              <li>✓ Hourly vehicle rentals</li>
              <li>✓ Multiple vehicle types</li>
              <li>✓ List your own vehicle</li>
            </ul>
            <button className="ride-option-btn" style={{ borderColor:'#2196F3', color:'#2196F3' }}>
              Reserve Now →
            </button>
          </div>
        </div>

        <button className="ride-back-btn" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
      </main>
    </div>
  );
}