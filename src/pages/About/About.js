import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import { mediaUrl, useProjects } from '../../lib/projects';
import { playLeaderBeep, playLeaderTick } from '../../lib/sound';
import { ENDING, INTRO, ROLLS } from './data';
import './About.css';

/*
 * About · the projector.
 * Lamar's life runs as one reel of film. Scrolling winds it through the gate:
 * the frame in the gate is thrown up on the screen, in colour, and every chapter
 * starts with a countdown leader. The last roll is printed from the work itself.
 */

const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SCREEN_PICKS = ['cult', 'awg-brand-identity', 'lamar-smartwatch-os', 'edu-quest', 'susho', 'falcon-cpm'];
const STEP_VH = 55; // how much scrolling moves the reel one frame

/** The reel: the portrait, then for every roll a leader and its frames. */
function buildReel(workFrames) {
  const reel = [{ kind: 'frame', roll: -1, src: INTRO.portrait.src, alt: INTRO.portrait.alt, note: 'Lamar Shehab', code: '00A' }];
  ROLLS.forEach((r, ri) => {
    reel.push({ kind: 'leader', roll: ri, code: `${r.roll}00` });
    const frames = r.projects ? workFrames : r.frames;
    frames.forEach((f, i) => reel.push({ kind: 'frame', roll: ri, ...f, code: `${r.roll}${pad(i + 1)}A` }));
  });
  return reel;
}

function Leader({ number, small }) {
  return (
    <span className={`cdl ${small ? 'cdl--small' : ''}`} aria-hidden="true">
      <span className="cdl__ring" />
      <span className="cdl__ring cdl__ring--in" />
      <span className="cdl__cross" />
      <span className="cdl__sweep" />
      <b>{number}</b>
    </span>
  );
}

export default function About() {
  const navigate = useNavigate();
  const { data: projects } = useProjects();
  const sectionRef = useRef(null);
  const stripRef = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    document.title = 'About · Lamar';
  }, []);

  const workFrames = useMemo(() => {
    const list = (projects || []).filter((p) => p.thumbnail_path);
    const picks = [...SCREEN_PICKS.map((s) => list.find((p) => p.slug === s)).filter(Boolean), ...list.filter((p) => !SCREEN_PICKS.includes(p.slug))].slice(0, 6);
    return picks.map((p) => ({ src: mediaUrl(p.thumbnail_path), alt: p.title, note: p.title, to: `/projects/${p.slug}`, wide: true }));
  }, [projects]);

  const reel = useMemo(() => buildReel(workFrames), [workFrames]);
  const leaderAt = useMemo(() => ROLLS.map((_, ri) => reel.findIndex((f) => f.kind === 'leader' && f.roll === ri)), [reel]);

  // scroll winds the reel: a float position drives the strip, the nearest frame is in the gate
  useEffect(() => {
    const section = sectionRef.current;
    const strip = stripRef.current;
    if (!section || !strip) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? clamp(-r.top / run, 0, 1) : 0;
      const raw = p * (reel.length - 1);
      // a projector moves film intermittently: each frame holds in the gate, then the next one snaps in
      const base = Math.floor(raw);
      const t = clamp((raw - base - 0.62) / 0.38, 0, 1);
      const f = Math.min(reel.length - 1, base + t * t * (3 - 2 * t));
      const sideways = window.matchMedia('(max-width: 860px)').matches;
      const cell = strip.firstElementChild;
      const pitch = cell ? (sideways ? cell.offsetWidth : cell.offsetHeight) + 14 : 180;
      strip.style.transform = sideways ? `translate3d(${-f * pitch}px, 0, 0)` : `translate3d(0, ${-f * pitch}px, 0)`;
      const i = Math.round(f);
      if (i !== activeRef.current) {
        activeRef.current = i;
        setActive(i);
        if (reel[i]?.kind === 'leader') playLeaderBeep();
        else playLeaderTick();
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reel]);

  /** Wind the reel to a frame. */
  const goTo = (i) => {
    const section = sectionRef.current;
    if (!section) return;
    const run = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (run * i) / (reel.length - 1) + 2, behavior: 'smooth' });
  };

  const cur = reel[clamp(active, 0, reel.length - 1)];
  const rollIndex = cur.roll;
  const roll = rollIndex >= 0 ? ROLLS[rollIndex] : null;

  return (
    <div className="ab">
      <FilmHoles />

      <header className="ab-intro">
        <p className="ab-intro__eyebrow">{INTRO.eyebrow}</p>
        <SplitFlap as="h1" className="ab-intro__title" text={INTRO.title} replay={false} />
        <p className="ab-intro__lede">{INTRO.lede}</p>
        <p className="ab-intro__text">{INTRO.body}</p>
        <nav className="ab-index" aria-label="The rolls">
          {ROLLS.map((r, ri) => (
            <button key={r.id} type="button" onClick={() => goTo(leaderAt[ri])}>
              <small>Roll {r.roll}</small>
              <b>{r.title}</b>
            </button>
          ))}
        </nav>
        <p className="ab-intro__hint" aria-hidden="true">
          Scroll to roll the film ↓
        </p>
      </header>

      <section ref={sectionRef} className="ab-reel" style={{ height: `calc(${(reel.length - 1) * STEP_VH}vh + 100vh)` }} aria-label="The reel">
        <div className="ab-stage">
          <div className="ab-story" key={rollIndex}>
            {roll ? (
              <>
                <p className="ab-story__meta">
                  <span>Roll {roll.roll}</span>
                  <span>{roll.years}</span>
                </p>
                <h2 className="ab-story__title">{roll.title}</h2>
                {roll.text.map((t) => (
                  <p key={t} className="ab-story__text">
                    {t}
                  </p>
                ))}
              </>
            ) : (
              <>
                <p className="ab-story__meta">
                  <span>Reel start</span>
                </p>
                <h2 className="ab-story__title">Lights down.</h2>
                <p className="ab-story__text">Four rolls, one life so far. Keep scrolling and the projector does the rest.</p>
              </>
            )}
          </div>

          <div className="ab-gate">
            <div className="ab-gate__window" aria-hidden="true" />
            <ol className="ab-strip" ref={stripRef}>
              {reel.map((f, i) => (
                <li key={`${f.code}-${i}`} className={`ab-cell ${i === active ? 'is-on' : ''} ${f.kind === 'leader' ? 'is-leader' : ''}`}>
                  <button type="button" onClick={() => goTo(i)} aria-label={f.kind === 'leader' ? `Roll ${ROLLS[f.roll].roll}: ${ROLLS[f.roll].title}` : f.alt}>
                    {f.kind === 'leader' ? <Leader number={ROLLS[f.roll].roll.replace(/^0/, '')} small /> : <img src={f.src} alt="" loading="lazy" />}
                  </button>
                  <span className="ab-cell__code">{f.code} ▸</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="ab-beam" aria-hidden="true" />
          <figure className={`ab-screen ${cur.to ? 'is-link' : ''}`} onClick={() => cur.to && navigate(cur.to)}>
            <div className="ab-screen__picture" key={active}>
              {cur.kind === 'leader' ? (
                <div className="ab-screen__leader">
                  <Leader number={roll.roll.replace(/^0/, '')} />
                  <span>{roll.title}</span>
                </div>
              ) : (
                <>
                  <img className="ab-screen__fill" src={cur.src} alt="" aria-hidden="true" />
                  <img className="ab-screen__img" src={cur.src} alt={cur.alt} />
                </>
              )}
            </div>
            <figcaption className="ab-screen__cap">
              <span>{cur.code}</span>
              <b>{cur.kind === 'leader' ? `Roll ${roll.roll} · ${roll.years}` : cur.note || cur.alt}</b>
              {cur.to && <em>Open the project →</em>}
            </figcaption>
          </figure>

          <p className="ab-counter" aria-hidden="true">
            {pad(active + 1)} / {pad(reel.length)}
          </p>
        </div>
      </section>

      <section className="ab-end">
        <Leader number="∞" small />
        <SplitFlap as="h2" className="ab-end__title" text={ENDING.title} />
        <p className="ab-end__text">{ENDING.text}</p>
        <div className="ab-end__actions">
          <Link className="ab-btn ab-btn--solid" to="/contact">
            Work with me
          </Link>
          <a className="ab-btn" href={`${process.env.PUBLIC_URL}/cv/Lamar-Shehab-CV.pdf`} download="Lamar-Shehab-CV.pdf">
            Download CV ↓
          </a>
          <Link className="ab-btn" to="/projects">
            See the work
          </Link>
        </div>
        <a className="ab-end__email" href={`mailto:${ENDING.email}`}>
          {ENDING.email}
        </a>
      </section>
    </div>
  );
}
