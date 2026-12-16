import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import useInView from '../../components/fx/useInView';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import { mediaUrl, useProjects } from '../../lib/projects';
import { playSlideClick, playTypeKey } from '../../lib/sound';
import { ENDING, INTRO, ROLLS } from './data';
import './About.css';

/*
 * About · the contact sheets.
 * Each chapter of Lamar's life is a roll of film printed as a contact sheet:
 * black and white frames on a strip, the good ones circled in red grease pencil
 * with a note beside them. Hover a frame and it comes up in colour.
 * The last roll is printed from the work itself.
 */

// a slightly wobbly loop, the way a grease pencil circle never quite closes
const CIRCLE = 'M 52 8 C 82 4, 104 24, 101 54 C 98 86, 66 104, 38 98 C 10 92, -2 62, 6 36 C 12 16, 34 6, 60 10';
const CROSS = 'M 12 14 L 92 90 M 90 12 L 14 92';

const pad = (n) => String(n).padStart(2, '0');
const SCREEN_PICKS = ['cult', 'awg-brand-identity', 'lamar-smartwatch-os', 'edu-quest', 'susho', 'falcon-cpm'];

function Frame({ frame, index, roll, to }) {
  const body = (
    <>
      <span className="cs-frame__pic">
        <img src={frame.src} alt={frame.alt} loading="lazy" />
      </span>
      <span className="cs-frame__num" aria-hidden="true">
        {roll}
        {pad(index + 1)}A ▸
      </span>
      {frame.pick && (
        <svg className="cs-mark cs-mark--circle" viewBox="0 0 110 106" preserveAspectRatio="none" aria-hidden="true">
          <path d={CIRCLE} pathLength="1" />
        </svg>
      )}
      {frame.reject && (
        <svg className="cs-mark cs-mark--cross" viewBox="0 0 106 106" preserveAspectRatio="none" aria-hidden="true">
          <path d={CROSS} pathLength="1" />
        </svg>
      )}
      {frame.note && <span className="cs-note">{frame.note}</span>}
    </>
  );
  const cls = `cs-frame ${frame.pick ? 'is-pick' : ''} ${frame.wide ? 'is-wide' : ''}`;
  return (
    <li className={cls} style={{ '--i': index }} onMouseEnter={playTypeKey}>
      {to ? (
        <Link to={to} className="cs-frame__link" aria-label={`Open ${frame.alt}`}>
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}

function Roll({ roll, frames }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.25);
  useEffect(() => {
    if (seen) playSlideClick(); // the shutter, as the roll comes up on the light table
  }, [seen]);

  return (
    <section id={roll.id} ref={ref} className={`cs-roll ${seen ? 'is-in' : ''}`}>
      <header className="cs-roll__head">
        <p className="cs-roll__meta">
          <span>Roll {roll.roll}</span>
          <span>{roll.years}</span>
        </p>
        <SplitFlap as="h2" className="cs-roll__title" text={roll.title} trigger={seen} />
        <div className="cs-roll__text">
          {roll.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </header>

      <div className="cs-strip" aria-label={`Roll ${roll.roll} contact sheet`}>
        <p className="cs-strip__edge" aria-hidden="true">
          LAMAR 400 · ROLL {roll.roll} · {roll.title.replace('.', '').toUpperCase()}
        </p>
        <ol className="cs-strip__frames">
          {frames.map((f, i) => (
            <Frame key={f.src + i} frame={f} index={i} roll={roll.roll} to={f.to} />
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function About() {
  const { data: projects } = useProjects();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.title = 'About · Lamar';
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);

  // the last roll is printed from the work: six projects, the first three circled
  const workFrames = useMemo(() => {
    const list = (projects || []).filter((p) => p.thumbnail_path);
    const picks = [...SCREEN_PICKS.map((s) => list.find((p) => p.slug === s)).filter(Boolean), ...list.filter((p) => !SCREEN_PICKS.includes(p.slug))].slice(0, 6);
    return picks.map((p, i) => ({
      src: mediaUrl(p.thumbnail_path),
      alt: p.title,
      to: `/projects/${p.slug}`,
      wide: true,
      pick: i < 3,
      note: i < 3 ? p.title : undefined,
    }));
  }, [projects]);

  return (
    <div className={`cs ${ready ? 'is-ready' : ''}`}>
      <FilmHoles />

      <header className="cs-intro">
        <p className="cs-intro__eyebrow">{INTRO.eyebrow}</p>
        <div className="cs-intro__row">
          <SplitFlap as="h1" className="cs-intro__title" text={INTRO.title} replay={false} />
          <figure className="cs-intro__portrait">
            <img src={INTRO.portrait.src} alt={INTRO.portrait.alt} />
            <figcaption>00A ▸</figcaption>
          </figure>
        </div>
        <div className="cs-intro__lines">
          {INTRO.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <p className="cs-intro__hint" aria-hidden="true">
          Scroll down the light table ↓
        </p>
      </header>

      {ROLLS.map((r) => (
        <Roll key={r.id} roll={r} frames={r.projects ? workFrames : r.frames} />
      ))}

      <section className="cs-end">
        <SplitFlap as="h2" className="cs-end__title" text={ENDING.title} />
        <p className="cs-end__text">{ENDING.text}</p>
        <div className="cs-end__actions">
          <Link className="cs-btn cs-btn--solid" to="/contact">
            Work with me
          </Link>
          <a className="cs-btn" href={`${process.env.PUBLIC_URL}/cv/Lamar-Shehab-CV.pdf`} download="Lamar-Shehab-CV.pdf">
            Download CV ↓
          </a>
          <Link className="cs-btn" to="/projects">
            See the work
          </Link>
        </div>
        <a className="cs-end__email" href={`mailto:${ENDING.email}`}>
          {ENDING.email}
        </a>
      </section>
    </div>
  );
}
