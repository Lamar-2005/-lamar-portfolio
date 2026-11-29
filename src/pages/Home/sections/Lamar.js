import { useRef } from 'react';
import { PORTRAIT, STILLS } from '../data';

export default function Lamar() {
  const ref = useRef(null);

  // The portrait leans a little toward the cursor.
  const onMove = (e) => {
    const box = ref.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    ref.current.style.setProperty('--tilt-x', x.toFixed(3));
    ref.current.style.setProperty('--tilt-y', y.toFixed(3));
  };
  const onLeave = () => {
    ref.current.style.setProperty('--tilt-x', 0);
    ref.current.style.setProperty('--tilt-y', 0);
  };

  return (
    <section className="lamar" aria-label="Lamar" ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="lamar__card" />
      <p className="lamar__name" aria-hidden="true" data-reveal>
        {'LAMAR'.split('').map((l, i) => (
          <span key={i} style={{ '--i': i }}>{l}</span>
        ))}
      </p>
      <div className="lamar__band">
        {STILLS.map((s, i) => (
          <figure key={s.src} className={`lamar__still lamar__still--${i + 1}`}>
            <img src={s.src} alt={s.alt} loading="lazy" />
          </figure>
        ))}
      </div>
      <img className="lamar__portrait" src={PORTRAIT} alt="Portrait of Lamar Shehab" />
    </section>
  );
}
