import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { playStaticBurst, startNoSignalHum } from '../../lib/sound';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import './NotFound.css';

const TOP_BARS = ['#efe6d6', '#e9c77b', '#f2a7a0', '#b0121b', '#6e0f16', '#8a7a72', '#2a2324'];
const MID_BARS = ['#2a2324', '#1c1415', '#6e0f16', '#1c1415', '#f2a7a0', '#1c1415', '#efe6d6'];
const LOW_BARS = ['#3a070b', '#efe6d6', '#5c0b10', '#141011', '#0b0809', '#2a2324', '#141011'];

function TestPattern({ className }) {
  return (
    <div className={className} aria-hidden="true">
      <div className="no-signal__bars no-signal__bars--top">
        {TOP_BARS.map((c) => <span key={c} style={{ background: c }} />)}
      </div>
      <div className="no-signal__bars no-signal__bars--mid">
        {MID_BARS.map((c, i) => <span key={i} style={{ background: c }} />)}
      </div>
      <div className="no-signal__bars no-signal__bars--low">
        {LOW_BARS.map((c, i) => <span key={i} style={{ background: c }} />)}
      </div>
    </div>
  );
}

export default function NotFound() {
  const screenRef = useRef(null);
  const [burst, setBurst] = useState(0);
  const [hit, setHit] = useState(false);
  const [dots, setDots] = useState('');

  useEffect(() => {
    document.title = 'No signal · Lamar';
    const iv = setInterval(() => setDots((d) => (d.length >= 3 ? '' : `${d}.`)), 450);
    const stopHum = startNoSignalHum();
    return () => {
      clearInterval(iv);
      stopHum();
    };
  }, []);

  // The 404 splits into red and cream the faster the mouse moves.
  const onMove = (e) => {
    const el = screenRef.current;
    const speed = Math.min(1, Math.hypot(e.movementX, e.movementY) / 40);
    el.style.setProperty('--split', `${(speed * 0.06).toFixed(3)}em`);
    clearTimeout(el._calm);
    el._calm = setTimeout(() => el.style.setProperty('--split', '0em'), 120);
  };

  return (
    <div className="no-signal">
      <FilmHoles />

      <main
        ref={screenRef}
        className={`no-signal__screen ${hit ? 'is-hit' : ''}`}
        onMouseMove={onMove}
        onClick={(e) => {
          if (e.target.closest('a')) return;
          setBurst((b) => b + 1);
          setHit(true);
          setTimeout(() => setHit(false), 900);
          playStaticBurst();
        }}
      >
        <TestPattern className="no-signal__pattern" />
        {/* glitch: two torn slices of the pattern that jump sideways, plus a colour-split copy */}
        <TestPattern className="no-signal__pattern no-signal__glitch no-signal__glitch--a" />
        <TestPattern className="no-signal__pattern no-signal__glitch no-signal__glitch--b" />
        <TestPattern className="no-signal__pattern no-signal__split" />
        <div className="no-signal__roll" aria-hidden="true" />
        <div className="no-signal__scan" aria-hidden="true" />
        <div className="no-signal__noise" aria-hidden="true" />
        {burst > 0 && <div key={burst} className="no-signal__burst" aria-hidden="true" />}
        <div className="no-signal__vignette" aria-hidden="true" />

        <div className="no-signal__content">
          <span className="no-signal__tag">CH 404 · NO SIGNAL</span>
          <h1 className="no-signal__code" data-text="404">404</h1>
          <section className="no-signal__card" aria-labelledby="no-signal-title">
            <h2 id="no-signal-title" className="no-signal__title">We are experiencing technical difficulties</h2>
            <p className="no-signal__text">
              This channel isn&apos;t broadcasting. The page you&apos;re looking for was moved, or it never aired.
              Please stand by, or change the channel.
            </p>
            <p className="no-signal__search" aria-hidden="true">
              searching for signal<span>{dots}</span>
            </p>
            <div className="no-signal__actions">
              <Link to="/" className="no-signal__btn no-signal__btn--cream">Back to Home</Link>
              <Link to="/projects" className="no-signal__btn no-signal__btn--line">See all projects</Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
