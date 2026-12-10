import './FilmHoles.css';

/**
 * The sprocket-hole rows along the top and bottom of every page.
 * One component so the holes are the same size everywhere
 * (sized from the Home frame: 40.8 x 16.5 every 67.4, on an 832px-tall frame).
 */
export default function FilmHoles({ bottom = true }) {
  return (
    <>
      <div className="film-holes film-holes--top" aria-hidden="true" />
      {bottom && <div className="film-holes film-holes--bottom" aria-hidden="true" />}
    </>
  );
}
