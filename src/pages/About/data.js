// About · the contact sheets. Every roll is a chapter of Lamar's life, printed as a strip of film.
// Frames marked `pick` get circled in red grease pencil; `note` is what's written beside them.
// New photos slot in here: add a frame with its src, alt and (optionally) a note.
const IMG = `${process.env.PUBLIC_URL}/images/`;

export const INTRO = {
  eyebrow: 'About · the reel',
  title: 'Lamar.',
  lede: 'Before I designed screens, I spent sixteen years on a competition carpet.',
  body: 'I’m a UX/UI designer and front-end developer in Cairo, a former national-team rhythmic gymnast, a TEDx speaker and the founder of Milestones. These are the rolls of film from everything in between.',
  portrait: { src: `${IMG}lamar-portrait.png`, alt: 'Portrait of Lamar Shehab' },
};

export const ROLLS = [
  {
    id: 'roll-carpet',
    roll: '01',
    title: 'The carpet.',
    years: 'sixteen years',
    text: [
      'I was a rhythmic gymnast for sixteen years and made the Egyptian national team.',
      'In 2019 I competed at the World Championships in Moscow. A routine lasts about ninety seconds, and every detail is seen.',
      'Since 2024 I coach young gymnasts at Wadi Degla Club. Same carpet, other side of the mat.',
    ],
    frames: [
      { src: `${IMG}about/gymnast-medals.jpg`, alt: 'Young Lamar biting a medal after a competition', pick: true, note: 'Where it started' },
      { src: `${IMG}still-gymnast.jpg`, alt: 'Lamar mid-routine with a ball' },
      { src: `${IMG}about/coach-pharaohs-cup.jpg`, alt: 'Lamar with her gymnast at the Pharaohs Cup', wide: true },
      { src: `${IMG}about/coach-medal.jpg`, alt: 'Lamar hugging her gymnast holding a silver medal', pick: true, note: 'Coach now' },
    ],
  },
  {
    id: 'roll-stage',
    roll: '02',
    title: 'The stage.',
    years: '2025 – 2026',
    text: [
      'I gave a TEDx talk, “The Unsaid Goodbye”, about leaving a version of yourself behind.',
      'I was PR head and host of TEDx EUI · Imprint (2025), curation head of TEDx EUI · The Unspoken (2026), and helped organise four Artistic Gymnastics World Cups in Egypt.',
    ],
    frames: [
      { src: `${IMG}still-1.jpg`, alt: 'Lamar giving her TEDx talk on stage', wide: true },
      { src: `${IMG}about/tedx-flowers.jpg`, alt: 'Lamar sitting on the TEDx letters holding flowers', pick: true, note: 'The Unsaid Goodbye' },
      { src: `${IMG}about/tedx-sign.jpg`, alt: 'Lamar next to the TEDx sign with her team lanyard' },
      { src: `${IMG}about/global-entrepreneurship-festival.jpg`, alt: 'Lamar at the Global Entrepreneurship Festival' },
    ],
  },
  {
    id: 'roll-label',
    roll: '03',
    title: 'The label.',
    years: '2025 – now',
    text: ['In 2025 I opened my own fashion brand, Milestones. Same instinct, different fabric.'],
    frames: [
      { src: `${IMG}about/milestones-moodboard.jpg`, alt: 'Notebook and a moodboard of tops on an iPad, planning a collection' },
      { src: `${IMG}about/milestones-lokamania.jpg`, alt: 'Lamar holding the Milestones sign at the Lokamania pop-up', pick: true, note: 'Milestones at Lokamania' },
      { src: `${IMG}about/milestones-embroidered.jpg`, alt: 'An embroidered Milestones jacket shot at night' },
      { src: `${IMG}about/milestones-shawl.jpg`, alt: 'Close-up of a woven Milestones shawl' },
      { src: `${IMG}about/milestones-stairs.jpg`, alt: 'Two models in Milestones coats on a staircase', pick: true, note: 'Winter shoot' },
      { src: `${IMG}about/milestones-mirror.jpg`, alt: 'Lamar taking a mirror photo at a Milestones event' },
    ],
  },
  {
    id: 'roll-screen',
    roll: '04',
    title: 'The screen.',
    years: '2023 – now',
    text: [
      'Now I design and build: research in FigJam, interfaces in Figma, code in React.',
      'Fourth year of Digital Art (UX/UI) at EUI, UX/UI internships at ITI (2025) and Asset (2026). It turns out a website is a routine too: rehearse it until it looks easy.',
    ],
    projects: true, // this roll is printed from the work itself
  },
];

export const ENDING = {
  title: 'To be continued.',
  text: 'Open to UX/UI, web and branding projects and collaborations. Tell me what you are making.',
  email: 'lamarshehab.business@gmail.com',
};
