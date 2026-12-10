import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useFaqs from '../../lib/useFaqs';
import { FAQS, TOPICS } from './faqData';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import './FAQ.css';

function useTypewriter(text, active) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) {
      setCount(0);
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      return undefined;
    }
    setCount(0);
    const iv = setInterval(() => {
      setCount((n) => {
        if (n + 3 >= text.length) clearInterval(iv);
        return Math.min(text.length, n + 3);
      });
    }, 16);
    return () => clearInterval(iv);
  }, [text, active]);
  return count;
}

function Scene({ faq, number, open, onToggle, query }) {
  const typed = useTypewriter(faq.answer, open);
  const typing = open && typed < faq.answer.length;
  const id = `scene-${number}`;

  const mark = (str) => {
    if (!query) return str;
    const i = str.toLowerCase().indexOf(query.toLowerCase());
    if (i < 0) return str;
    return (
      <>
        {str.slice(0, i)}
        <mark>{str.slice(i, i + query.length)}</mark>
        {str.slice(i + query.length)}
      </>
    );
  };

  return (
    <div className={`scene ${open ? 'is-open' : ''}`}>
      <button type="button" className="scene__head" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span className="scene__slug">
          <span>
            {String(number).padStart(2, '0')}.&nbsp;&nbsp;INT. AFTER THE SCREENING — {faq.time}
          </span>
          <span className="scene__play">
            <i className="scene__icon" aria-hidden="true" />
            {open ? 'STOP SCENE' : 'PLAY SCENE'}
          </span>
        </span>
        <span className="scene__cue">{faq.asker}</span>
        <span className="scene__line">{mark(faq.question)}</span>
      </button>
      <div id={id} className="scene__body" role="region" aria-label={`Lamar: ${faq.answer}`} aria-hidden={!open}>
        <div className="scene__reply">
          <p className="scene__cue">LAMAR</p>
          <p className="scene__paren">({faq.direction})</p>
          <p className="scene__line" aria-hidden="true">
            {faq.answer.slice(0, typed)}
            {typing && <span className="scene__caret" />}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const { faqs } = useFaqs(FAQS);
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(-1);
  const sheetRef = useRef(null);

  useEffect(() => {
    document.title = 'Q&A · Lamar';
  }, []);

  const numbered = useMemo(() => faqs.map((f, i) => ({ ...f, number: i + 1 })), [faqs]);
  const q = query.trim();
  const shown = numbered.filter(
    (f) =>
      (topic === 'all' || f.topic === topic) &&
      (!q || `${f.question} ${f.answer} ${f.asker}`.toLowerCase().includes(q.toLowerCase()))
  );
  const topicLabel = TOPICS.find((t) => t.id === topic).label;

  const pickTopic = (id) => {
    setTopic(id);
    setOpen(-1);
    sheetRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="faq">
      <FilmHoles />

      <div className="faq__strip">
        {/* LEFT */}
        <section className="faq__side" aria-labelledby="faq-title">
          <div className="faq__intro">
            <span className="faq__eyebrow">AFTER THE SCREENING</span>
            <h1 id="faq-title" className="faq__title">Q&amp;A</h1>
            <p className="faq__lead">
              The questions I get asked most, written up as a screenplay. Click a scene to play it.
            </p>
          </div>

          <div className="faq__tools">
            <label className="faq__search">
              <span className="faq__search-label">SEARCH THE SCRIPT</span>
              <span className="faq__search-line">
                <input
                  type="search"
                  placeholder="type a word, like price"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(-1);
                  }}
                />
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <circle cx="7.5" cy="7.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 12 L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </label>

            <div className="callsheet" role="group" aria-label="Filter scenes by topic">
              <span className="callsheet__head">
                <span>CALL SHEET</span>
                <span>SCENES</span>
              </span>
              {TOPICS.map((t, i) => {
                const count = t.id === 'all' ? numbered.length : numbered.filter((f) => f.topic === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className="callsheet__row"
                    aria-pressed={topic === t.id}
                    onClick={() => pickTopic(t.id)}
                  >
                    <span className="callsheet__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="callsheet__label">{t.label}</span>
                    <span className="callsheet__dots" aria-hidden="true" />
                    <span className="callsheet__count">{String(count).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="faq__more">
            <span className="faq__more-title">Still have a question?</span>
            <Link to="/contact" className="faq__cta">Book a screening</Link>
          </div>
        </section>

        {/* RIGHT: the script on a desk */}
        <section className="faq__desk" aria-label="Questions and answers">
          <div className="script">
            <span className="script__brad script__brad--1" aria-hidden="true" />
            <span className="script__brad script__brad--2" aria-hidden="true" />
            <span className="script__brad script__brad--3" aria-hidden="true" />
            <div className="script__header">
              <span>“Q&amp;A” · written by Lamar · {topicLabel}</span>
              <span>{TOPICS.findIndex((t) => t.id === topic) + 1}.</span>
            </div>
            <div className="script__sheet" ref={sheetRef}>
              <p className="script__direction">FADE IN:</p>
              {shown.map((f) => (
                <Scene
                  key={f.number}
                  faq={f}
                  number={f.number}
                  query={q}
                  open={open === f.number}
                  onToggle={() => setOpen((o) => (o === f.number ? -1 : f.number))}
                />
              ))}
              {shown.length === 0 && (
                <p className="script__empty">
                  (No scene matches “{q}”. Try another word, or <Link to="/contact">ask me directly</Link>.)
                </p>
              )}
              <p className="script__direction script__direction--right">
                CUT TO: <Link to="/contact">CONTACT PAGE.</Link>
              </p>
              <p className="script__direction script__direction--center">FADE OUT.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
