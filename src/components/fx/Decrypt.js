import { useCallback, useEffect, useRef } from 'react';
import useInView, { prefersReducedMotion } from './useInView';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01';

/**
 * Small labels (VT323 / Anton) scramble through signal glyphs and resolve
 * left to right, like a TV tuning in. Hover replays it.
 */
export default function Decrypt({ text, as: Tag = 'span', className = '', speed = 28, replay = true, trigger, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref, 0.5);
  // `trigger` lets a parent decide when to play (e.g. when a magazine page turns into view)
  const seen = trigger === undefined ? inView : trigger;
  const raf = useRef(0);

  const play = useCallback(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const total = text.length;
    const tick = (now) => {
      const frame = Math.floor((now - start) / speed);
      const solved = Math.max(0, Math.floor((frame - 4) / 1.4));
      let out = '';
      for (let i = 0; i < total; i += 1) {
        const c = text[i];
        if (i < solved || c === ' ' || c === '·') out += c;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (solved < total) raf.current = requestAnimationFrame(tick);
      else el.textContent = text;
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, speed]);

  useEffect(() => {
    if (seen) play();
  }, [seen, play]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <Tag ref={ref} className={`decrypt ${className}`} aria-label={text} onMouseEnter={replay ? play : undefined} {...rest}>
      {text}
    </Tag>
  );
}
