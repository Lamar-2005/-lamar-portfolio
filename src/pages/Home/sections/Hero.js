import { ReactComponent as PortfolioScript } from '../portfolio-script.svg';

export default function Hero({ text }) {
  return (
    <section id="lamar" className="hero" aria-label="Welcome">
      <div className="hero__screen" data-reveal>
        <h1 className="hero__title">
          <span className="hero__welcome">{text.welcome}</span>
          <span className="visually-hidden">Portfolio</span>
          <PortfolioScript className="hero__script" aria-hidden="true" focusable="false" />
        </h1>
      </div>
    </section>
  );
}
