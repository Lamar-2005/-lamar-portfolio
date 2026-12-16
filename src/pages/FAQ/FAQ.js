import { useEffect, useMemo, useRef, useState } from 'react';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import { Link } from 'react-router-dom';
import useFaqs from '../../lib/useFaqs';
import { playTypeBell, playTypeKey } from '../../lib/sound';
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
    let n = 0;
    const iv = setInterval(() => {
      n = Math.min(text.length, n + 3);
      setCount(n);
      if (text[n - 1] !== ' ') playTypeKey();
      if (n >= text.length) {
        clearInterval(iv);
        playTypeBell();
      }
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
          {faq.direction && <p className="scene__paren">({faq.direction})</p>}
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
    const top = sheetRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollBy({ top: top - 90, behavior: 'smooth' });
  };

  return (
    <div className="faq">
      <FilmHoles />

      <div className="faq__set weave">
        {/* the title sits on the desk, the script lies on top of it */}
        <header className="faq__titleblock">
          <div className="faq__titlewrap">
            <Decrypt className="faq__eyebrow" text="AFTER THE SCREENING" />
            <SplitFlap as="h1" id="faq-title" className="faq__title" text="Q&A" />
            <p className="faq__lead">
              The questions I get asked most, written up as a screenplay. Pick a tab, or play a scene.
            </p>
          </div>
        </header>

        <article className="script" ref={sheetRef} aria-labelledby="faq-title">
          <span className="script__brad script__brad--1" aria-hidden="true" />
          <span className="script__brad script__brad--2" aria-hidden="true" />
          <span className="script__brad script__brad--3" aria-hidden="true" />

          {/* coloured revision tabs sticking out of the script's edge */}
          <div className="script__tabs">
            <div className="tabs" role="group" aria-label="Filter scenes by topic">
              {TOPICS.map((t, i) => {
                const count = t.id === 'all' ? numbered.length : numbered.filter((f) => f.topic === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`tab tab--${i + 1}`}
                    aria-pressed={topic === t.id}
                    onClick={() => pickTopic(t.id)}
                  >
                    <span className="tab__label">{t.label}</span>
                    <span className="tab__count">{String(count).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="script__header">
            <span>“Q&amp;A” · written by Lamar · {topicLabel}</span>
            <span>{TOPICS.findIndex((t) => t.id === topic) + 1}.</span>
          </div>

          <label className="script__search">
            <span>SEARCH THE SCRIPT:</span>
            <input
              type="search"
              placeholder="type a word, like price"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(-1);
              }}
            />
          </label>

          <div className="script__sheet">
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
            <p className="script__direction script__direction--center">FADE OUT.</p>

            <footer className="script__end">
              <p className="script__note">Still have a question?</p>
              <Link to="/contact" className="stamp">
                <span>Book a screening</span>
              </Link>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
