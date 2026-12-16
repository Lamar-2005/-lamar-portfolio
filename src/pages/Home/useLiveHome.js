import { useMemo } from 'react';
import { HIDDEN_CATEGORIES, mediaUrl, useProjects, yearOf } from '../../lib/projects';
import { CATEGORIES, FEATURED } from './data';

/*
 * The Home page's channel list and "Now showing" strip, from the live projects in Supabase.
 * Until they load (or if the site is offline) the copies in data.js are shown.
 */

export function useLiveCategories() {
  const { data, status } = useProjects();
  return useMemo(() => {
    const shown = CATEGORIES.filter((c) => !HIDDEN_CATEGORIES.includes(c.id));
    if (status !== 'ready' || !data) return shown;
    return shown.map((c) => {
      const mine = data.filter((p) => p.category?.slug === c.id);
      const withPicture = mine.find((p) => p.thumbnail_path);
      return {
        ...c,
        projects: mine.map((p) => p.title),
        image: withPicture ? mediaUrl(withPicture.thumbnail_path) : c.image,
      };
    });
  }, [data, status]);
}

export function useFeatured(count = 4) {
  const { data, status } = useProjects();
  return useMemo(() => {
    if (status !== 'ready' || !data || !data.length) return FEATURED;
    const withPictures = data.filter((p) => p.thumbnail_path);
    const featured = withPictures.filter((p) => p.is_featured);
    const picks = [...featured, ...withPictures.filter((p) => !p.is_featured)].slice(0, count);
    return picks.map((p) => ({
      slug: p.slug,
      title: p.title,
      kind: p.type?.name || '',
      category: p.category?.name || '',
      year: yearOf(p.project_date),
      image: mediaUrl(p.thumbnail_path),
    }));
  }, [data, status, count]);
}

// The four frames in the Lamar section: a spread of the strongest work across channels.
const SHOWREEL = ['cult', 'awg-brand-identity', 'lamar-smartwatch-os', 'susho'];
const IMG = `${process.env.PUBLIC_URL}/images/projects/`;
const SHOWREEL_FALLBACK = [
  { slug: 'cult', title: 'Cult', image: `${IMG}cult/cover.jpg` },
  { slug: 'awg-brand-identity', title: 'AWG brand identity', image: `${IMG}awg-brand-identity/cover.jpg` },
  { slug: 'lamar-smartwatch-os', title: 'Lamar smartwatch OS', image: `${IMG}lamar-smartwatch-os/cover.jpg` },
  { slug: 'susho', title: 'Susho', image: `${IMG}susho/cover.jpg` },
];

export function useShowreel() {
  const { data, status } = useProjects();
  return useMemo(() => {
    if (status !== 'ready' || !data) return SHOWREEL_FALLBACK;
    const picks = SHOWREEL.map((slug) => data.find((p) => p.slug === slug)).filter((p) => p && p.thumbnail_path);
    const extra = data.filter((p) => p.thumbnail_path && !SHOWREEL.includes(p.slug));
    return [...picks, ...extra]
      .slice(0, 4)
      .map((p) => ({ slug: p.slug, title: p.title, image: mediaUrl(p.thumbnail_path) }));
  }, [data, status]);
}
