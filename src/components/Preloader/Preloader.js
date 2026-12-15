import { useEffect, useRef, useState } from 'react';
import { playClap, playLeaderTick } from '../../lib/sound';
import './Preloader.css';

const TICKS = ['00:00:00', '00:00:14', '00:00:28', '00:00:42', '00:00:56', '00:01:10', '00:01:24'];

function today() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

/**
 * The whole screen is a clapperboard. It counts to 100 while the stick slowly closes,
 * then snaps shut (flash + ACTION!), and the two halves pull apart to reveal the page.
 */
export default function Preloader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState('load'); // load -> clap -> action -> exit
  const timers = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      onDone();
      return undefined;
    }
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    let value = 0;
    let lastTick = 0;
    const iv = setInterval(() => {
      value = Math.min(100, value + (value < 70 ? 1 + Math.random() * 3 : 0.6 + Math.random() * 1.6));
      setPct(value);
      // a soft tick every tenth, like a camera counting the reel up to speed
      if (Math.floor(value / 10) > lastTick) {
        lastTick = Math.floor(value / 10);
        playLeaderTick();
      }
      if (value >= 100) {
        clearInterval(iv);
        later(() => {
          setPhase('clap');
          playClap();
        }, 250);
        later(() => setPhase('action'), 370);
        later(() => setPhase('exit'), 1400);
        later(onDone, 2350);
      }
    }, 55);
    const all = timers.current;
    return () => {
      clearInterval(iv);
      all.forEach(clearTimeout);
    };
  }, [onDone]);

  const skip = () => {
    timers.current.forEach(clearTimeout);
    onDone();
  };

  const loading = phase === 'load';
  const angle = loading ? -24 + 24 * (pct / 100) : 0;
  const shown = String(Math.floor(pct)).padStart(2, '0');

  return (
    <div className={`clapper is-${phase}`} role="status" aria-live="polite" aria-label={`Loading ${shown} percent`}>
      <div className="clapper__shake">
        {/* red sky behind the open stick */}
        <div className="clapper__sky">
          <div className="clapper__light" aria-hidden="true" />
          <div className="clapper__status">
            <span>{loading ? 'ROLLING...' : 'SPEED!'}</span>
            <b>LAMAR SHEHAB EL DIN HAMED</b>
          </div>
          <ol className="clapper__ticks" aria-hidden="true">
            {TICKS.map((t, i) => (
              <li key={t} className={pct >= (i + 1) * (100 / TICKS.length) - 0.5 ? 'is-on' : ''}>{t}</li>
            ))}
          </ol>
        </div>

        {/* moving stick, hinged at the left edge */}
        <div className="clapper__stick" style={{ '--angle': `${angle}deg` }} aria-hidden="true">
          <span className="clapper__hinge" />
        </div>

        {/* fixed stick + slate fill the rest of the screen */}
        <div className="clapper__board">
          <div className="clapper__base-stick" aria-hidden="true" />
          <div className="clapper__slate">
            <div className="clapper__row clapper__row--prod">
              <span className="clapper__label">PRODUCTION</span>
              <span className="clapper__prod">Lamar · Portfolio</span>
            </div>
            <div className="clapper__row clapper__row--grid">
              <div className="clapper__cell"><span className="clapper__label">SCENE</span><b>01</b></div>
              <div className="clapper__cell"><span className="clapper__label">TAKE</span><b>{String(1 + Math.floor(pct / 12.5)).padStart(2, '0')}</b></div>
              <div className="clapper__cell"><span className="clapper__label">ROLL</span><b>A</b></div>
              <div className="clapper__cell clapper__cell--pct">
                <span className="clapper__label">LOADING</span>
                <b>{shown}<small>%</small></b>
              </div>
            </div>
            <div className="clapper__row clapper__row--foot">
              <div className="clapper__credits">
                <span>DIR. LAMAR</span>
                <span className="clapper__wide">EDIT. LAMAR</span>
                <span className="clapper__wide">LOCATION. CAIRO</span>
                <span>{today()}</span>
              </div>
              <div className="clapper__bar"><span style={{ width: `${pct}%` }} /></div>
            </div>
          </div>
        </div>

        {phase === 'action' && <span className="clapper__action">ACTION!</span>}
      </div>
      {phase === 'action' && <div className="clapper__flash" aria-hidden="true" />}
      <button type="button" className="clapper__skip" onClick={skip}>Skip intro</button>
    </div>
  );
}
