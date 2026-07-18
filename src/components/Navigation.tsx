import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import './Navigation.scss';

const NAV_ITEMS = [
  { id: 'goals',      label: 'Goals' },
  { id: 'tasks',      label: 'Tasks' },
  { id: 'networking', label: 'Networking' },
  { id: 'notes',      label: 'Notes' },
];

const Navigation: React.FC = () => {
  const { activePage, setActivePage, profile } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = profile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const navigate = (page: string) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <>
      {/* ── Mobile top bar ─────────────────────────────── */}
      <div className="mobile-topbar">
        <button
          className="mobile-topbar__hamburger"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
        <div className="mobile-topbar__logo">
          <img src="/ibmlogo.png" alt="IBM" height="18" />
          <span>Internship Tracker</span>
        </div>
      </div>

      {/* ── Mobile overlay ─────────────────────────────── */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* ── Side nav ───────────────────────────────────── */}
      <nav className={`side-nav ${mobileOpen ? 'side-nav--open' : ''}`}>
        <div className="side-nav__header">
          <div className="side-nav__logo">
            <img
              src="/ibmlogo.png"
              alt="IBM"
              className="ibm-logo"
              width="52"
            />
            <div className="side-nav__logo-text">
              <span className="side-nav__product">Internship</span>
              <span className="side-nav__sub">Tracker</span>
            </div>
          </div>
        </div>

        <div className="side-nav__divider" />

        <ul className="side-nav__items">
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className="side-nav__item">
              <button
                className={`side-nav__link ${activePage === item.id ? 'side-nav__link--active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <span className="side-nav__label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="side-nav__footer">
          <button
            className={`side-nav__user-btn ${activePage === 'profile' ? 'side-nav__user-btn--active' : ''}`}
            onClick={() => navigate('profile')}
            title="View profile"
          >
            <div className="side-nav__avatar">
              {profile.photoUrl
                ? <img src={profile.photoUrl} alt={profile.name} />
                : initials}
            </div>
            <div className="side-nav__user-info">
              <span className="side-nav__user-name">{profile.name}</span>
              <span className="side-nav__user-role">{profile.role}</span>
            </div>
            <svg className="side-nav__user-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14">
              <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navigation;
