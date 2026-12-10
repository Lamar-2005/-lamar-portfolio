import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { isSoundOn, setSoundOn } from '../../lib/sound';
import './Nav.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/cv', label: 'CV' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(isSoundOn);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav ${open ? 'is-open' : ''}`}>
      <NavLink to="/" className="nav__logo" aria-label="Lamar, home">
        LAMAR
      </NavLink>
      <button
        type="button"
        className={`nav__sound ${sound ? 'is-on' : ''}`}
        aria-pressed={sound}
        aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
        title={sound ? 'Sound on' : 'Sound off'}
        onClick={() => {
          setSoundOn(!sound);
          setSound(!sound);
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 8 H6 L10 4.5 V15.5 L6 12 H3 Z" fill="currentColor" />
          <path className="nav__wave nav__wave--1" d="M13 7.5 Q15 10 13 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path className="nav__wave nav__wave--2" d="M15.2 5.5 Q18.6 10 15.2 14.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path className="nav__mute" d="M13 7.5 L18 12.5 M18 7.5 L13 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        className="nav__toggle"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
      </button>
      <nav id="site-menu" className="nav__menu" aria-label="Main">
        <ul>
          {LINKS.map((l, i) => (
            <li key={l.to} style={{ '--i': i }}>
              <NavLink to={l.to} end={l.end} className="nav__link">
                <span className="nav__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
