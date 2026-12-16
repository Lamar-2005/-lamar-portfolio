import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Halftone from '../../../components/fx/Halftone';
import { PORTRAIT } from '../data';
import { useShowreel } from '../useLiveHome';

const clamp = (v) => Math.min(1, Math.max(0, v));
const span = (p, from, to) => clamp((p - from) / (to - from));

/**
 * Scroll-driven entrance, in three beats:
 * 1. the red photo strip is pulled out from behind the "Pick a reel" panel,
 * 2. LAMAR rises letter by letter,
 * 3. the portrait comes up on top.
 * It follows the scroll both ways, so scrolling back rewinds it.
 */
export default function Lamar() {
  const ref = useRef(null);
  const reel = useShowreel();

  useEffect(() => {
    const el = ref.current;
    const scroller = el.closest('.home__scroller');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      let p = 1;
      if (!reduce) {
        const r = el.getBoundingClientRect();
        const horizontal = scroller && scroller.scrollWidth > scroller.clientWidth + 4;
        p = horizontal
          ? clamp((window.innerWidth - r.left) / (window.innerWidth * 0.95))
          : clamp((window.innerHeight - r.top) / (window.innerHeight * 0.9));
      }
      el.style.setProperty('--pull', span(p, 0.05, 0.5).toFixed(3));
      el.style.setProperty('--name', span(p, 0.35, 0.75).toFixed(3));
      el.style.setProperty('--pop', span(p, 0.6, 0.95).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    scroller?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // The portrait and name lean a little toward the cursor.
  const onMove = (e) => {
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--tilt-x', ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
    ref.current.style.setProperty('--tilt-y', ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
  };
  const onLeave = () => {
    ref.current.style.setProperty('--tilt-x', 0);
    ref.current.style.setProperty('--tilt-y', 0);
  };

  return (
    <section className="lamar" aria-label="Lamar" ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="lamar__card" />
      <p className="lamar__name" aria-hidden="true">
        {'LAMAR'.split('').map((l, i) => (
          <span key={i} style={{ '--i': i }}>{l}</span>
        ))}
      </p>
      <div className="lamar__band">
        {/* four of the projects, in colour: click one to open it */}
        {reel.map((s, i) => (
          <Link key={s.slug} to={`/projects/${s.slug}`} className={`lamar__still lamar__still--${i + 1}`} style={{ '--i': i }}>
            {/* printed in black and white dots, like the photos were; the lens shows the real work */}
            <Halftone src={s.image} alt={s.title} className="lamar__ht" cell={5} />
            <span className="lamar__label">{s.title}</span>
          </Link>
        ))}
      </div>
      <img className="lamar__portrait" src={PORTRAIT} alt="Portrait of Lamar Shehab" />
    </section>
  );
}
