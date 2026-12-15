// About · a short documentary in four chapters. All the words live here so they can
// move to Supabase (page_content, page = 'about') without touching the layout.
const IMG = `${process.env.PUBLIC_URL}/images/`;

export const ABOUT_CHAPTERS = [
  { id: 'doc-carpet', label: 'Carpet' },
  { id: 'doc-coach', label: 'Coach' },
  { id: 'doc-screen', label: 'Screen' },
  { id: 'doc-label', label: 'Label' },
  { id: 'doc-end', label: 'The end' },
];

export const OPENING = {
  byline: 'A film by Lamar Shehab',
  title: 'Lamar.',
  sub: 'A short documentary in four chapters',
  meta: ['Cairo', '2026', '4 chapters'],
};

export const CHAPTERS = {
  carpet: {
    number: 'Chapter one',
    title: 'The carpet.',
    slug: 'INT. COMPETITION FLOOR',
    photo: { src: `${IMG}still-gymnast.jpg`, alt: 'Lamar competing as a rhythmic gymnast, holding a ball' },
    subtitles: [
      'I was a rhythmic gymnast for sixteen years.',
      'I made the national team and competed at a World Championship.',
      'A routine lasts about ninety seconds. Every detail is seen.',
    ],
  },
  coach: {
    number: 'Chapter two',
    title: 'The coach.',
    slug: 'INT. WADI DEGLA CLUB · AFTERNOON',
    line: 'Now I’m the one holding the stopwatch.',
    subtitles: [
      'These days I coach young gymnasts at Wadi Degla Club.',
      'Same carpet. Other side of the mat.',
    ],
  },
  screen: {
    number: 'Chapter three',
    title: 'The screen.',
    slug: 'INT. THE STUDIO · LATE',
    shot: { src: `${IMG}falcon-home.jpg`, alt: 'The Falcon CPM website I designed and built, on screen' },
    caption: 'On screen: Falcon CPM, designed and built by me',
    subtitles: [
      'Today I design and build websites, from research in Figma to code in React.',
      'I’m in my fourth year of Digital Art at EUI.',
      'It turns out a website is a routine too: rehearse it until it looks easy.',
    ],
  },
  label: {
    number: 'Chapter four',
    title: 'The label.',
    slug: 'INT. THE ATELIER',
    tag: { brand: 'LAMAR', line: 'Made in Cairo', care: ['Handle with care', 'Do not rush'] },
    subtitles: ['Somewhere along the way I started my own fashion brand.', 'Same instinct. Different fabric.'],
  },
};

export const ON_RECORD = [
  { name: 'Lamar Shehab', role: 'Designer & developer' },
  { name: 'Based in', role: 'Cairo, Egypt' },
  { name: 'Studying', role: 'B.Sc. Digital Art (UX/UI), EUI · Year 4' },
  { name: 'Speaks', role: 'English and Arabic' },
  { name: 'Works in', role: 'Figma, Illustrator, Canva, VS Code, React, CapCut, Blender' },
];

export const ENDING = {
  title: 'To be continued.',
  text: 'Open to UX/UI, web and branding projects and collaborations. Tell me what you are making.',
  email: 'lamarshehab.business@gmail.com',
};
