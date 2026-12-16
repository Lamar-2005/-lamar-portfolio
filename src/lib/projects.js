import { useEffect, useState } from 'react';
import { supabase } from './supabase';

/*
 * Everything the portfolio reads about projects and categories, in one place.
 * Each hook returns { data, status } where status is 'loading' | 'ready' | 'offline' | 'missing' | 'error'.
 */

const PROJECT_FIELDS = `
  id, title, slug, summary, description, objectives, target_audience, role, contributions,
  outcomes, deliverables, project_date, live_url, prototype_url, thumbnail_path, is_featured, sort_order,
  category:categories ( id, name, slug, screen_no ),
  type:project_types ( name, slug ),
  client:clients ( name, website, location, industry )
`;

/** A file path from the database → a URL the browser can load. */
export function mediaUrl(path, bucket = 'project-media') {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  if (path.startsWith('/')) return `${process.env.PUBLIC_URL}${path}`; // files in the site's public folder
  if (!supabase) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Year only, unless we ever store a real month. */
export const yearOf = (date) => (date ? String(date).slice(0, 4) : '');

const pad = (n) => String(n ?? '').padStart(2, '0');
export const channelOf = (category) => (category?.screen_no ? `CH ${pad(category.screen_no)}` : 'CH --');

function useQuery(run, deps) {
  const [state, setState] = useState({ data: null, status: supabase ? 'loading' : 'offline' });
  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    setState((s) => ({ ...s, status: 'loading' }));
    run()
      .then((data) => alive && setState({ data, status: data == null ? 'missing' : 'ready' }))
      .catch(() => alive && setState({ data: null, status: 'error' }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

/** All published projects, newest order first, with their category, type and client. */
export function useProjects() {
  return useQuery(async () => {
    const { data, error } = await supabase.from('projects').select(PROJECT_FIELDS).order('sort_order');
    if (error) throw error;
    return data;
  }, []);
}

/** Channels kept off the site until they have work in them. */
export const HIDDEN_CATEGORIES = ['events'];

/** The categories, in channel order. */
export function useCategories() {
  return useQuery(async () => {
    const { data, error } = await supabase.from('categories').select('id, name, slug, screen_no, description, cover_path').order('sort_order');
    if (error) throw error;
    return data.filter((c) => !HIDDEN_CATEGORIES.includes(c.slug));
  }, []);
}

/** One project by its slug, with gallery, tools, and the other projects on the same channel. */
export function useProject(slug) {
  return useQuery(async () => {
    const { data: project, error } = await supabase.from('projects').select(PROJECT_FIELDS).eq('slug', slug).maybeSingle();
    if (error) throw error;
    if (!project) return null;
    const [media, tools, siblings] = await Promise.all([
      supabase.from('project_media').select('id, storage_path, kind, caption, alt_text, is_cover, sort_order, device').eq('project_id', project.id).order('sort_order'),
      supabase.from('project_tools').select('tool:tools ( name, kind )').eq('project_id', project.id),
      project.category
        ? supabase.from('projects').select('title, slug, summary, thumbnail_path').eq('category_id', project.category.id).neq('id', project.id).order('sort_order').limit(4)
        : Promise.resolve({ data: [] }),
    ]);
    // a channel with only this show on it: suggest other shows instead, so the end frame isn't empty
    let more = siblings.data || [];
    let moreFromChannel = true;
    if (more.length < 2) {
      const others = await supabase.from('projects').select('title, slug, summary, thumbnail_path').neq('id', project.id).order('sort_order').limit(4);
      more = [...more, ...(others.data || []).filter((o) => !more.some((m) => m.slug === o.slug))].slice(0, 4);
      moreFromChannel = false;
    }
    return {
      ...project,
      media: media.data || [],
      tools: (tools.data || []).map((t) => t.tool?.name).filter(Boolean),
      siblings: more,
      moreFromChannel,
    };
  }, [slug]);
}
