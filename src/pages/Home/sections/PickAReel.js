import { useEffect, useRef, useState } from 'react';
import SplitFlap from '../../../components/fx/SplitFlap';
import { Link } from 'react-router-dom';
import { useLiveCategories } from '../useLiveHome';
import { playChannelSwitch } from '../../../lib/sound';

function countLabel(c) {
  if (!c.projects.length) return 'Soon';
  return `${c.projects.length} ${c.projects.length === 1 ? 'project' : 'projects'}`;
}

function Screen({ channel }) {
  if (!channel) {
    return (
      <>
        <p className="tv__name">Lili</p>
        <p className="tv__line">eight channels, pick one</p>
      </>
    );
  }
  if (!channel.projects.length) {
    return (
      <>
        <div className="tv__bars" aria-hidden="true">
          {['#efe6d6', '#d9c9b0', '#f2a7a0', '#b0121b', '#690e0e', '#8e7e64', '#2a2324'].map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
        <p className="tv__name tv__name--small">{channel.short}</p>
        <p className="tv__line tv__line--tag">coming soon on this channel</p>
      </>
    );
  }
  return (
    <>
      {channel.image && <img className="tv__picture" src={channel.image} alt="" />}
      <p className="tv__name tv__name--small">{channel.short}</p>
      <p className="tv__line">{channel.projects.slice(0, 2).join(' · ').toLowerCase()}</p>
    </>
  );
}

function Tv({ channel, onTune, onStep }) {
  return (
    <div className="tv">
      <div className="tv__body">
        <div className="tv__bezel">
          <div className={`tv__screen ${channel ? 'is-on' : ''}`} key={channel ? channel.id : 'menu'} aria-live="polite">
            <div className="tv__lines" aria-hidden="true" />
            <div className="tv__vignette" aria-hidden="true" />
            <div className="tv__osd">
              <span>CH {channel ? `0${channel.number}` : '00'}</span>
              <span>{channel ? 'PLAY' : 'MENU'}</span>
            </div>
            <Screen channel={channel} />
            <div className="tv__static" aria-hidden="true" />
          </div>
        </div>
        <div className="tv__panel">
          <div className="tv__grille" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} />)}
          </div>
          <div className="tv__buttons">
            <button type="button" className="tv__button tv__button--menu" aria-pressed={!channel} onClick={() => onTune(null)}>
              MENU
            </button>
            <button type="button" className="tv__button" aria-label="Channel up" onClick={() => onStep(1)}>
              CH▲
            </button>
            <button type="button" className="tv__button" aria-label="Channel down" onClick={() => onStep(-1)}>
              CH▼
            </button>
          </div>
          <span className="tv__power">
            <i aria-hidden="true" />ON
          </span>
        </div>
      </div>
      <div className="tv__stand" aria-hidden="true" />
    </div>
  );
}

export default function PickAReel({ text }) {
  const CATEGORIES = useLiveCategories();
  const [index, setIndex] = useState(null);
  const channel = index === null ? null : CATEGORIES[index];
  const first = useRef(true);

  // click + static every time the channel changes
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    playChannelSwitch();
  }, [index]);
  const step = (dir) =>
    setIndex((i) => (i === null ? (dir > 0 ? 0 : CATEGORIES.length - 1) : (i + dir + CATEGORIES.length) % CATEGORIES.length));

  return (
    <section id="channels" className="reel-panel" aria-labelledby="reel-title">
      <SplitFlap as="h2" id="reel-title" className="reel-panel__title" text={text.reelTitle} />
      <Tv channel={channel} onTune={() => setIndex(null)} onStep={step} />
      <p className="reel-panel__hint">{text.reelHint}</p>
      <ol className="guide" aria-label="Channels">
        {CATEGORIES.map((c, i) => (
          <li key={c.id}>
            <Link
              to={`/categories/${c.id}`}
              className={`guide__row ${index === i ? 'is-tuned' : ''} ${c.projects.length ? '' : 'is-soon'}`}
              onMouseEnter={() => setIndex(i)}
              onFocus={() => setIndex(i)}
            >
              <span className="guide__stub">CH {c.number}</span>
              <span className="guide__name">{c.name}</span>
              <span className="guide__count">{countLabel(c)}</span>
              <span className="guide__arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
