import { TOOLS } from '../data';

export default function TheKit({ text }) {
  return (
    <section className="kit" aria-labelledby="kit-title">
      <header className="kit__header">
        <h2 id="kit-title" className="kit__title" data-reveal>{text.kitTitle}</h2>
        <p className="kit__lead">{text.kitLead}</p>
      </header>
      <ul className="kit__row">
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
