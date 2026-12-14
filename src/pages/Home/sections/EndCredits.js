import { Link } from 'react-router-dom';
import SplitFlap from '../../../components/fx/SplitFlap';
import { CREDITS, SOCIALS } from '../data';

// Sprocket holes along the curling film tail (positions from the Figma vector group).
const TAIL_HOLES = [
  [12.7, 27.1, 34.6, 15.6], [64.6, 29.8, 21, 16], [105.6, 33.7, 15.8, 16.5], [143.4, 52.9, 12.9, 16.3],
  [171.3, 86.9, 13.3, 16.4], [196.3, 140.4, 13.2, 16.1], [216.4, 196.3, 12.8, 15.4], [239.3, 253.3, 12.8, 15.4],
  [277.2, 298.2, 11.1, 13.8], [320.5, 324.2, 9.2, 11.9], [363.7, 337.4, 7.5, 10.2], [402.6, 344.5, 6.3, 8.9],
  [12.6, 807.5, 34.6, 15.6], [60.8, 806.8, 21, 16], [100.8, 802, 15.8, 16.5], [135.9, 786.9, 12.9, 16.3],
  [173.3, 753.9, 13.3, 16.4], [193.1, 706.5, 13.2, 16.1], [212.5, 654.5, 13.2, 16.1], [235.7, 608.2, 12.8, 15.4],
  [265.3, 561.9, 11.1, 13.8], [315.7, 528.2, 9.2, 11.9], [364.1, 512.1, 7.5, 10.2], [402.3, 504.9, 6.3, 8.9],
];

function FilmTail() {
  return (
    <svg className="credits__tail" viewBox="0 0 433 869" aria-hidden="true">
      <path d="M0 0 H150 C250 20 270 280 420 336 L433 342 V522 L420 528 C270 584 250 849 150 869 H0 Z" fill="#1c1415" />
      {TAIL_HOLES.map(([x, y, w, h], i) => (
        <rect key={i} className="credits__hole" x={x} y={y} width={w} height={h} rx="2" style={{ '--i': i % 12 }} />
      ))}
    </svg>
  );
}

function Canister() {
  return (
    <div className="canister" aria-label="A film canister labelled Lamar 400, portfolio, 2026, Cairo">
      <div className="canister__cap">
        {Array.from({ length: 7 }, (_, i) => <span key={i} />)}
      </div>
      <div className="canister__rim canister__rim--top" />
      <div className="canister__body">
        <span className="canister__latch" />
        <span className="canister__ribs canister__ribs--left" />
        <span className="canister__ribs canister__ribs--right" />
        <div className="canister__label">
          <span className="canister__exp">36 EXP</span>
          <span className="canister__words">
            <b>LAMAR 400</b>
            <i>portfolio</i>
            <small>2026 · CAIRO</small>
          </span>
        </div>
      </div>
      <div className="canister__rim canister__rim--bottom" />
      <span className="canister__end">END OF ROLL</span>
    </div>
  );
}

export default function EndCredits({ text }) {
  const rolls = [0, 1]; // the list is drawn twice so the roll loops seamlessly

  return (
    <section id="credits" className="credits" aria-labelledby="credits-title">
      <FilmTail />
      <Canister />
      <div className="credits__content">
        <SplitFlap as="h2" id="credits-title" className="credits__title" text={text.creditsTitle} />
        <div className="credits__window" tabIndex={0} aria-label="Credits">
          <div className="credits__roll">
            {rolls.map((r) => (
              <dl key={r} className="credits__list" aria-hidden={r === 1}>
                {CREDITS.map((c) => (
                  <div key={c.role} className="credits__item">
                    <dt>{c.role}</dt>
                    <dd>{c.name}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </div>
        <div className="credits__footer">
          <div className="credits__contact">
            <span className="credits__label">SAY HELLO</span>
            <a className="credits__email" href={`mailto:${text.email}`}>{text.email}</a>
          </div>
          <ul className="credits__socials">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                  <i aria-hidden="true">↗</i>
                </a>
              </li>
            ))}
          </ul>
          <div className="credits__bottom">
            <Link to="/contact" className="credits__cta">Book a screening</Link>
            <p className="credits__copyright">{text.copyright}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
