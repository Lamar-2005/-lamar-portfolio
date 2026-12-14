import { useEffect, useRef } from 'react';

const DURATION = 950; // ms

/**
 * The last frame of the leader sticks in the projector gate and burns through:
 * scorched edges, an orange glowing rim, a white-hot core, and the new page
 * showing through the holes as they melt open and join up.
 * Drawn on one canvas at screen resolution (no images, no libraries).
 */
export default function FilmBurn() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const w = window.innerWidth;
    const h = window.innerHeight;
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    const diag = Math.hypot(w, h);

    // three burns: one big near the middle, two that join it
    const rand = (a, b) => a + Math.random() * (b - a);
    const holes = [
      { x: w * rand(0.4, 0.6), y: h * rand(0.38, 0.6), delay: 0.08, max: diag * 0.95 },
      { x: w * rand(0.12, 0.3), y: h * rand(0.15, 0.85), delay: 0.22, max: diag * 0.55 },
      { x: w * rand(0.7, 0.9), y: h * rand(0.15, 0.85), delay: 0.3, max: diag * 0.55 },
    ].map((hole) => ({ ...hole, s: [rand(0, 6), rand(0, 6), rand(0, 6), rand(0, 6)] }));

    const shape = (hole, r, t, grow) => {
      ctx.moveTo(hole.x + r * grow, hole.y);
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 48) {
        const wobble =
          1 +
          0.2 * Math.sin(3 * a + hole.s[0] + t * 3) +
          0.12 * Math.sin(7 * a + hole.s[1] - t * 5) +
          0.07 * Math.sin(13 * a + hole.s[2] + t * 9) +
          0.04 * Math.sin(29 * a + hole.s[3]);
        const rr = r * wobble * grow;
        ctx.lineTo(hole.x + Math.cos(a) * rr, hole.y + Math.sin(a) * rr);
      }
    };
    const layer = (radii, t, grow, style, op) => {
      ctx.globalCompositeOperation = op;
      ctx.fillStyle = style;
      ctx.beginPath();
      holes.forEach((hole, i) => {
        if (radii[i] > 0) shape(hole, radii[i], t, grow);
      });
      ctx.fill();
    };

    let raf = 0;
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      // the frozen frame: black leader with a tiny jitter while it sticks
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#120d0e';
      ctx.fillRect(0, 0, w, h);
      if (t < 0.12) {
        ctx.fillStyle = `rgba(255, 240, 210, ${0.05 * Math.random()})`;
        ctx.fillRect(0, 0, w, h);
      }

      const radii = holes.map((hole) => {
        const k = Math.max(0, (t - hole.delay) / (1 - hole.delay));
        return hole.max * k * k * k; // slow catch, then it races
      });
      layer(radii, t, 1.45, 'rgba(70, 30, 12, 0.55)', 'source-atop'); // scorch
      layer(radii, t, 1.22, 'rgba(150, 52, 14, 0.85)', 'source-atop');
      layer(radii, t, 1.1, '#ff7a1a', 'source-atop'); // glowing rim
      layer(radii, t, 1.04, '#ffe6a6', 'source-atop'); // white-hot edge
      layer(radii, t, 1, '#000', 'destination-out'); // the hole

      if (t < 1) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="leader__burn" aria-hidden="true" />;
}
