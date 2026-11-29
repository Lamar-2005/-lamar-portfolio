import { BTS_PHOTOS } from '../data';

export default function BehindTheScenes({ text }) {
  return (
    <section id="behind-the-scenes" className="bts" aria-labelledby="bts-title">
      <div className="bts__strip">
        {BTS_PHOTOS.map((p) => (
          <figure key={p.src} className="bts__photo">
            <img src={p.src} alt={p.alt} loading="lazy" />
          </figure>
        ))}
      </div>
      <h2 id="bts-title" className="bts__title" data-reveal>
        {text.btsTitle}
      </h2>
      <p className="bts__text bts__text--lead" data-reveal>{text.btsLead}</p>
      <p className="bts__text bts__text--body" data-reveal>{text.btsBody}</p>
    </section>
  );
}
