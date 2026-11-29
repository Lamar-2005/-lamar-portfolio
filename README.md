# Lamar · Portfolio

My film-themed portfolio website, built with **Create React App** and **Supabase**.

## Run it

```bash
npm install
npm start        # http://localhost:3000
npm run build    # production build in /build
```

## Supabase

The site reads page text from Supabase (table `page_content`). Until the keys are added it shows its built-in copy.

1. Copy `.env.example` to `.env.local`.
2. Paste your project URL and anon key (Supabase > Project Settings > API).
3. Run `supabase/page_content.sql` in the Supabase SQL editor.
4. Restart `npm start`.

## Project structure

```
src/
  components/   Nav, Preloader (each with its own CSS)
  pages/Home/   Home.js, Home.css, data.js (all copy), useReel.js, PlayerBar.js, sections/
  lib/          Supabase client + useContent hook
  styles/       tokens.css (colours, fonts), base.css
```

## Pages

| Page | Status |
| --- | --- |
| Preloader (full-screen clapperboard) | Done |
| Top navigation | Done |
| Home (horizontal film reel, built 1:1 from the Figma frame) | Done |
| About, All Projects, Categories, Project Details, Case Study, Contact, CV, FAQ, Thank You, 404 | Next |

The Home page scrolls sideways like a film reel on desktop and stacks vertically on tablet and mobile.
