import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Nav.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/cv', label: 'CV' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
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
