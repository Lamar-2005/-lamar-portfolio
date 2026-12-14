import { useEffect, useMemo, useRef } from 'react';
import { prefersReducedMotion } from './useInView';
import './fx.css';

/** One tile of film grain, made once in the browser (no image files). */
function makeGrain(size = 220) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = Math.random() < 0.5 ? 255 : 0;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

const SPECKS = [
  // dust and hairs, drawn in SVG path units (0..40)
  'M8 20 q4 -6 9 -1 t10 2',
  'M5 30 q10 -18 22 -14 q6 2 8 -6',
  'M18 18 l2 1 l-1 2 l-2 -1 z',
  'M10 10 q3 12 2 22',
];

/**
 * The whole site sits under a projector: moving grain, a soft flicker,
 * and now and then a speck of dust or a hair crossing the frame for a moment.
 */
export default function FilmGrain() {
  const grain = useMemo(() => (typeof document !== 'undefined' ? makeGrain() : ''), []);
  const dust = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let timer = 0;
    const tick = () => {
      const box = dust.current;
      if (box) {
        const n = Math.random() < 0.55 ? 1 : 2;
        let html = '';
        for (let i = 0; i < n; i += 1) {
          const d = SPECKS[Math.floor(Math.random() * SPECKS.length)];
          const x = Math.random() * 96;
          const y = Math.random() * 92;
          const s = 18 + Math.random() * 40;
          const r = Math.random() * 360;
          const dark = Math.random() < 0.7;
          html += `<svg viewBox="0 0 40 40" style="left:${x}vw;top:${y}vh;width:${s}px;height:${s}px;transform:rotate(${r}deg)"><path d="${d}" fill="none" stroke="${dark ? '#000' : '#fff'}" stroke-width="${dark ? 1.4 : 1}" stroke-linecap="round"/></svg>`;
        }
        box.innerHTML = html;
        setTimeout(() => {
          if (box) box.innerHTML = '';
        }, 70 + Math.random() * 60);
      }
      timer = setTimeout(tick, 500 + Math.random() * 1400);
    };
    timer = setTimeout(tick, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grain" aria-hidden="true">
      <div className="grain__noise" style={{ backgroundImage: `url(${grain})` }} />
      <div className="grain__flicker" />
      <div className="grain__dust" ref={dust} />
    </div>
  );
}
