import { useEffect, useRef, useState } from 'react';
import './fx.css';

const TARGETS = 'a, button, [role="button"], label, summary, select, [data-cursor], .tool, .ht';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
const REEL = '.home__scroller, .about__scroller';

const pad = (n) => String(n).padStart(2, '0');

/**
 * A camera viewfinder for a cursor. Four brackets follow the mouse and snap around
 * whatever you can click, with a REC dot and a running timecode beside them.
 * Over the sideways reels it says DRAG; over text fields the normal text cursor comes back.
 * Only on devices with a real mouse.
 */
export default function Viewfinder() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const root = useRef(null);
  const frame = useRef(null);
  const label = useRef(null);
  const time = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add('has-vf');

    const mouse = { x: -100, y: -100 };
    const box = { x: -100, y: -100, w: 34, h: 34 };
    let target = null;
    let mode = 'idle';
    let raf = 0;
    const born = performance.now();

    const setMode = (m, text) => {
      if (m === mode) return;
      mode = m;
      root.current.dataset.mode = m;
      if (text) label.current.textContent = text;
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      root.current.classList.add('is-live');
    };
    const onOver = (e) => {
      const el = e.target;
      if (el.closest(TEXT)) {
        target = null;
        setMode('text');
        return;
      }
      const hit = el.closest(TARGETS);
      if (hit) {
        target = hit;
        mode = '';
        setMode('target', hit.matches('.ht') ? 'LOOK' : 'PLAY');
        return;
      }
      target = null;
      if (el.closest(REEL)) setMode('reel', 'DRAG ⟷');
      else setMode('idle', 'REC');
    };
    const onLeave = () => root.current.classList.remove('is-live');
    const onDown = () => root.current.classList.add('is-down');
    const onUp = () => root.current.classList.remove('is-down');

    const loop = (now) => {
      let tx;
      let ty;
      let tw;
      let th;
      if (target && target.isConnected) {
        const r = target.getBoundingClientRect();
        tx = r.left - 6;
        ty = r.top - 6;
        tw = r.width + 12;
        th = r.height + 12;
      } else {
        const s = mode === 'reel' ? 54 : 34;
        tx = mouse.x - s / 2;
        ty = mouse.y - s / 2;
        tw = s;
        th = s;
      }
      const k = target ? 0.22 : 0.35;
      box.x += (tx - box.x) * k;
      box.y += (ty - box.y) * k;
      box.w += (tw - box.w) * k;
      box.h += (th - box.h) * k;
      frame.current.style.transform = `translate(${box.x}px, ${box.y}px)`;
      root.current.classList.toggle('tag-below', box.y < 26);
      frame.current.style.width = `${box.w}px`;
      frame.current.style.height = `${box.h}px`;
      root.current.style.setProperty('--mx', `${mouse.x}px`);
      root.current.style.setProperty('--my', `${mouse.y}px`);

      // HH:MM:SS:FF at 24 frames a second, since the page opened
      const t = (now - born) / 1000;
      time.current.textContent = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(Math.floor(t) % 60)}:${pad(Math.floor((t % 1) * 24))}`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-vf');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="vf" ref={root} data-mode="idle" aria-hidden="true">
      <div className="vf__frame" ref={frame}>
        <i className="vf__c vf__c--tl" />
        <i className="vf__c vf__c--tr" />
        <i className="vf__c vf__c--bl" />
        <i className="vf__c vf__c--br" />
        <span className="vf__tag">
          <b className="vf__rec" />
          <span ref={label}>REC</span>
          <span className="vf__time" ref={time}>00:00:00:00</span>
        </span>
      </div>
      <span className="vf__dot" />
    </div>
  );
}
