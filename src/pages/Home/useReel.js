import { useCallback, useEffect, useRef, useState } from 'react';

export const FRAME_WIDTH = 7960; // Figma HOME frame
export const FRAME_HEIGHT = 832;

const REEL_QUERY = '(min-width: 900px) and (min-aspect-ratio: 1/1)';

/** True on landscape screens wide enough for the sideways film reel. */
export function useReelLayout() {
  const get = () => typeof window !== 'undefined' && window.matchMedia(REEL_QUERY).matches;
  const [isReel, setIsReel] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(REEL_QUERY);
    const onChange = () => setIsReel(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isReel;
}

/**
 * Drives the sideways reel: scales the 1:1 Figma frame to the window height,
 * turns the mouse wheel into smooth horizontal scrolling, supports drag and arrow keys,
 * and reports progress plus the section currently on screen.
 */
export function useReel(isReel, sectionIds, ready = true) {
  // `ready`: pages that show a loading screen first pass false until the reel is on the page,
  // so the wheel, drag and keys get attached to the real strip.
  const scrollerRef = useRef(null);
  const target = useRef(0);
  const raf = useRef(0);
  const [scale, setScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(sectionIds[0]);

  // Fit the frame's 832px height to the window.
  useEffect(() => {
    if (!isReel) return undefined;
    const fit = () => setScale(window.innerHeight / FRAME_HEIGHT);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [isReel]);

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const horizontal = isReel;
    const max = horizontal ? el.scrollWidth - el.clientWidth : document.documentElement.scrollHeight - window.innerHeight;
    const pos = horizontal ? el.scrollLeft : window.scrollY;
    setProgress(max > 0 ? Math.min(1, pos / max) : 0);

    let current = sectionIds[0];
    sectionIds.forEach((id) => {
      const s = document.getElementById(id);
      if (!s) return;
      const r = s.getBoundingClientRect();
      const edge = horizontal ? r.left : r.top;
      const size = horizontal ? window.innerWidth : window.innerHeight;
      if (edge < size * 0.5) current = id;
    });
    setActive(current);
  }, [isReel, sectionIds]);

  // Smooth wheel + drag + keys (reel mode only).
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !isReel) return undefined;
    target.current = el.scrollLeft;

    const glide = () => {
      const diff = target.current - el.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        el.scrollLeft = target.current;
        raf.current = 0;
        return;
      }
      el.scrollLeft += diff * 0.12;
      raf.current = requestAnimationFrame(glide);
    };
    const moveTo = (x) => {
      target.current = Math.max(0, Math.min(x, el.scrollWidth - el.clientWidth));
      if (!raf.current) raf.current = requestAnimationFrame(glide);
    };

    const onWheel = (e) => {
      if (e.ctrlKey) return; // keep pinch-zoom
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      moveTo(target.current + delta * 1.1);
    };

    let drag = null;
    const onDown = (e) => {
      if (e.button !== 0 || e.target.closest('a, button, input, textarea')) return;
      drag = { x: e.clientX, start: el.scrollLeft, moved: false };
      el.classList.add('is-grabbing');
    };
    const onMove = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) drag.moved = true;
      target.current = drag.start - dx;
      el.scrollLeft = target.current;
    };
    const onUp = () => {
      drag = null;
      el.classList.remove('is-grabbing');
    };

    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      const step = window.innerWidth * 0.6;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') moveTo(target.current + step);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') moveTo(target.current - step);
      else if (e.key === 'Home') moveTo(0);
      else if (e.key === 'End') moveTo(el.scrollWidth);
      else return;
      e.preventDefault();
    };

    // Keep the target in sync when scrolled by other means (scrollbar, focus).
    const onScroll = () => {
      if (!raf.current && !drag) target.current = el.scrollLeft;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [isReel, ready]);

  // Progress + active section.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        measure();
        ticking = false;
      });
    };
    measure();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, [measure, scale, ready]);

  const goTo = useCallback(
    (id) => {
      const s = document.getElementById(id);
      const el = scrollerRef.current;
      if (!s || !el) return;
      if (isReel) {
        const x = el.scrollLeft + s.getBoundingClientRect().left - 24 * scale;
        target.current = Math.max(0, Math.min(x, el.scrollWidth - el.clientWidth));
        el.scrollTo({ left: target.current, behavior: 'smooth' });
      } else {
        s.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [isReel, scale]
  );

  return { scrollerRef, scale, progress, active, goTo };
}

/** Adds `is-in` to elements with [data-reveal] the first time they come on screen. */
export function useReveal(rootRef, deps = []) {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.25 }
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
