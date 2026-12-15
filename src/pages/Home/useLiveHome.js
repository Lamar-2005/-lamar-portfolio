import { useMemo } from 'react';
import { mediaUrl, useProjects, yearOf } from '../../lib/projects';
import { CATEGORIES, FEATURED } from './data';

/*
 * The Home page's channel list and "Now showing" strip, from the live projects in Supabase.
 * Until they load (or if the site is offline) the copies in data.js are shown.
 */

export function useLiveCategories() {
  const { data, status } = useProjects();
  return useMemo(() => {
    if (status !== 'ready' || !data) return CATEGORIES;
    return CATEGORIES.map((c) => {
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
