import { useEffect, useState } from 'react';
import { supabase } from './supabase';

/** The CV from Supabase (profile, cv_entries, tools, social_links), starting from the local copy. */
export default function useCv(fallback) {
  const [cv, setCv] = useState(fallback);

  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    Promise.all([
      supabase.from('profile').select('full_name, title, bio, email, city').limit(1).maybeSingle(),
      supabase.from('cv_entries').select('kind, title, organisation, start_date, end_date, description, sort_order'),
      supabase.from('tools').select('name, sort_order').order('sort_order'),
      supabase.from('social_links').select('platform, url, sort_order').order('sort_order'),
    ]).then(([p, e, t, s]) => {
      if (!alive) return;
      setCv((prev) => ({
        ...prev,
        profile: p.data ? { ...prev.profile, ...p.data } : prev.profile,
        entries: e.data && e.data.length ? e.data : prev.entries,
        tools: t.data && t.data.length ? t.data.map((x) => x.name) : prev.tools,
        links: s.data ? s.data.filter((x) => x.url) : prev.links,
      }));
    });
    return () => {
      alive = false;
    };
  }, []);

  return cv;
}
