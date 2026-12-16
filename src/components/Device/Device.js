import { useEffect, useRef, useState } from 'react';
import './Device.css';

/*
 * Shows a screen inside the device it was made for: watch, phone, laptop, browser or TV.
 * - an image taller than the screen scrolls slowly down and back, like someone browsing
 * - a video plays muted on a loop
 * - a live prototype (Figma) starts when the visitor presses "Power on"
 */

/** A Figma prototype link → the embeddable version (no Figma toolbars, fitted to the screen). */
export function figmaEmbed(url) {
  if (!url || !/figma\.com\/(proto|design)\//.test(url)) return url;
  const u = new URL(url.replace('www.figma.com', 'embed.figma.com'));
  u.searchParams.set('embed-host', 'lamar-portfolio');
  u.searchParams.set('hide-ui', '1');
  u.searchParams.set('scaling', 'contain');
  u.searchParams.set('content-scaling', 'fixed');
  u.searchParams.delete('show-proto-sidebar');
  u.searchParams.delete('t');
  return u.toString();
}

/** A muted loop that only downloads when it comes near the screen, and pauses when it leaves. */
function LazyVideo({ src, alt }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          v.play?.().catch(() => {});
        } else if (!v.paused) v.pause();
      },
      { rootMargin: '400px' }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="device__media"
      src={near ? src : undefined}
      preload={near ? 'auto' : 'none'}
      autoPlay
      muted
      loop
      playsInline
      aria-label={alt}
      onLoadedMetadata={(e) => {
        // let the screen take the recording's shape so nothing gets cut off
        const v = e.currentTarget;
        if (v.videoWidth) v.parentElement.style.aspectRatio = `${v.videoWidth} / ${v.videoHeight}`;
      }}
    />
  );
}

function Screen({ src, kind, alt, prototype, label }) {
  const [tall, setTall] = useState(false);
  const [on, setOn] = useState(false);

  if (prototype && on) {
    return <iframe className="device__live" src={figmaEmbed(prototype)} title={`${label}: live prototype`} allowFullScreen />;
  }
  // a YouTube walkthrough plays inside the device, muted and looping, without YouTube's chrome
  const yt = kind === 'video' && src && src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/);
  if (yt) {
    const id = yt[1];
    return (
      <iframe
        className="device__live"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&rel=0&playsinline=1`}
        title={`${label}: walkthrough`}
        allow="autoplay; encrypted-media; picture-in-picture"
        loading="lazy"
      />
    );
  }
  return (
    <>
      {kind === 'video' ? (
        <LazyVideo src={src} alt={alt} />
      ) : src ? (
        <img
          className={`device__media ${tall ? 'is-tall' : ''}`}
          src={src}
          alt={alt || ''}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h, clientWidth: cw, clientHeight: ch } = e.currentTarget;
            setTall(h / w > (ch / cw) * 1.25); // noticeably taller than the screen → let it scroll
          }}
        />
      ) : (
        <span className="device__idle" aria-hidden="true" />
      )}
      {prototype && (
        <button type="button" className="device__power" onClick={() => setOn(true)}>
          <span className="device__power-icon" aria-hidden="true">⏻</span>
          Power on
          <small>try the live prototype</small>
        </button>
      )}
    </>
  );
}

export default function Device({ type = 'laptop', src, kind = 'image', alt, prototype, url, label = 'Project' }) {
  const screen = <Screen src={src} kind={kind} alt={alt} prototype={prototype} label={label} />;

  if (type === 'watch') {
    return (
      <figure className="device device--watch">
        <span className="watch__strap watch__strap--top" aria-hidden="true" />
        <span className="watch__case">
          <span className="watch__crown" aria-hidden="true" />
          <span className="watch__button" aria-hidden="true" />
          <span className="device__screen">{screen}</span>
        </span>
        <span className="watch__strap watch__strap--bottom" aria-hidden="true" />
      </figure>
    );
  }
  if (type === 'tv') {
    return (
      <figure className="device device--tv">
        <span className="tv__panel">
          <span className="device__screen">{screen}</span>
        </span>
        <span className="tv__feet" aria-hidden="true">
          <i />
          <i />
        </span>
      </figure>
    );
  }
  if (type === 'phone') {
    return (
      <figure className="device device--phone">
        <span className="phone__body">
          <span className="phone__btn phone__btn--a" aria-hidden="true" />
          <span className="phone__btn phone__btn--b" aria-hidden="true" />
          <span className="device__screen">
            {screen}
            <span className="phone__island" aria-hidden="true" />
          </span>
        </span>
      </figure>
    );
  }
  if (type === 'browser') {
    let host = '';
    try {
      host = url ? new URL(url).host.replace(/^www\./, '') : '';
    } catch (e) {
      host = '';
    }
    return (
      <figure className="device device--browser">
        <span className="browser__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="browser__url">{host || label}</span>
        </span>
        <span className="device__screen">{screen}</span>
      </figure>
    );
  }
  return (
    <figure className="device device--laptop">
      <span className="laptop__lid">
        <span className="laptop__cam" aria-hidden="true" />
        <span className="device__screen">{screen}</span>
      </span>
      <span className="laptop__base" aria-hidden="true">
        <i />
      </span>
    </figure>
  );
}
