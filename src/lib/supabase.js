import { createClient } from '@supabase/supabase-js';

// The project URL and the public "anon" key are meant to ship to the browser (row-level security
// protects the data), so they live here as defaults. .env.local or CI can still override them.
const url = process.env.REACT_APP_SUPABASE_URL || 'https://ttfgxbiaxvzzhzlxkmqr.supabase.co';
const key =
  process.env.REACT_APP_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0Zmd4YmlheHZ6emh6bHhrbXFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjg0MDAsImV4cCI6MjExMjg0NDQwMH0.AnvO_KTjEhmWSM16cKMfBIfbW2J1pfVn0zYeUntgQIY';

export const supabase = url && key ? createClient(url, key) : null;
