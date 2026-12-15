import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { playChangeover, playLeaderBeep, playLeaderTick, startProjector } from '../../lib/sound';
import './PageTransition.css';

// What the leader announces for each page.
const TITLES = {
  '/': 'Home',
  '/projects': 'All projects',
  '/categories': 'Categories',
  '/about': 'About',
  '/cv': 'CV',
  '/cinema': 'The cinema',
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
 * the circle sweeps while it counts 3 · 2 · 1. On 2 and 1 a round cue mark blinks in the
 * top-right corner (the real signal a projectionist watches for to change reels), then the
 * lamp flares white and the new page flickers in.
 */
export default function PageTransition() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const timers = useRef([]);
  const prevPath = useRef(pathname);
  const stopSound = useRef(() => {});
  const [run, setRun] = useState(null); // { id, title, n, phase }

  // useLayoutEffect so the leader covers the screen before the new page paints.
  useLayoutEffect(() => {
    const from = prevPath.current;
    prevPath.current = pathname;
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // switching networks inside Categories is just a channel flick (the page does its own static)
    const section = (p) => p.split('/')[1];
    if (section(from) === 'categories' && section(pathname) === 'categories') return;

    timers.current.forEach(clearTimeout);
    stopSound.current();
    const id = Date.now();
    const title = titleFor(pathname);
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    // projector whirr under the whole leader, a clack on 3 and 2, the beep on 1
    stopSound.current = startProjector();
    playLeaderTick();
    setRun({ id, title, n: 3, phase: 'count' });
    later(() => {
      playLeaderTick();
      setRun((r) => r && r.id === id && { ...r, n: 2 });
    }, STEP);
    later(() => {
      playLeaderBeep();
      setRun((r) => r && r.id === id && { ...r, n: 1 });
    }, STEP * 2);
    later(() => {
      stopSound.current();
      stopSound.current = () => {};
      playChangeover();
      setRun((r) => r && r.id === id && { ...r, phase: 'out' });
    }, STEP * 3);
    later(() => setRun((r) => (r && r.id === id ? null : r)), STEP * 3 + 560);
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!run) return null;

  const skip = () => {
    timers.current.forEach(clearTimeout);
    stopSound.current();
    stopSound.current = () => {};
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

      {run.phase === 'count' && run.n <= 2 && <span className="leader__cue" key={`cue-${run.n}`} aria-hidden="true" />}
      {run.phase === 'out' && <span className="leader__flare" aria-hidden="true" />}
      <button type="button" className="leader__skip" onClick={skip}>Skip</button>
    </div>
  );
}
