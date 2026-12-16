import useContent from '../../lib/useContent';
import { CHAPTERS, HOME_TEXT } from './data';
import { FRAME_HEIGHT, FRAME_WIDTH, useReel, useReelLayout, useReveal } from './useReel';
import PlayerBar from './PlayerBar';
import Hero from './sections/Hero';
import PickAReel from './sections/PickAReel';
import Lamar from './sections/Lamar';
import NowShowing from './sections/NowShowing';
import TheKit from './sections/TheKit';
import EndCredits from './sections/EndCredits';
import './Home.css';
import ScrollHint from '../../components/ScrollHint/ScrollHint';

const SECTION_IDS = CHAPTERS.map((c) => c.id);

export default function Home({ ready = true }) {
  const { content: text } = useContent('home', HOME_TEXT);
  const isReel = useReelLayout();
  const { scrollerRef, scale, progress, active, goTo } = useReel(isReel, SECTION_IDS);
  useReveal(scrollerRef, [isReel, ready]);

  const stageStyle = isReel ? { width: FRAME_WIDTH * scale, height: FRAME_HEIGHT * scale } : undefined;
  const frameStyle = isReel ? { transform: `scale(${scale})` } : undefined;

  return (
    <div className={`home ${isReel ? 'home--reel' : 'home--stack'} ${ready ? 'is-ready' : ''}`}>
      <div className="home__scroller" ref={scrollerRef} tabIndex={-1}>
        <div className="home__stage" style={stageStyle}>
          <main className="home__frame weave" style={frameStyle}>
            <div className="home__holes home__holes--top" aria-hidden="true" />
            <div className="home__holes home__holes--bottom" aria-hidden="true" />
            <Hero text={text} />
            <PickAReel text={text} />
            <Lamar />
            <NowShowing text={text} />
            <TheKit text={text} />
            <EndCredits text={text} />
          </main>
        </div>
      </div>
      <PlayerBar progress={progress} active={active} onJump={goTo} scale={scale} isReel={isReel} />
      <ScrollHint show={isReel && ready} progress={progress} />
    </div>
  );
}
