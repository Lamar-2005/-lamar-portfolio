import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import { channelOf, mediaUrl, useCategories, useProjects, yearOf } from '../../lib/projects';
import { playChannelSwitch, playTypeKey } from '../../lib/sound';
import './Projects.css';

/*
 * All projects · Channel Lamar.
 * The TV on top plays one project at a time (CH▲ CH▼, arrow keys, or SURF to flick
 * through on its own); the TV guide underneath lists everything, with search and
 * a channel filter (?ch=slug), all loaded from Supabase.
 */

const BARS = ['#efe6d6', '#d9c9b0', '#f2a7a0', '#b0121b', '#690e0e', '#8e7e64', '#2a2324'];

/** A project without a picture gets a type-only poster, like the ones on Home. */
function TypePoster({ title }) {
  return (
    <span className="typeposter" aria-hidden="true">
      <span className="typeposter__bars">
        {BARS.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </span>
      <b>{title.split(/[\s:]/)[0]}</b>
    </span>
  );
}

function Tv({ project, total, index }) {
  const img = project && mediaUrl(project.thumbnail_path);
  return (
    <div className="aptv">
      <div className="aptv__body">
        <div className="aptv__bezel">
          <div className="aptv__screen" key={project ? project.id : 'none'} aria-live="polite">
            {img ? <img className="aptv__picture" src={img} alt="" /> : project && <TypePoster title={project.title} />}
            <div className="aptv__lines" aria-hidden="true" />
            <div className="aptv__vignette" aria-hidden="true" />
            <div className="aptv__osd">
              <span>{project ? channelOf(project.category) : 'CH --'}</span>
              <span>
                {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
              </span>
            </div>
            {project && <p className="aptv__caption">{project.title}</p>}
            <div className="aptv__static" aria-hidden="true" />
          </div>
        </div>
        <div className="aptv__knobs" aria-hidden="true">
          <i />
          <i />
          <span>
            <b />
            ON
          </span>
        </div>
      </div>
      <div className="aptv__stand" aria-hidden="true" />
    </div>
  );
}

export default function Projects() {
  const { data: projects, status } = useProjects();
  const { data: categories } = useCategories();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [surf, setSurf] = useState(false);
  const heroRef = useRef(null);
  const first = useRef(true);

  const ch = params.get('ch') || 'all';
  const list = useMemo(() => projects || [], [projects]);

  // channel counts for the filter
  const counts = useMemo(() => {
    const m = {};
    list.forEach((p) => {
      const s = p.category?.slug;
      if (s) m[s] = (m[s] || 0) + 1;
    });
    return m;
  }, [list]);

  // what the guide shows: channel filter + search across title, summary, role, type and channel
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((p) => {
      if (ch !== 'all' && p.category?.slug !== ch) return false;
      if (!q) return true;
      return [p.title, p.summary, p.role, p.type?.name, p.category?.name, p.client?.name].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [list, ch, query]);

  const current = shown[index] || shown[0] || null;

  useEffect(() => setIndex(0), [ch, query]);

  // the click and static of a channel change
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (current) playChannelSwitch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  const step = useCallback((d) => setIndex((i) => (shown.length ? (i + d + shown.length) % shown.length : 0)), [shown.length]);

  // SURF: flick to the next channel every few seconds
  useEffect(() => {
    if (!surf) return undefined;
    const t = setInterval(() => step(1), 2600);
    return () => clearInterval(t);
  }, [surf, step]);

  // arrow keys change channel (not while typing in the search)
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  const tuneTo = (p) => {
    const i = shown.findIndex((x) => x.id === p.id);
    if (i >= 0) setIndex(i);
    setSurf(false);
    const top = heroRef.current?.getBoundingClientRect().top ?? 0;
    if (top < -100) window.scrollTo({ top: window.scrollY + top - 70, behavior: 'smooth' });
  };

  const pickChannel = (slug) => {
    playTypeKey();
    if (slug === 'all') params.delete('ch');
    else params.set('ch', slug);
    setParams(params, { replace: true });
  };

  const channelCount = Object.keys(counts).length;

  return (
    <div className="ap">
      <FilmHoles />

      {/* ---------- Now playing ---------- */}
      <section className="ap__hero" ref={heroRef} aria-labelledby="ap-title">
        <div className="ap__now">
          <Decrypt
            as="p"
            className="ap__eyebrow"
            text={status === 'ready' ? `ALL PROJECTS · ${list.length} SHOWS ON ${channelCount} CHANNELS` : 'ALL PROJECTS · CHANNEL LAMAR'}
          />
          <SplitFlap as="h1" id="ap-title" className="ap__title" text="Now playing" replay={false} />
          {current ? (
            <div className="ap__show" key={current.id}>
              <p className="ap__ch">
                {channelOf(current.category)} · {current.category?.name}
              </p>
              <h2 className="ap__name">{current.title}</h2>
              <p className="ap__tags">{[current.type?.name, yearOf(current.project_date), current.client?.name].filter(Boolean).join(' · ')}</p>
              <p className="ap__desc">{current.summary}</p>
              <div className="ap__actions">
                <Link className="ap-btn ap-btn--light" to={`/projects/${current.slug}`}>
                  ▶ Watch the full project
                </Link>
                <Link className="ap-btn ap-cinema" to="/cinema">
                  Enter the cinema <span aria-hidden="true">· 3D</span>
                </Link>
              </div>
            </div>
          ) : (
            <p className="ap__desc">
              {status === 'loading' && 'Warming up the set…'}
              {status === 'offline' && 'Off the air: the site isn’t connected to Supabase yet.'}
              {status === 'error' && 'The signal dropped. Check your connection and refresh.'}
              {status === 'ready' && 'Nothing on this channel matches. Try another search.'}
            </p>
          )}
        </div>

        <Tv project={current} total={shown.length} index={Math.min(index, Math.max(0, shown.length - 1))} />

        <div className="remote" role="group" aria-label="Remote control">
          <button type="button" className="remote__btn" onClick={() => { setSurf(false); step(1); }} aria-label="Next channel">
            CH ▲
          </button>
          <button type="button" className="remote__btn" onClick={() => { setSurf(false); step(-1); }} aria-label="Previous channel">
            CH ▼
          </button>
          <span className="remote__display" aria-hidden="true">
            {current ? channelOf(current.category).replace('CH ', '') : '--'}
          </span>
          <button type="button" className={`remote__btn remote__btn--surf ${surf ? 'is-on' : ''}`} aria-pressed={surf} onClick={() => setSurf((s) => !s)}>
            {surf ? 'STOP' : 'SURF'}
          </button>
          <span className="remote__brand">Lamar</span>
        </div>
      </section>

      {/* ---------- TV guide ---------- */}
      <section className="guide2" aria-labelledby="guide-title">
        <header className="guide2__head">
          <div>
            <SplitFlap as="h2" id="guide-title" className="guide2__title" text="TV guide" />
            <p className="guide2__sub">Tonight on Channel Lamar. Click a show to tune in.</p>
          </div>
          <label className="guide2__search">
            <span>SEARCH THE LISTINGS:</span>
            <input type="search" placeholder="try “research” or “website”" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </header>

        <div className="chips" role="group" aria-label="Filter by channel">
          <button type="button" className="chip" aria-pressed={ch === 'all'} onClick={() => pickChannel('all')}>
            All <span>{list.length}</span>
          </button>
          {(categories || []).map((c) => (
            <button
              key={c.slug}
              type="button"
              className="chip"
              aria-pressed={ch === c.slug}
              disabled={!counts[c.slug]}
              onClick={() => pickChannel(c.slug)}
              title={counts[c.slug] ? c.description : 'Coming soon on this channel'}
            >
              <em>{channelOf(c).replace('CH ', '')}</em> {c.name} <span>{counts[c.slug] || 'soon'}</span>
            </button>
          ))}
        </div>

        {shown.length > 0 ? (
          <ol className="listings" key={ch}>
            {shown.map((p, i) => {
              const img = mediaUrl(p.thumbnail_path);
              const onAir = current && current.id === p.id;
              return (
                <li key={p.id} className={`show ${onAir ? 'is-on-air' : ''}`} style={{ '--i': i }}>
                  <button type="button" className="show__tune" onClick={() => tuneTo(p)} onMouseEnter={playTypeKey} aria-label={`Tune in to ${p.title}`}>
                    <span className="show__thumb">
                      {img ? <img src={img} alt="" loading="lazy" /> : <TypePoster title={p.title} />}
                      <span className="show__ch">{channelOf(p.category)}</span>
                      {onAir && <span className="show__live">ON AIR</span>}
                    </span>
                  </button>
                  <div className="show__info">
                    <h3>{p.title}</h3>
                    <p>{p.summary}</p>
                    <div className="show__foot">
                      <span>{[p.category?.name, yearOf(p.project_date)].filter(Boolean).join(' · ')}</span>
                      <Link to={`/projects/${p.slug}`}>Watch →</Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          status === 'ready' && (
            <p className="guide2__empty">
              Nothing on air for “{query}”. <button type="button" onClick={() => { setQuery(''); pickChannel('all'); }}>Clear the search</button>
            </p>
          )
        )}
      </section>
    </div>
  );
}
