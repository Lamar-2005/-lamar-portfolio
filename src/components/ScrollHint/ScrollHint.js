import './ScrollHint.css';

/**
 * "Scroll or drag →" on the right edge of the sideways reels, so nobody misses that the page moves sideways.
 * It fades out as soon as the film starts rolling.
 */
export default function ScrollHint({ show, progress }) {
  if (!show) return null;
  return (
    <p className={`scroll-hint ${progress > 0.015 ? 'is-gone' : ''}`} aria-hidden="true">
      <span>Scroll or drag</span>
      <i>→</i>
    </p>
  );
}
