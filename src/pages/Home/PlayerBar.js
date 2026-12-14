import { CHAPTERS } from './data';

function timecode(progress) {
  const total = Math.round(progress * 180); // the whole reel plays as a 3 minute film
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `00:${mm}:${ss}`;
}

// In the reel layout the bar starts exactly where it is in the Figma frame (y 663.8),
// then docks onto the bottom sprocket band once you scroll, so it never covers content.
export default function PlayerBar({ progress, active, onJump, scale = 1, isReel = false, chapters = CHAPTERS, label = 'Home chapters', alwaysDocked = false }) {
  const docked = alwaysDocked || progress > 0.015;
  const top = docked ? (832 - 81.77 - 4) * scale : 663.8 * scale;
  const style = isReel
    ? { top, bottom: 'auto', transform: `translateX(-50%) scale(${docked ? scale * 0.86 : scale})` }
    : undefined;

  return (
    <nav className="player" aria-label={label} style={style}>
      <div className="player__row">
        <span className="player__time">
          <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
            <path d="M2 2 L14 9 L2 16 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <span>{timecode(progress)}</span>
        </span>
        {chapters.map((c) => (
          <button
            key={c.id}
            type="button"
            className="player__chapter"
            aria-current={active === c.id ? 'true' : undefined}
            onClick={() => onJump(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="player__track" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </nav>
  );
}
