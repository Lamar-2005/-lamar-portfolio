import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CHANNELS } from '../data';

function Tv({ channel, onTune }) {
  return (
    <div className="tv">
      <div className="tv__body">
        <div className="tv__bezel">
          <div className={`tv__screen ${channel ? 'is-on' : ''}`} key={channel ? channel.id : 'menu'} aria-live="polite">
            {channel && <img className="tv__picture" src={channel.image} alt="" />}
            <div className="tv__lines" aria-hidden="true" />
            <div className="tv__vignette" aria-hidden="true" />
            <div className="tv__osd">
              <span>CH {channel ? `0${channel.number}` : '04'}</span>
              <span>PLAY</span>
            </div>
            <p className="tv__name">{channel ? channel.screenTitle : 'Lili'}</p>
            <p className="tv__line">{channel ? channel.screenLine : 'three channels, pick one'}</p>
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
            {CHANNELS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="tv__button"
                aria-pressed={channel?.id === c.id}
                aria-label={`Channel ${c.number}: ${c.name}`}
                onClick={() => onTune(c)}
              >
                {c.number}
              </button>
            ))}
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
  const [channel, setChannel] = useState(null);

  return (
    <section id="projects" className="reel-panel" aria-labelledby="reel-title">
      <h2 id="reel-title" className="reel-panel__title" data-reveal>
        {text.reelTitle}
      </h2>
      <Tv channel={channel} onTune={setChannel} />
      <p className="reel-panel__hint">{text.reelHint}</p>
      <ul className="tickets">
        {CHANNELS.map((c) => (
          <li key={c.id} className={`ticket ticket--${c.id}`}>
            <Link
              to={`/categories/${c.id}`}
              className="ticket__link"
              onMouseEnter={() => setChannel(c)}
              onFocus={() => setChannel(c)}
            >
              <span className="ticket__stub">CH {c.number}</span>
              <span className="ticket__body">
                <span className="ticket__name">{c.name}</span>
                <span className="ticket__list">{c.list}</span>
              </span>
              <span className="ticket__open">Open reel</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
