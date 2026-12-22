import { useCallback, useEffect, useRef } from 'react';
import './fx.css';

/**
 * A photo printed as halftone dots, like a magazine. Move the cursor over it and a
 * lens opens that shows the real photo underneath (tap toggles it on touch screens).
 * The dots are drawn on a canvas that copies the image's own object-fit / object-position,
 * so it works for cropped frames and for cut-out PNGs alike.
 *
 *   paper: colour behind the dots (filled only where the photo has pixels)
 *   ink:   dot colour
 *   cell:  dot spacing in CSS px
 *   light: true = dots grow with brightness (light dots on a dark print)
 */
export default function Halftone({
  src,
  alt,
  className = '',
  imgClassName = '',
  paper = '#efe6d6',
  ink = '#1c1415',
  cell = 6,
  light = false,
  lens = 95,
  loading = 'lazy',
  style,
}) {
  const wrap = useRef(null);
  const img = useRef(null);
  const canvas = useRef(null);

  const draw = useCallback(() => {
    const el = img.current;
    const cv = canvas.current;
    if (!el || !cv || !el.complete || !el.naturalWidth) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // where the image actually sits inside its box (object-fit + object-position)
    const cs = getComputedStyle(el);
    const fit = cs.objectFit;
    const [px, py] = cs.objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v) === 0 ? 0 : 0.5));
    const iw = el.naturalWidth;
    const ih = el.naturalHeight;
    let dw = w;
    let dh = h;
    if (fit === 'cover' || fit === 'contain') {
      const s = fit === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
      dw = iw * s;
      dh = ih * s;
    }
    const dx = (w - dw) * px;
    const dy = (h - dh) * py;

    // 1 · the paper, cut to the photo's own silhouette
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(el, dx, dy, dw, dh);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';

    // 2 · sample the photo once per dot
    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / cell) + 1;
    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(el, dx / cell, dy / cell, dw / cell, dh / cell);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    // 3 · dots on an offset grid
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const i = (y * cols + x) * 4;
        const a = data[i + 3] / 255;
        if (a < 0.4) continue;
        const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        const amount = light ? lum : 1 - lum;
        const r = cell * 0.62 * Math.sqrt(Math.max(0, amount - 0.04));
        if (r < 0.35) continue;
        const cx = x * cell + (y % 2 ? cell / 2 : 0);
        const cy = y * cell;
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }, [paper, ink, cell, light]);

  useEffect(() => {
    const el = img.current;
    if (!el) return undefined;
    if (el.complete) draw();
    el.addEventListener('load', draw);
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    return () => {
      el.removeEventListener('load', draw);
      ro.disconnect();
    };
  }, [draw, src]);

  const move = (e) => {
    // the reels are scaled with a transform, so convert screen px back to the element's own px
    const el = wrap.current;
    const box = el.getBoundingClientRect();
    const k = box.width ? el.offsetWidth / box.width : 1;
    el.style.setProperty('--ht-x', `${(e.clientX - box.left) * k}px`);
    el.style.setProperty('--ht-y', `${(e.clientY - box.top) * k}px`);
  };
  const toggle = () => wrap.current.classList.toggle('is-open');

  return (
    <span
      ref={wrap}
      className={`ht ${className}`}
      style={{ ...style, '--ht-lens': `${lens}px` }}
      onPointerMove={move}
      onClick={toggle}
    >
      <img ref={img} src={src} alt={alt} className={imgClassName} loading={loading} draggable="false" crossOrigin="anonymous" />
      <canvas ref={canvas} className="ht__dots" aria-hidden="true" />
    </span>
  );
}
