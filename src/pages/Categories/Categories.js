import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import { channelOf, mediaUrl, useCategories, useProjects, yearOf } from '../../lib/projects';
import { playChannelSwitch, playTypeKey } from '../../lib/sound';
import { networkOf } from './networks';
import './Categories.css';

/*
 * Categories · Channel Lamar's broadcast networks.
 * /categories          → every network as a card ("All networks")
 * /categories/:slug    → one network: its room, its shows, and what's up next
 * Switching networks flickers with static and the click of a channel change.
 */

const pad = (n) => String(n).padStart(2, '0');

/** The channel number, printed like a TV listings magazine: a big numeral in the channel's colour over a rule. */
function Badge({ num, color, size = 64 }) {
  return (
    <span className="badge" style={{ '--c': color, '--s': `${size}px` }}>
      <small>CH</small>
      <b>{pad(num)}</b>
    </span>
  );
}

function Thumb({ project, color }) {
  const img = mediaUrl(project.thumbnail_path);
  return (
    <span className="thumb" style={{ '--c': color }}>
      {img ? <img src={img} alt="" loading="lazy" /> : <b>{project.title.charAt(0)}</b>}
    </span>
  );
}

function ShowCard({ project, color, index }) {
  const img = mediaUrl(project.thumbnail_path);
  return (
    <Link to={`/projects/${project.slug}`} className="cshow" style={{ '--c': color, '--i': index }} onMouseEnter={playTypeKey}>
      <span className="cshow__img">
        {img ? <img src={img} alt="" loading="lazy" /> : <b className="cshow__glyph">{project.title.charAt(0)}</b>}
        <span className="cshow__ch">CH {pad(index + 1)}</span>
      </span>
      <span className="cshow__title">
        {project.title} <i>{yearOf(project.project_date)}</i>
      </span>
      <span className="cshow__desc">{project.summary}</span>
      <span className="cshow__cta">Watch the project →</span>
    </Link>
  );
}

export default function Categories() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: cats, status } = useCategories();
  const { data: projects } = useProjects();
  // each network change plays the static once; a new key restarts the one-shot animation
  const [flick, setFlick] = useState(0);
  const rowRef = useRef(null);
  const first = useRef(true);

  const byCat = useMemo(() => {
    const m = {};
    (projects || []).forEach((p) => {
      const s = p.category?.slug;
      if (s) (m[s] = m[s] || []).push(p);
    });
    return m;
  }, [projects]);

  const list = cats || [];
  const cur = slug ? list.find((c) => c.slug === slug) : null;
  const curIdx = cur ? list.indexOf(cur) : -1;
  // up next: the next network that actually has shows
  const next = cur ? list.slice(curIdx + 1).concat(list.slice(0, curIdx)).find((c) => (byCat[c.slug] || []).length) : null;

  // static + click on every network change
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setFlick((k) => k + 1);
    playChannelSwitch();
    if (rowRef.current) rowRef.current.scrollLeft = 0;
    return undefined;
  }, [slug]);

  const pick = (s) => navigate(s ? `/categories/${s}` : '/categories');
  const scrollRow = (d) => rowRef.current?.scrollBy({ left: d * rowRef.current.clientWidth * 0.8, behavior: 'smooth' });

  const total = (projects || []).length;
  const live = list.filter((c) => (byCat[c.slug] || []).length).length;
  const color = cur ? networkOf(cur.slug).color : '#b0121b';
  const ticker = cur
    ? `NOW ON NETWORK ${cur.screen_no}: ${cur.name.toUpperCase()}   ·   ${(byCat[cur.slug] || []).map((p, i) => `CH ${pad(i + 1)} ${p.title.toUpperCase()}`).join('   ·   ') || 'NEW SHOWS COMING SOON'}   ·   SWITCH NETWORKS ABOVE   ·   `
    : `${list.length} NETWORKS, ${total} SHOWS   ·   ${list.map((c) => `NETWORK ${c.screen_no} ${c.name.toUpperCase()}`).join('   ·   ')}   ·   PICK A NETWORK TO TUNE IN   ·   `;

  if (slug && status === 'ready' && !cur) {
    return (
      <div className="cat cat--missing">
        <FilmHoles />
        <p className="cat__eyebrow">SIGNAL LOST</p>
        <h1 className="cat__heading">No such network.</h1>
        <Link className="cat-btn" to="/categories">See all networks</Link>
      </div>
    );
  }

  return (
    <div className="cat" style={{ '--glow': `${color}33`, '--net': color }}>
      <FilmHoles />

      <header className="cat__head">
        <div>
          <Decrypt as="p" className="cat__eyebrow" text="CHANNEL LAMAR · BROADCAST NETWORKS" />
          <SplitFlap as="h1" className="cat__heading" key={cur ? cur.slug : 'all'} text={cur ? cur.name : 'Categories'} replay={false} />
        </div>
        <nav className="cat__tabs" aria-label="Networks">
          <button type="button" className="ctab" aria-pressed={!cur} onClick={() => pick(null)} style={{ '--c': '#efe6d6' }}>
            <span className="ctab__num">All</span> networks
          </button>
          {list.map((c) => (
            <button key={c.slug} type="button" className="ctab" aria-pressed={cur?.slug === c.slug} onClick={() => pick(c.slug)} style={{ '--c': networkOf(c.slug).color }}>
              <span className="ctab__num">{pad(c.screen_no)}</span> {c.name}
            </button>
          ))}
        </nav>
      </header>

      <main className="cat__screen">
        {flick > 0 && <div key={flick} className="cat__static" aria-hidden="true" />}

        {status === 'loading' && <p className="cat__note">Warming up the transmitters…</p>}
        {status === 'offline' && <p className="cat__note">Off the air: the site isn’t connected to Supabase yet.</p>}
        {status === 'error' && <p className="cat__note">The signal dropped. Check your connection and refresh.</p>}

        {/* ---------- all networks ---------- */}
        {!cur && status === 'ready' && (
          <div className="cat__row" ref={rowRef}>
            {list.map((c, i) => {
              const n = networkOf(c.slug);
              const shows = byCat[c.slug] || [];
              return (
                <button key={c.slug} type="button" className={`netcard ${shows.length ? '' : 'is-off'}`} style={{ '--c': n.color, '--i': i }} onClick={() => pick(c.slug)} onMouseEnter={playTypeKey}>
                  <span className="netcard__top">
                    <Badge num={c.screen_no} color={n.color} />
                    <span>
                      <small>{n.room}</small>
                      <b>{c.name}</b>
                    </span>
                  </span>
                  <span className="netcard__blurb">{c.description}</span>
                  <span className="netcard__thumbs">
                    {shows.length
                      ? shows.slice(0, 3).map((p) => <Thumb key={p.id} project={p} color={n.color} />)
                      : <span className="netcard__static">COMING SOON</span>}
                  </span>
                  <span className="netcard__tools">{n.tools.join(' · ')}</span>
                  <span className="netcard__foot">
                    <span>{shows.length ? `${shows.length} ${shows.length === 1 ? 'show' : 'shows'}` : 'Off air'}</span>
                    <span className="netcard__tune">Tune in →</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- one network ---------- */}
        {cur && status === 'ready' && (
          <>
            <div className="net__head">
              <Badge num={cur.screen_no} color={color} size={86} />
              <div>
                <p className="net__room">
                  {networkOf(cur.slug).room} · {channelOf(cur)}
                </p>
                <p className="net__blurb">{cur.description}</p>
                <p className="net__tools">{networkOf(cur.slug).tools.join(' · ')}</p>
              </div>
              <div className="net__arrows">
                <button type="button" className="carrow" onClick={() => scrollRow(-1)} aria-label="Scroll left">◀</button>
                <button type="button" className="carrow" onClick={() => scrollRow(1)} aria-label="Scroll right">▶</button>
              </div>
            </div>
            <div className="cat__row cat__row--shows" ref={rowRef}>
              {(byCat[cur.slug] || []).map((p, i) => (
                <ShowCard key={p.id} project={p} color={color} index={i} />
              ))}
              {!(byCat[cur.slug] || []).length && (
                <div className="net__empty">
                  <span className="netcard__static">COMING SOON</span>
                  <p>Nothing on this network yet. New shows are in production.</p>
                </div>
              )}
              {cur.slug === 'xr-design' && (
                <Link to="/cinema" className="pilot" style={{ '--c': color }}>
                  <small>THE PILOT · ALREADY ON AIR</small>
                  <b>The cinema</b>
                  <p>While the XR shows are being made, this site has its own: a 3D cinema with a lobby, rooms and a screen for every project. It runs in the browser and in a VR headset.</p>
                  <span className="pilot__go">Enter the cinema · VR ready →</span>
                </Link>
              )}
              {next && (
                <button type="button" className="upnext" onClick={() => pick(next.slug)} style={{ '--c': networkOf(next.slug).color }}>
                  <small>UP NEXT</small>
                  <b>{next.name}</b>
                  <span>→</span>
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="ticker" aria-label="On air">
        <span className="ticker__label">ON AIR</span>
        <span className="ticker__track">
          <span className="ticker__in">{ticker + ticker}</span>
        </span>
      </footer>
      {status === 'ready' && (
        <p className="cat__count" aria-hidden="true">
          {live} of {list.length} networks on air
        </p>
      )}
    </div>
  );
}
