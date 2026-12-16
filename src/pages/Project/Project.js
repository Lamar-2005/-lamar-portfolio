import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import { useReel, useReelLayout, useReveal } from '../Home/useReel';
import PlayerBar from '../Home/PlayerBar';
import { channelOf, mediaUrl, useProject, yearOf } from '../../lib/projects';
import { playChannelSwitch, playSlideClick, playTypeKey } from '../../lib/sound';
import Device from '../../components/Device/Device';
import './Project.css';
import ScrollHint from '../../components/ScrollHint/ScrollHint';

// three.js only loads on pages that have a 3D model
const ModelViewer = lazy(() => import('../../components/ModelViewer/ModelViewer'));

/*
 * One project, loaded from Supabase by its slug (/projects/:slug).
 * The same sideways film strip as Home: title card → the brief → every frame
 * (the gallery) → the result → box office (credits and what else is on this channel).
 */

const CHAPTERS = [
  { id: 'pj-title', label: 'Title' },
  { id: 'pj-brief', label: 'The brief' },
  { id: 'pj-screen', label: 'On screen' },
  { id: 'pj-frames', label: 'Frames' },
  { id: 'pj-result', label: 'The result' },
  { id: 'pj-credits', label: 'Credits' },
];

/** Splits "a, b and c." style text into list items. */
const toList = (text) => {
  const t = (text || '').replace(/\.$/, '');
  // items written with semicolons keep their own commas ("rotate, zoom and explore" stays one goal)
  const parts = t.includes(';') ? t.split(/\s*;\s*/) : t.split(/,\s*|\s+and\s+(?=[a-z])/i);
  return parts.map((s) => s.trim()).filter(Boolean);
};

/** First sentence, for the big pull quote. */
const firstSentence = (text) => {
  const m = (text || '').match(/^.*?[.!?](\s|$)/);
  return m ? m[0].trim() : text;
};

function Lightbox({ items, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, onMove]);
  const item = items[index];
  useEffect(() => {
    playSlideClick();
  }, [index]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.caption || 'Image'} onClick={onClose}>
      <figure key={index} onClick={(e) => e.stopPropagation()}>
        <img src={mediaUrl(item.storage_path)} alt={item.alt_text || ''} />
        <figcaption>
          <span>
            {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
          {item.caption}
        </figcaption>
      </figure>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={(e) => {
          e.stopPropagation();
          onMove(-1);
        }}
        aria-label="Previous image"
      >
        ←
      </button>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={(e) => {
          e.stopPropagation();
          onMove(1);
        }}
        aria-label="Next image"
      >
        →
      </button>
      <button type="button" className="lightbox__close" onClick={onClose}>
        Close ✕
      </button>
    </div>
  );
}

function State({ title, text }) {
  return (
    <div className="pj-state">
      <Decrypt as="p" className="pj-state__label" text="SIGNAL LOST" />
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="pj-btn pj-btn--light" to="/projects">
        Back to all projects
      </Link>
    </div>
  );
}

export default function Project() {
  const { slug } = useParams();
  const { data: p, status } = useProject(slug);
  const isReel = useReelLayout();
  const { scrollerRef, scale, progress, active, goTo } = useReel(
    isReel,
    CHAPTERS.map((c) => c.id),
    status === 'ready' && !!p
  );
  useReveal(scrollerRef, [isReel, status]);
  const frameRef = useRef(null);
  const [frameW, setFrameW] = useState(3000);
  const [open, setOpen] = useState(-1);

  // the strip is as long as its frames (the gallery decides), so measure it
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el || !isReel) return undefined;
    const measure = () => setFrameW(el.scrollWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isReel, status, p]);

  // screens shown inside their device get their own frame; the rest go on the film strip
  const onScreen = (p?.media || []).filter((m) => !m.is_cover && (m.device || m.kind === 'model'));
  const gallery = (p?.media || []).filter((m) => !m.is_cover && !m.device && m.kind !== 'model');
  const move = useCallback((d) => setOpen((i) => (i + d + gallery.length) % gallery.length), [gallery.length]);

  if (status === 'offline')
    return <State title="Off the air." text="This page needs the Supabase connection. Add the keys in .env.local and restart the site." />;
  if (status === 'error') return <State title="The projector jammed." text="The project couldn’t load. Check your connection and try again." />;
  if (status === 'missing')
    return <State title="Not in the archive." text="There’s no project at this link. It may have been renamed or taken down." />;
  if (status === 'loading' || !p) {
    return (
      <div className="pj-loading" aria-live="polite">
        <span>Loading reel</span>
      </div>
    );
  }

  const cover = mediaUrl(p.thumbnail_path);
  const ch = channelOf(p.category);
  const year = yearOf(p.project_date);
  const deliverables = toList(p.deliverables);
  const objectives = toList(p.objectives);
  const meta = [
    p.client && ['Client', p.client.name],
    ['Role', p.role],
    year && ['Year', year],
    p.tools.length > 0 && ['Tools', p.tools.join(', ')],
  ].filter(Boolean);

  const stageStyle = isReel ? { width: frameW * scale, height: 832 * scale } : undefined;
  const frameStyle = isReel ? { transform: `scale(${scale})` } : undefined;

  return (
    <div className={`pj ${isReel ? 'pj--reel' : 'pj--stack'}`}>
      <div className="pj__scroller" ref={scrollerRef} tabIndex={-1}>
        <div className="pj__stage" style={stageStyle}>
          <main className="pj__frame weave" style={frameStyle} ref={frameRef}>
            <div className="pj__holes pj__holes--top" aria-hidden="true" />
            <div className="pj__holes pj__holes--bottom" aria-hidden="true" />

            {/* 1 · title card */}
            <section id="pj-title" className="fr fr--title">
              <div className="title__text">
                <p className="title__crumb">
                  <Link to="/projects">All projects</Link>
                  <span>
                    {ch} · {p.category?.name}
                    {year && ` · ${year}`}
                  </span>
                </p>
                <Decrypt as="p" className="title__presents" text="LAMAR PRESENTS" />
                <SplitFlap
                  as="h1"
                  className={`title__name ${p.title.length > 22 ? 'title__name--long' : p.title.length > 12 ? 'title__name--mid' : ''}`}
                  text={p.title}
                  replay={false}
                />
                <p className="title__summary" data-reveal style={{ '--d': '0.5s' }}>
                  {p.summary}
                </p>
                <div className="title__actions">
                  {gallery.length > 0 && (
                    <button type="button" className="pj-btn pj-btn--light" onClick={() => setOpen(0)}>
                      ▶ Watch the frames
                    </button>
                  )}
                  {p.live_url && (
                    <a className="pj-btn pj-btn--ghost" href={p.live_url} target="_blank" rel="noreferrer">
                      {/youtu\.?be/.test(p.live_url) ? 'Watch the walkthrough ↗' : 'Visit the live site ↗'}
                    </a>
                  )}
                </div>
                <dl className="title__meta">
                  {meta.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {cover && (
                <figure className="title__poster">
                  {/* the work in full colour: this is the first thing a visitor sees of it */}
                  <img src={cover} alt={`${p.title}, cover`} loading="eager" />
                  <span className="title__tag" aria-hidden="true">
                    {ch}
                  </span>
                </figure>
              )}
            </section>

            {/* 2 · the brief: the challenge, the goals, and the facts on a slate along the bottom */}
            <section id="pj-brief" className="fr fr--brief">
              <header className="brief__head">
                <SplitFlap as="h2" className="fr__title" text="The brief" />
                {p.type && <p className="brief__type">{p.type.name}</p>}
              </header>
              <div className="brief__body">
                <div className="brief__challenge" data-reveal>
                  <p className="fr__label">The challenge</p>
                  <p className={`brief__quote ${(p.description || p.summary || '').length > 260 ? 'is-long' : ''}`}>{p.description || p.summary}</p>
                </div>
                {objectives.length > 0 && (
                  <div className="brief__goals" data-reveal>
                    <p className="fr__label">The goal</p>
                    <ol className="brief__list">
                      {objectives.slice(0, 5).map((o, i) => (
                        <li key={o} style={{ '--i': i }}>
                          <span>{String(i + 1).padStart(2, '0')}</span>
                          {o.charAt(0).toUpperCase() + o.slice(1)}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
              <dl className="brief__slate" data-reveal>
                {[
                  ['For', p.target_audience],
                  ['My role', p.role],
                  ['Client', p.client?.name],
                  ['Year', year],
                  ['Tools', p.tools.join(', ')],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v], i) => (
                    <div key={k} style={{ '--i': i }}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
            </section>

            {/* 3 · on screen: the work inside the device it was made for */}
            {(onScreen.length > 0 || p.prototype_url) && (
              <section id="pj-screen" className="fr fr--screen">
                <header className="screen__head">
                  <Decrypt as="p" className="fr__label fr__label--pink" text="ON SCREEN" />
                  <SplitFlap as="h2" className="fr__title" text="See it running" />
                </header>
                <div className="screen__row" data-reveal onClickCapture={(e) => e.target.closest('.device__power') && playChannelSwitch()}>
                  {(onScreen.length > 0 ? onScreen : [{ id: 'live', device: 'watch' }]).map((m, i) => (
                    <div key={m.id} className={`screen__item screen__item--${m.device || m.kind}`} style={{ '--i': i }} onMouseEnter={playTypeKey}>
                      {m.kind === 'model' ? (
                        <Suspense fallback={<div className="mv" />}>
                          <ModelViewer src={mediaUrl(m.storage_path)} poster={mediaUrl(p.thumbnail_path)} label={p.title} />
                        </Suspense>
                      ) : (
                        <Device
                          type={m.device}
                          src={m.storage_path ? mediaUrl(m.storage_path) : null}
                          kind={m.kind}
                          alt={m.alt_text}
                          url={p.live_url}
                          label={p.title}
                          prototype={i === 0 && m.device === 'watch' ? p.prototype_url : null}
                        />
                      )}
                      {m.caption && <p className="screen__caption">{m.caption}</p>}
                    </div>
                  ))}
                </div>
                {p.prototype_url && (
                  <a className="screen__open" href={p.prototype_url} target="_blank" rel="noreferrer">
                    Open the prototype in Figma ↗
                  </a>
                )}
              </section>
            )}

            {/* 4 · every frame (gallery) */}
            {gallery.length > 0 && (
              <section id="pj-frames" className="fr fr--frames">
                <header className="frames__head">
                  <SplitFlap as="h2" className="fr__title" text="Every frame" />
                  <Decrypt as="p" className="frames__count" text={`${gallery.length} ${gallery.length === 1 ? 'FRAME' : 'FRAMES'} · CLICK ${gallery.length === 1 ? 'IT' : 'ONE'} TO WATCH`} />
                </header>
                <ol className="strip" data-reveal>
                  {gallery.map((m, i) => (
                    <li key={m.id} className="strip__cell" style={{ '--i': i }} onMouseEnter={playTypeKey}>
                      <button type="button" className="strip__btn" onClick={() => setOpen(i)} aria-label={`Open: ${m.caption || 'image'}`}>
                        <img src={mediaUrl(m.storage_path)} alt={m.alt_text || ''} loading="lazy" />
                      </button>
                      <p className="strip__caption">
                        <span>{String(i + 1).padStart(2, '0')}A</span>
                        {m.caption}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 4 · the result */}
            {(p.outcomes || deliverables.length > 0) && (
              <section id="pj-result" className="fr fr--result">
                <Decrypt as="p" className="fr__label fr__label--pink" text="THE RESULT" />
                {p.outcomes && (
                  <p className="result__pull" data-reveal>
                    {firstSentence(p.outcomes)
                      .split(/(?<=[;:,])\s+/)
                      .map((part, i) => (
                        <span key={i} style={{ '--i': i }}>
                          {part}{' '}
                        </span>
                      ))}
                  </p>
                )}
                {p.outcomes && firstSentence(p.outcomes) !== p.outcomes && (
                  <p className="result__rest" data-reveal style={{ '--d': '0.6s' }}>
                    {p.outcomes.slice(firstSentence(p.outcomes).length).trim()}
                  </p>
                )}
                {deliverables.length > 0 && (
                  <>
                    <p className="fr__label fr__label--pink">In the can</p>
                    <ul className="result__chips" data-reveal style={{ '--d': '0.8s' }}>
                      {deliverables.map((d, i) => (
                        <li key={d} style={{ '--i': i }}>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}

            {/* 5 · box office: the credits set like the billing block at the bottom of a film poster */}
            <section id="pj-credits" className="fr fr--credits">
              <div className="bill" data-reveal>
                <p className="bill__presents">A Lamar Shehab production</p>
                <h2 className="bill__title">{p.title}</h2>
                <p className="bill__block">
                  <span>
                    <small>directed by</small> Lamar Shehab
                  </span>
                  {p.contributions && (
                    <span>
                      <small>with</small> {p.contributions}
                    </span>
                  )}
                  {p.role && (
                    <span>
                      <small>role</small> {p.role}
                    </span>
                  )}
                  {p.client && (
                    <span>
                      <small>for</small> {p.client.name}
                    </span>
                  )}
                  {p.tools.length > 0 && (
                    <span>
                      <small>made with</small> {p.tools.join(' · ')}
                    </span>
                  )}
                  {year && (
                    <span>
                      <small>released</small> {year}
                    </span>
                  )}
                </p>
                <p className="bill__rating">
                  <i>{ch}</i> {p.category?.name}
                  {p.type ? ` · ${p.type.name}` : ''}
                </p>
                <div className="credits__actions">
                  <Link className="pj-btn pj-btn--light" to="/contact">
                    Work with me
                  </Link>
                  <Link className="pj-btn pj-btn--ghost" to="/projects">
                    All projects
                  </Link>
                </div>
              </div>
              {p.siblings.length > 0 && (
                <aside className="pjnext" data-reveal>
                  <p className="pjnext__label">{p.moreFromChannel ? `Up next on ${ch}` : 'Up next'}</p>
                  <ul>
                    {p.siblings.slice(0, 3).map((s2, i) => (
                      <li key={s2.slug} style={{ '--i': i }}>
                        <Link to={`/projects/${s2.slug}`} onMouseEnter={playTypeKey}>
                          <span className="pjnext__poster">{s2.thumbnail_path && <img src={mediaUrl(s2.thumbnail_path)} alt="" loading="lazy" />}</span>
                          <b>{s2.title}</b>
                          <span className="pjnext__go">Watch →</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </section>
          </main>
        </div>
      </div>

      <ScrollHint show={isReel} progress={progress} />
      <PlayerBar
        progress={progress}
        active={active}
        onJump={goTo}
        scale={scale}
        isReel={isReel}
        chapters={CHAPTERS.filter((c) =>
          c.id === 'pj-screen'
            ? onScreen.length > 0 || !!p.prototype_url
            : c.id === 'pj-frames'
              ? gallery.length > 0
              : c.id === 'pj-result'
                ? p.outcomes || deliverables.length > 0
                : true
        )}
        label="Project chapters"
        alwaysDocked
      />

      {open >= 0 && gallery.length > 0 && <Lightbox items={gallery} index={open} onClose={() => setOpen(-1)} onMove={move} />}
    </div>
  );
}
