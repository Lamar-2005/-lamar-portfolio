import { Link } from 'react-router-dom';
import SplitFlap from '../../../components/fx/SplitFlap';
import { useFeatured } from '../useLiveHome';

function Poster({ project, index }) {
  return (
    <li
      className="poster"
      style={{ '--i': index }}
      onMouseMove={(e) => {
        // the card leans toward the cursor, and a streak of light follows it
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
        e.currentTarget.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
        e.currentTarget.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.setProperty('--rx', '0deg');
        e.currentTarget.style.setProperty('--ry', '0deg');
      }}
    >
      <Link to={`/projects/${project.slug}`} className="poster__link">
        <span className="poster__frame">
          {project.image ? (
            <img className="poster__image" src={project.image} alt="" loading="lazy" />
          ) : (
            <span className="poster__type" aria-hidden="true">{project.poster}</span>
          )}
          <span className="poster__no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        </span>
        <span className="poster__info">
          <span className="poster__cat">{project.category}</span>
          <span className="poster__title">{project.title}</span>
          <span className="poster__meta">
            <span>{project.kind}</span>
            <span>{project.year}</span>
          </span>
        </span>
        <span className="poster__cta">Watch <i aria-hidden="true">→</i></span>
      </Link>
    </li>
  );
}

export default function NowShowing({ text }) {
  const FEATURED = useFeatured();
  return (
    <section id="now-showing" className="showing" aria-labelledby="showing-title">
      <header className="showing__head">
        <div>
          <SplitFlap as="h2" id="showing-title" className="showing__title" text={text.showingTitle} />
          <p className="showing__lead" data-reveal>{text.showingLead}</p>
        </div>
        <Link to="/projects" className="showing__all">
          See all projects <i aria-hidden="true">→</i>
        </Link>
      </header>
      <ol className="showing__strip">
        {FEATURED.map((p, i) => (
          <Poster key={p.slug} project={p} index={i} />
        ))}
      </ol>
    </section>
  );
}
