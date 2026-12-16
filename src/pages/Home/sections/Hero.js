import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Decrypt from '../../../components/fx/Decrypt';
import { ReactComponent as PortfolioScript } from '../portfolio-script.svg';

/**
 * The hero is a CRT screen: it switches on, the picture settles, and a curved
 * pane of glass sits in front with a reflection that follows the cursor.
 */
export default function Hero({ text }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--gx', ((e.clientX - box.left) / box.width).toFixed(3));
    ref.current.style.setProperty('--gy', ((e.clientY - box.top) / box.height).toFixed(3));
  };
  const onLeave = () => {
    ref.current.style.setProperty('--gx', 0.3);
    ref.current.style.setProperty('--gy', 0.25);
  };

  return (
    <section id="lamar" className="hero" aria-label="Welcome" ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="hero__screen">
        <div className="hero__picture">
          <h1 className="hero__title">
            <span className="hero__welcome">
              {text.welcome.split(' ').map((w, i) => (
                <span key={i} className="hero__word" style={{ '--i': i }}>{w}&nbsp;</span>
              ))}
            </span>
            <span className="visually-hidden">Portfolio</span>
            <PortfolioScript className="hero__script" aria-hidden="true" focusable="false" />
          </h1>
        </div>

        {/* who this is, in one line, and the two things a recruiter wants next */}
        <div className="hero__intro">
          <p className="hero__who">
            <b>Lamar Shehab</b> · UX/UI designer &amp; front-end developer · Cairo
          </p>
          <div className="hero__ctas">
            <Link className="hero__cta hero__cta--main" to="/projects">
              See the work
            </Link>
            <a className="hero__cta" href={`${process.env.PUBLIC_URL}/cv/Lamar-Shehab-CV.pdf`} download="Lamar-Shehab-CV.pdf">
              Download CV ↓
            </a>
          </div>
        </div>

        {/* on-screen display, like a TV channel banner */}
        <div className="hero__osd" aria-hidden="true">
          <Decrypt className="hero__osd-ch" text="CH 01 · LAMAR" />
          <span className="hero__osd-rec"><i />PLAY</span>
        </div>
        <div className="hero__osd hero__osd--bottom" aria-hidden="true">
          <span>AV-1</span>
        </div>

        {/* the glass: scanlines, grain, a rolling bar, the curved reflection and vignette */}
        <div className="hero__scanlines" aria-hidden="true" />
        <div className="hero__grain" aria-hidden="true" />
        <div className="hero__roll" aria-hidden="true" />
        <div className="hero__glass" aria-hidden="true" />
        <div className="hero__power" aria-hidden="true" />
      </div>
    </section>
  );
}
