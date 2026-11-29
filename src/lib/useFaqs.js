import { useEffect, useState } from 'react';
import { supabase } from './supabase';

/** FAQ rows from the Supabase `faqs` table, falling back to the local copy. */
export default function useFaqs(fallback) {
  const [faqs, setFaqs] = useState(fallback);
  const [source, setSource] = useState('local');

  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    supabase
      .from('faqs')
      .select('topic, asker, time, question, direction, answer')
      .eq('is_published', true)
      .order('sort_order')
      .then(({ data, error }) => {
        if (!alive || error || !data || !data.length) return;
        setFaqs(data);
        setSource('supabase');
      });
    return () => {
      alive = false;
    };
  }, []);

  return { faqs, source };
}
