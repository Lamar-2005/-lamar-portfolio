import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import Halftone from '../../components/fx/Halftone';
import useInView from '../../components/fx/useInView';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import useCv from '../../lib/useCv';
import { playLeaderTick, playSlideClick, playTypeKey } from '../../lib/sound';
import { PROFILE, ENTRIES, TOOLS, CODE, LANGUAGES, LINKS } from './cvData';
import './CV.css';

const PDF = `${process.env.PUBLIC_URL}/cv/Lamar-Shehab-CV.pdf`;

/* CV as the end credits of a film: role on the left of the gutter, name on the right. */
const SECTIONS = [
  { kind: 'experience', heading: 'Worked on', label: 'Experience' },
  { kind: 'education', heading: 'Trained at', label: 'Education' },
  { kind: 'achievement', heading: 'On the record', label: 'Achievements' },
];

const yr = (d) => (d ? Number(String(d).slice(0, 4)) : null);
const mo = (d) => (d ? Number(String(d).slice(5, 7)) : null);

/** "2023 – 2027", "2024 – now", "Summer 2025", "2019" */
export function when(e) {
  const s = yr(e.start_date);
  const f = yr(e.end_date);
  if (s && f && s === f) return mo(e.start_date) >= 5 && mo(e.end_date) <= 9 ? `Summer ${s}` : `${s}`;
  if (s && f) return `${s} – ${f}`;
  if (s) return e.kind === 'experience' ? `${s} – now` : `${s}`;
  if (f) return `${f}`;
  return '';
}

const newestFirst = (a, b) => (yr(b.start_date || b.end_date) || 0) - (yr(a.start_date || a.end_date) || 0);

function Credit({ entry }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.6);
  return (
    <li ref={ref} className={`cvline ${seen ? 'is-in' : ''}`} onMouseEnter={playTypeKey}>
      <span className="cvline__role">
        {entry.title}
        {when(entry) && <small>{when(entry)}</small>}
      </span>
      <span className="cvline__name">
        {entry.organisation || ' '}
        {entry.description && <small>{entry.description}</small>}
      </span>
    </li>
  );
}

/* The paper version: a plain, left-aligned CV that recruiters can scan. */
function PrintCV({ profile, entries, tools, links }) {
  return (
    <div className="pcv" aria-hidden="true">
      <header className="pcv__head">
        <img className="pcv__photo" src={`${process.env.PUBLIC_URL}/images/lamar-portrait.png`} alt="" />
        <div>
          <h1 className="pcv__name">{profile.full_name}</h1>
          <p className="pcv__title">{profile.title}</p>
          <p className="pcv__contact">
            {[profile.email, profile.city, ...links.map((l) => l.url.replace(/^https?:\/\/(www\.)?/, ''))].join('   ·   ')}
          </p>
        </div>
      </header>
      <p className="pcv__bio">{profile.bio}</p>
      {SECTIONS.map(({ kind, label }) => {
        const list = entries.filter((e) => e.kind === kind).sort(newestFirst);
        if (!list.length) return null;
        return (
          <section key={kind} className="pcv__sec">
            <h2>{label}</h2>
            {list.map((e) => (
              <div key={`${e.title}-${e.organisation}`} className="pcv__row">
                <span className="pcv__when">{when(e)}</span>
                <div>
                  <p className="pcv__what">
                    <strong>{e.title}</strong>
                    {e.organisation && <span> · {e.organisation}</span>}
                  </p>
                  {e.description && <p className="pcv__desc">{e.description}</p>}
                </div>
              </div>
            ))}
          </section>
        );
      })}
      <section className="pcv__sec">
        <h2>Skills</h2>
        <div className="pcv__row">
          <span className="pcv__when">Tools</span>
          <p className="pcv__desc">{tools.join(', ')}</p>
        </div>
        <div className="pcv__row">
          <span className="pcv__when">Code</span>
          <p className="pcv__desc">{CODE.join(', ')}</p>
        </div>
        <div className="pcv__row">
          <span className="pcv__when">Languages</span>
          <p className="pcv__desc">{LANGUAGES.join(', ')}</p>
        </div>
      </section>
    </div>
  );
}

function Block({ heading, children }) {
  const ref = useRef(null);
  const seen = useInView(ref, 0.4);
  useEffect(() => {
    if (seen) playLeaderTick();
  }, [seen]);
  return (
    <section ref={ref} className={`roll__block ${seen ? 'is-in' : ''}`}>
      <h2 className="roll__heading">{heading}</h2>
      {children}
    </section>
  );
}

export default function CV() {
  const { profile, entries, tools, links } = useCv({ profile: PROFILE, entries: ENTRIES, tools: TOOLS, links: LINKS });

  useEffect(() => {
    document.title = 'CV · Lamar';
  }, []);

  const [first, ...rest] = profile.full_name.split(' ');
  const download = (
    <a className="cv__download" href={PDF} download="Lamar-Shehab-CV.pdf" onClick={playSlideClick}>
      <span aria-hidden="true">↓</span> Download the CV <small>PDF</small>
    </a>
  );

  return (
    <div className="cv">
      <PrintCV profile={profile} entries={entries} tools={tools} links={links} />
      <FilmHoles />

      {/* title card */}
      <header className="cv__card">
        <Decrypt as="p" className="cv__eyebrow" text="THE CREDITS" />
        <figure className="cv__portrait">
          <Halftone src={`${process.env.PUBLIC_URL}/images/lamar-portrait.png`} alt="Portrait of Lamar Shehab" cell={5} loading="eager" />
        </figure>
        <p className="cv__starring">starring</p>
        <SplitFlap as="h1" className="cv__name" text={first} />
        <p className="cv__surname">{rest.join(' ')}</p>
        <p className="cv__title">{profile.title}</p>
        <p className="cv__bio">{profile.bio}</p>
        <p className="cv__meta">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <span>{profile.city}</span>
          {links.map((l) => (
            <a key={l.platform} href={l.url} target="_blank" rel="noreferrer">
              {l.platform} ↗
            </a>
          ))}
        </p>
        {download}
      </header>

      {/* the roll */}
      <div className="roll">
        {SECTIONS.map(({ kind, heading }) => {
          const list = entries.filter((e) => e.kind === kind).sort(newestFirst);
          if (!list.length) return null;
          return (
            <Block key={kind} heading={heading}>
              <ol className="roll__list">
                {list.map((e) => (
                  <Credit key={`${e.title}-${e.organisation}`} entry={e} />
                ))}
              </ol>
            </Block>
          );
        })}

        <Block heading="Equipment">
          <p className="roll__line">{tools.join('  ·  ')}</p>
          <p className="roll__line roll__line--small">Code: {CODE.join(', ')}</p>
        </Block>

        <Block heading="Languages">
          <p className="roll__line">{LANGUAGES.join('  ·  ')}</p>
        </Block>

        <footer className="cv__end">
          <p className="cv__theend">The end</p>
          <p className="cv__after">…of this reel. The next one could be yours.</p>
          <div className="cv__actions">
            {download}
            <Link className="cv__contact" to="/contact">
              Book a screening →
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
