import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import Halftone from '../../components/fx/Halftone';
import useInView, { prefersReducedMotion } from '../../components/fx/useInView';
import useContent from '../../lib/useContent';
import { useReel, useReelLayout, useReveal } from '../Home/useReel';
import PlayerBar from '../Home/PlayerBar';
import { ABOUT_CHAPTERS, CHAPTERS, ENDING, ON_RECORD, OPENING } from './data';
import './About.css';

/*
 * About · a short documentary in four chapters.
 * One continuous strip of film like Home: every scene runs edge to edge, separated only
 * by the thin black frame line, with a chapter card, a big picture and the story
 * typed out as subtitles. Pictures drift slower than the film as it pans (parallax).
 */
const WIDTHS = { open: 1040, carpet: 1560, coach: 1240, screen: 1560, label: 1240, record: 1120, end: 1100 };
const LINE = 8; // the black frame line between scenes
const FRAME_W = Object.values(WIDTHS).reduce((a, b) => a + b, 0) + LINE * (Object.keys(WIDTHS).length - 1);
const SECTION_IDS = ABOUT_CHAPTERS.map((c) => c.id);

/** Documentary subtitles: each line types out, holds, then gives way to the next. */
function Subtitles({ lines }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.6);
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen) return undefined;
    if (prefersReducedMotion()) {
      setI(lines.length - 1);
      setN(lines[lines.length - 1].length);
      return undefined;
    }
    let line = 0;
    let count = 0;
    let timer = 0;
    const tick = () => {
      count += 1;
      setI(line);
      setN(count);
      if (count < lines[line].length) {
        timer = setTimeout(tick, 28);
      } else if (line < lines.length - 1) {
        timer = setTimeout(() => {
          line += 1;
          count = 0;
          tick();
        }, 1700);
      }
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [seen, lines]);

  return (
    <p ref={ref} className="subs" aria-label={lines.join(' ')}>
      <span aria-hidden="true">
        {seen ? lines[i].slice(0, n) : ' '}
        {seen && n < lines[i].length && <i className="subs__caret" />}
      </span>
    </p>
  );
}

function ChapterCard({ ch, light }) {
  return (
    <header className={`card ${light ? 'card--light' : ''}`}>
      <Decrypt as="p" className="card__number" text={ch.number.toUpperCase()} />
      <SplitFlap as="h2" className="card__title" text={ch.title} />
      <Decrypt as="p" className="card__slug" text={ch.slug} />
    </header>
  );
}

/* ---------------- scenes ---------------- */

function Opening({ o }) {
  return (
    <section id="doc-open" className="scene open" style={{ '--w': WIDTHS.open }}>
      <Decrypt as="p" className="open__byline" text={o.byline.toUpperCase()} />
      <h1 className="open__title">
        <SplitFlap text={o.title} replay={false} />
      </h1>
      <p className="open__sub">{o.sub}</p>
      <ul className="open__meta">
        {o.meta.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <p className="open__hint" aria-hidden="true">
        scroll or drag to roll the film →
      </p>
    </section>
  );
}

function Carpet({ ch }) {
  return (
    <section id="doc-carpet" className="scene carpet" style={{ '--w': WIDTHS.carpet }}>
      <div className="carpet__photo parallax">
        <Halftone src={ch.photo.src} alt={ch.photo.alt} cell={7} light paper="#1a0507" ink="#efe6d6" lens={130} loading="eager" />
      </div>
      <ChapterCard ch={ch} />
      <Subtitles lines={ch.subtitles} />
    </section>
  );
}

function Coach({ ch }) {
  return (
    <section id="doc-coach" className="scene coach" style={{ '--w': WIDTHS.coach }}>
      <ChapterCard ch={ch} light />
      {/* a stopwatch whose hand sweeps as the film rolls past */}
      <svg className="coach__watch parallax" viewBox="0 0 400 440" aria-hidden="true">
        <rect x="178" y="6" width="44" height="26" rx="6" />
        <rect x="192" y="28" width="16" height="22" />
        <circle cx="200" cy="250" r="176" className="coach__rim" />
        <circle cx="200" cy="250" r="160" className="coach__face" />
        {Array.from({ length: 60 }, (_, k) => (
          <line
            key={k}
            x1="200"
            y1={k % 5 ? 98 : 92}
            x2="200"
            y2="108"
            transform={`rotate(${k * 6} 200 250)`}
            className={k % 5 ? 'coach__tick' : 'coach__tick coach__tick--big'}
          />
        ))}
        <g className="coach__hand">
          <line x1="200" y1="270" x2="200" y2="112" />
          <circle cx="200" cy="250" r="9" />
        </g>
      </svg>
      <p className="coach__line">{ch.line}</p>
      <Subtitles lines={ch.subtitles} />
    </section>
  );
}

function Screen({ ch }) {
  return (
    <section id="doc-screen" className="scene screen" style={{ '--w': WIDTHS.screen }}>
      <ChapterCard ch={ch} />
      <figure className="screen__monitor parallax">
        <div className="screen__glass">
          <img src={ch.shot.src} alt={ch.shot.alt} />
          <span className="screen__rec" aria-hidden="true">
            <i /> REC
          </span>
        </div>
        <figcaption>{ch.caption}</figcaption>
      </figure>
      <Subtitles lines={ch.subtitles} />
    </section>
  );
}

function Label({ ch }) {
  return (
    <section id="doc-label" className="scene label" style={{ '--w': WIDTHS.label }}>
      <ChapterCard ch={ch} />
      {/* a woven clothing label, stitched at both ends */}
      <div className="label__tag parallax" aria-hidden="true">
        <div className="label__ribbon">
          <span className="label__brand">{ch.tag.brand}</span>
          <span className="label__line">{ch.tag.line}</span>
        </div>
        <div className="label__care">
          {ch.tag.care.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      </div>
      <Subtitles lines={ch.subtitles} />
    </section>
  );
}

function OnRecord({ rows }) {
  return (
    <section id="doc-record" className="scene record" style={{ '--w': WIDTHS.record }}>
      <Decrypt as="p" className="record__kicker" text="ON THE RECORD" />
      <ul className="record__supers" data-reveal>
        {rows.map((r, i) => (
          <li key={r.name} className="super" style={{ '--i': i }}>
            <b>{r.name}</b>
            <span>{r.role}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Ending({ e }) {
  return (
    <section id="doc-end" className="scene end" style={{ '--w': WIDTHS.end }}>
      <SplitFlap as="h2" className="end__title" text={e.title} />
      <p className="end__text">{e.text}</p>
      <div className="end__actions">
        <Link className="btn btn--solid" to="/contact">Book a screening</Link>
        <Link className="btn" to="/cv">Read the CV</Link>
        <Link className="btn" to="/projects">See the work</Link>
      </div>
      <a className="end__email" href={`mailto:${e.email}`}>
        {e.email} <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}

/* ---------------- the film ---------------- */

export default function About() {
  const { content } = useContent('about', {});
  const opening = content.opening || OPENING;
  const ch = content.chapters || CHAPTERS;
  const record = content.onRecord || ON_RECORD;
  const ending = content.ending || ENDING;

  const isReel = useReelLayout();
  const { scrollerRef, scale, progress, active, goTo } = useReel(isReel, SECTION_IDS);
  useReveal(scrollerRef, [isReel]);

  // parallax: each scene knows where it is relative to the middle of the screen (-1 … 1)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || prefersReducedMotion()) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = isReel ? window.innerWidth / 2 : window.innerHeight / 2;
      const size = isReel ? window.innerWidth : window.innerHeight;
      scroller.querySelectorAll('.scene').forEach((s) => {
        const r = s.getBoundingClientRect();
        const center = isReel ? r.left + r.width / 2 : r.top + r.height / 2;
        s.style.setProperty('--p', Math.max(-1.5, Math.min(1.5, (center - mid) / size)).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isReel, scale, scrollerRef]);

  const stageStyle = isReel ? { width: FRAME_W * scale, height: 832 * scale } : undefined;
  const frameStyle = isReel ? { width: FRAME_W, transform: `scale(${scale})` } : undefined;

  return (
    <div className={`about ${isReel ? 'about--reel' : 'about--stack'}`}>
      <div className="about__scroller" ref={scrollerRef} tabIndex={-1}>
        <div className="about__stage" style={stageStyle}>
          <main className="about__frame weave" style={frameStyle}>
            <div className="about__holes about__holes--top" aria-hidden="true" />
            <div className="about__holes about__holes--bottom" aria-hidden="true" />
            <Opening o={opening} />
            <Carpet ch={ch.carpet} />
            <Coach ch={ch.coach} />
            <Screen ch={ch.screen} />
            <Label ch={ch.label} />
            <OnRecord rows={record} />
            <Ending e={ending} />
          </main>
        </div>
      </div>
      <PlayerBar
        progress={progress}
        active={active}
        onJump={goTo}
        scale={scale}
        isReel={isReel}
        chapters={ABOUT_CHAPTERS}
        label="Documentary chapters"
        alwaysDocked
      />
    </div>
  );
}
