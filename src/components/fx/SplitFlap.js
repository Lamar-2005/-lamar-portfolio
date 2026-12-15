import { Fragment, useCallback, useEffect, useRef } from 'react';
import useInView, { prefersReducedMotion } from './useInView';
import './fx.css';

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz&';
const pick = () => POOL[Math.floor(Math.random() * POOL.length)];

/**
 * A heading that lands like a cinema departure board: every letter flips through
 * a few random letters before it settles, left to right. Hover replays it.
 * Each letter keeps its real width (a hidden copy holds the space), so the line never jumps.
 * Use "\n" in the text for a line break.
 */
export default function SplitFlap({ text, as: Tag = 'span', className = '', flips = 5, step = 55, stagger = 38, replay = true, trigger, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref, 0.4);
  // `trigger` lets a parent decide when to play (e.g. when a magazine page turns into view)
  const seen = trigger === undefined ? inView : trigger;
  const running = useRef(false);
  const timers = useRef([]);

  const play = useCallback(() => {
    const root = ref.current;
    if (!root || running.current) return;
    if (prefersReducedMotion()) {
      root.classList.add('is-landed');
      return;
    }
    running.current = true;
    root.classList.add('is-flapping');
    const cards = root.querySelectorAll('.flap__card');
    let last = 0;
    cards.forEach((card, i) => {
      const real = card.dataset.c;
      const n = flips + Math.floor(Math.random() * 3);
      for (let k = 0; k <= n; k += 1) {
        const at = i * stagger + k * step;
        last = Math.max(last, at);
        timers.current.push(
          setTimeout(() => {
            card.textContent = k === n ? real : pick();
            card.classList.remove(k % 2 ? 'flap--a' : 'flap--b');
            card.classList.add(k % 2 ? 'flap--b' : 'flap--a');
            card.parentNode.classList.add('is-on');
          }, at)
        );
      }
    });
    timers.current.push(
      setTimeout(() => {
        running.current = false;
        root.classList.remove('is-flapping');
        root.classList.add('is-landed');
      }, last + 120)
    );
  }, [flips, step, stagger]);

  useEffect(() => {
    if (seen) play();
  }, [seen, play]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const lines = text.split('\n');
  return (
    <Tag ref={ref} className={`flap ${className}`} aria-label={text.replace(/\n/g, ' ')} onMouseEnter={replay ? play : undefined} {...rest}>
      {lines.map((line, li) => (
        <span key={li} className="flap__line" aria-hidden="true">
          {line.split(' ').map((word, wi, words) => (
            <Fragment key={wi}>
              <span className="flap__word">
                {word.split('').map((c, ci) => (
                  <span key={ci} className="flap__cell">
                    <span className="flap__ghost">{c}</span>
                    <span className="flap__card" data-c={c}>{c}</span>
                  </span>
                ))}
              </span>
              {/* the space sits outside the word, so long titles can wrap between words */}
              {wi < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
