import { TOOLS } from '../data';
import SplitFlap from '../../../components/fx/SplitFlap';

export default function TheKit({ text }) {
  return (
    <section className="kit" aria-labelledby="kit-title">
      <header className="kit__header">
        <SplitFlap as="h2" id="kit-title" className="kit__title" text={text.kitTitle} />
        <p className="kit__lead">{text.kitLead}</p>
      </header>
      <ul className="kit__row" data-reveal>
        {TOOLS.map((t, i) => (
          <li key={t.id} className="tool" style={{ '--i': i }}>
            <span className="tool__tag">{t.tag}</span>
            <img className="tool__tin" src={t.image} alt="" loading="lazy" />
            <span className="tool__label">
              <b>{t.name}</b>
              <span>{t.use}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
