import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <header className="app-header">
      {/* Logo */}
      <div className="header-logo" onClick={() => navigate('/dashboard')}>
        <div className="header-logo-icon">
          <svg viewBox="0 0 100 100" width="32" height="32">
            <defs><linearGradient id="hg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E8C96A" /><stop offset="100%" stopColor="#8B6914" /></linearGradient></defs>
            <circle cx="50" cy="50" r="44" fill="none" stroke="url(#hg)" strokeWidth="2" />
            <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="url(#hg)" strokeWidth="1" opacity="0.5" />
            <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="url(#hg)" strokeWidth="1" opacity="0.5" transform="rotate(60 50 50)" />
            <path d="M28 52 C32 46 40 44 46 48 L54 52 C60 56 68 54 72 48" fill="none" stroke="url(#hg)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <div className="header-brand">SHARE UP</div>
          <div className="header-sub">A Covalent Bond</div>
        </div>
      </div>

      {/* Profile */}
      <div className="header-profile" ref={ref}>
        <button className="profile-btn" onClick={() => setOpen(o => !o)}>
          <div className="profile-avatar">
            {user?.profilePic
              ? <img src={user.profilePic} alt={user.name} />
              : <span>{user?.name?.[0]}</span>}
          </div>
          <span className="profile-name">{user?.name?.split(' ')[0]}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: open ? 'rotate(180deg)' : 'none', transition:'0.2s' }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {open && (
          <div className="profile-dropdown">
            <div className="dropdown-header">
              <div className="dropdown-name">{user?.name}</div>
              <div className="dropdown-roll">{user?.rollNo}</div>
            </div>
            <div className="dropdown-divider" />
            <button className="dropdown-item" onClick={() => { navigate('/profile'); setOpen(false); }}>
              <span>👤</span> Profile
            </button>
            <button className="dropdown-item" onClick={() => { navigate('/help'); setOpen(false); }}>
              <span>❓</span> Help
            </button>
            <button className="dropdown-item" onClick={() => { navigate('/faq'); setOpen(false); }}>
              <span>📋</span> FAQ
            </button>
            <div className="dropdown-divider" />
            <button className="dropdown-item logout" onClick={handleLogout}>
              <span>↩</span> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}