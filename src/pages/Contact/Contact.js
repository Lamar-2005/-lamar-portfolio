import { useEffect, useMemo, useState } from 'react';
import SplitFlap from '../../components/fx/SplitFlap';
import Decrypt from '../../components/fx/Decrypt';
import { Link } from 'react-router-dom';
import { sendMessage } from '../../lib/messages';
import FilmHoles from '../../components/FilmHoles/FilmHoles';
import { playSlideClick, playTypeKey, playClap } from '../../lib/sound';
import './Contact.css';

const EMAIL = 'lamarshehab.business@gmail.com';

const TYPES = [
  { id: 'web', label: 'Website or app', screen: '3', short: 'UX/UI' },
  { id: 'brand', label: 'Branding', screen: '7', short: 'BRAND' },
  { id: '3d', label: '3D, XR or game', screen: '2', short: '3D · XR' },
  { id: 'photo', label: 'Photography', screen: '8', short: 'PHOTO' },
  { id: 'event', label: 'An event', screen: '9', short: 'EVENTS' },
  { id: 'other', label: 'Something else', screen: '?', short: 'OTHER' },
];

const SOCIALS = [
  // Behance and Instagram go back in once the real profile links exist
  { stub: 'in', label: 'LinkedIn', href: 'https://www.linkedin.com/in/lamar-shehab-90a640264' },
];

const EMPTY = { name: '', email: '', message: '', type: 'web' };
const MAX = 600;

function validate(f) {
  return {
    name: f.name.trim().length < 2 ? 'Add your name so I know who’s booking.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()) ? '' : 'Use an email like name@example.com.',
    message: f.message.trim().length < 10 ? 'Write a few words about the project (10 characters or more).' : '',
  };
}

function today() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | torn | sent | error
  const errors = validate(form);
  const type = TYPES.find((t) => t.id === form.type);
  const ticketNo = useMemo(() => String(4000 + Math.floor(Math.random() * 999)), []);

  useEffect(() => {
    document.title = 'Contact · Lamar';
  }, []);

  const set = (key) => (e) => {
    playTypeKey();
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const show = (key) => touched[key] && errors[key];

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (errors.name || errors.email || errors.message) {
      const first = ['name', 'email', 'message'].find((k) => errors[k]);
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      await sendMessage({ ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), ticketNo });
      setStatus('torn');
      playSlideClick();
      setTimeout(() => setStatus('sent'), 1100);
      setTimeout(playClap, 1100);
    } catch (err) {
      setStatus('error');
    }
  };

  const reset = () => {
    setForm(EMPTY);
    setTouched({});
    setStatus('idle');
  };

  const firstName = form.name.trim().split(' ')[0] || 'friend';

  return (
    <div className="contact">
      <FilmHoles />

      <div className="contact__strip weave">
        {/* LEFT: who + where */}
        <section className="contact__info" aria-labelledby="contact-title">
          <div className="contact__intro">
            <div className="marquee" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
            </div>
            <Decrypt className="contact__eyebrow" text="BOX OFFICE · NOW OPEN" />
            <SplitFlap as="h1" id="contact-title" className="contact__title" text={"Book a\nscreening"} />
            <p className="contact__lead">
              A website, a brand, a shoot or an event? Tell me what you have in mind and I&apos;ll get back to you.
            </p>
          </div>

          <dl className="contact__details">
            <div>
              <dt>EMAIL</dt>
              <dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
            </div>
            <div>
              <dt>BASED IN</dt>
              <dd>Cairo, Egypt · working with clients anywhere</dd>
            </div>
            <div>
              <dt>REPLIES</dt>
              <dd>Usually within two days</dd>
            </div>
          </dl>

          <div className="contact__socials">
            <span className="contact__label">FIND ME ON</span>
            <ul className="contact__social-list">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                    <i aria-hidden="true">↗</i>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* RIGHT: the ticket form */}
        <section className="contact__desk" aria-label="Contact form">
          {status !== 'sent' ? (
            <form className="ticket-form" onSubmit={submit} noValidate>
              <div className="ticket-form__body">
                <div className="ticket-form__head">
                  <h2 className="ticket-form__title">Your ticket</h2>
                  <span className="contact__label">ALL FIELDS REQUIRED</span>
                </div>

                <div className="ticket-form__two">
                  <div className={`field ${show('name') ? 'has-error' : ''}`}>
                    <label htmlFor="cf-name">YOUR NAME</label>
                    <input
                      id="cf-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={set('name')}
                      onBlur={blur('name')}
                      aria-invalid={!!show('name')}
                      aria-describedby="cf-name-err"
                    />
                    <span id="cf-name-err" className="field__error" role="alert">{show('name')}</span>
                  </div>
                  <div className={`field ${show('email') ? 'has-error' : ''}`}>
                    <label htmlFor="cf-email">EMAIL</label>
                    <input
                      id="cf-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={set('email')}
                      onBlur={blur('email')}
                      aria-invalid={!!show('email')}
                      aria-describedby="cf-email-err"
                    />
                    <span id="cf-email-err" className="field__error" role="alert">{show('email')}</span>
                  </div>
                </div>

                <div className="field">
                  <span className="field__label" id="cf-type">WHAT ARE WE MAKING?</span>
                  <div className="chips" role="group" aria-labelledby="cf-type">
                    {TYPES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className="tf-chip"
                        aria-pressed={form.type === t.id}
                        onClick={() => setForm((f) => ({ ...f, type: t.id }))}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`field ${show('message') ? 'has-error' : ''}`}>
                  <label htmlFor="cf-message">TELL ME ABOUT IT</label>
                  <textarea
                    id="cf-message"
                    rows={4}
                    maxLength={MAX}
                    placeholder="What it is, who it’s for, and when you need it."
                    value={form.message}
                    onChange={set('message')}
                    onBlur={blur('message')}
                    aria-invalid={!!show('message')}
                    aria-describedby="cf-message-err cf-message-count"
                  />
                  <div className="field__foot">
                    <span id="cf-message-err" className="field__error" role="alert">{show('message')}</span>
                    <span id="cf-message-count" className="field__count">{form.message.length}/{MAX}</span>
                  </div>
                </div>

                {status === 'error' && (
                  <p className="ticket-form__fail" role="alert">
                    The box office couldn&apos;t take your ticket just now. Try again in a moment, or email me at{' '}
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                  </p>
                )}
              </div>

              <div className={`ticket-form__stub ${status === 'torn' ? 'is-torn' : ''}`}>
                <div className="stub__top">
                  <span className="stub__admit">ADMIT ONE</span>
                  <span className="stub__screen" key={type.id}>SCREEN {type.screen} · {type.short}</span>
                </div>
                <dl className="stub__meta">
                  <div><dt>TICKET NO.</dt><dd>{ticketNo}</dd></div>
                  <div><dt>DATE</dt><dd>{today()}</dd></div>
                  <div><dt>SEAT</dt><dd>Front row</dd></div>
                </dl>
                <button className="stub__send" type="submit" disabled={status === 'sending' || status === 'torn'}>
                  {status === 'sending' ? <span className="stub__dots">Sending</span> : 'Book my screening'}
                </button>
              </div>
            </form>
          ) : (
            <div className="contact__done" role="status">
              <span className="contact__done-tag">TICKET NO. {ticketNo} · CONFIRMED</span>
              <h2 className="contact__done-title">See you at the premiere, {firstName}.</h2>
              <p className="contact__done-text">Your message is in. I&apos;ll reply to {form.email} as soon as I can.</p>
              <div className="contact__done-actions">
                <Link to="/" className="contact__btn contact__btn--red">Back to Home</Link>
                <button type="button" className="contact__btn contact__btn--line" onClick={reset}>Send another</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
