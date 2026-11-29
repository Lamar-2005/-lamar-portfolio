import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PageTransition.css';

// What the leader announces for each page.
const TITLES = {
  '/': 'Home',
  '/projects': 'All projects',
  '/categories': 'Categories',
  '/about': 'About',
  '/cv': 'CV',
  '/contact': 'Contact',
  '/faq': 'FAQ',
  '/thank-you': 'Thank you',
};

function titleFor(pathname) {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith('/projects/')) return 'Now playing';
  if (pathname.startsWith('/categories/')) return 'Changing channel';
  return 'Lost reel';
}

const STEP = 400; // ms per number: 3 · 2 · 1

/**
 * A film countdown leader that plays between pages: sprockets roll down the sides,
 * the circle sweeps while it counts 3 · 2 · 1, then the leader slides off to the left.
 */
export default function PageTransition() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const timers = useRef([]);
  const [run, setRun] = useState(null); // { id, title, n, phase }

  // useLayoutEffect so the leader covers the screen before the new page paints.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    timers.current.forEach(clearTimeout);
    const id = Date.now();
    const title = titleFor(pathname);
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    setRun({ id, title, n: 3, phase: 'count' });
    later(() => setRun((r) => r && r.id === id && { ...r, n: 2 }), STEP);
    later(() => setRun((r) => r && r.id === id && { ...r, n: 1 }), STEP * 2);
    later(() => setRun((r) => r && r.id === id && { ...r, phase: 'out' }), STEP * 3);
    later(() => setRun((r) => (r && r.id === id ? null : r)), STEP * 3 + 650);
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!run) return null;

  const skip = () => {
    timers.current.forEach(clearTimeout);
    setRun(null);
  };

  return (
    <div className={`leader is-${run.phase}`} role="status" aria-live="polite">
      <span className="visually-hidden">Loading {run.title}</span>
      <div className="leader__side leader__side--left" aria-hidden="true" />
      <div className="leader__side leader__side--right" aria-hidden="true" />
      <div className="leader__flicker" aria-hidden="true" />
      <span className="leader__scratch leader__scratch--a" aria-hidden="true" />
      <span className="leader__scratch leader__scratch--b" aria-hidden="true" />

      <div className="leader__center" aria-hidden="true">
        <div className="leader__dial" key={`${run.id}-${run.n}`}>
          <div className="leader__sweep" />
          <div className="leader__ring" />
          <div className="leader__cross leader__cross--h" />
          <div className="leader__cross leader__cross--v" />
          <span className="leader__num">{run.n}</span>
        </div>
        <div className="leader__caption">
          <span className="leader__next">NEXT REEL</span>
          <span className="leader__title">{run.title}</span>
        </div>
      </div>

      <button type="button" className="leader__skip" onClick={skip}>Skip</button>
    </div>
  );
}
