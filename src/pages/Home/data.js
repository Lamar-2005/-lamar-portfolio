// All Home page copy lives here, so it can later come from Supabase (table page_content, page = 'home').
const IMG = `${process.env.PUBLIC_URL}/images/`;

export const HOME_TEXT = {
  welcome: 'Welcome to my',
  reelTitle: 'Pick a reel',
  reelHint: 'Hover a ticket to preview it on the TV. Each one opens its own page of projects.',
  btsTitle: 'Behind the scenes',
  btsLead:
    'A former gymnast turned UX/UI designer, event planner, and creative. I love turning ideas into experiences and stories into something people can feel.',
  btsBody:
    'Before screens there was the gym floor. I grew up in rhythmic gymnastics and still coach it at Wadi Degla Club. Every routine is a story with a beginning, a middle and a landing, and I design the same way.',
  kitTitle: 'The kit',
  kitLead: 'The software I design, build and edit with.',
  creditsTitle: 'End Credits.',
  email: 'Lamarshehab01@gmail.com',
  copyright: '© 2026 Lamar Shehab El Din Hamed. No part of this broadcast may be reproduced.',
};

export const CHANNELS = [
  {
    id: 'ui-ux',
    number: '1',
    name: 'UI/UX design',
    list: 'Falcon CPM website, Cairo Governorate Portal redesign',
    screenTitle: 'UI/UX',
    screenLine: 'websites & apps',
    image: `${IMG}falcon-home.jpg`,
  },
  {
    id: 'photography',
    number: '2',
    name: 'Photography',
    list: 'Two photo series, coming to the reel soon',
    screenTitle: 'Photo',
    screenLine: 'two series in the edit',
    image: `${IMG}still-gymnast.jpg`,
  },
  {
    id: 'events',
    number: '3',
    name: 'Event planning',
    list: 'Artistic Gymnastics World Cup, TEDx, a film screening for seniors',
    screenTitle: 'Events',
    screenLine: 'world cup, tedx, film night',
    image: `${IMG}still-4.jpg`,
  },
];

export const STILLS = [
  { src: `${IMG}still-1.jpg`, alt: 'Lamar giving her TEDx talk on stage' },
  { src: `${IMG}still-2.jpg`, alt: 'Lamar in sunglasses with an iced drink' },
  { src: `${IMG}still-3.jpg`, alt: 'A rhythmic gymnast mid-routine with a ball' },
  { src: `${IMG}still-4.jpg`, alt: 'Lamar at the Milestones event she organised' },
];

export const PORTRAIT = `${IMG}lamar-portrait.png`;

export const BTS_PHOTOS = [
  { src: `${IMG}still-1.jpg`, alt: 'On stage at TEDx' },
  { src: `${IMG}still-4.jpg`, alt: 'At the Milestones event' },
  { src: `${IMG}still-gymnast.jpg`, alt: 'Rhythmic gymnastics' },
];

export const TOOLS = [
  { id: 'figma', tag: 'DESIGN', name: 'Figma', use: 'Interface design and prototyping' },
  { id: 'illustrator', tag: 'DESIGN', name: 'Adobe Illustrator', use: 'Logos, icons and vector graphics' },
  { id: 'canva', tag: 'DESIGN', name: 'Canva', use: 'Social posts and quick layouts' },
  { id: 'vscode', tag: 'BUILD', name: 'Visual Studio Code', use: 'Coding websites (HTML, CSS, JavaScript)' },
  { id: 'capcut', tag: 'EDIT', name: 'CapCut', use: 'Video editing and reels' },
].map((tool) => ({ ...tool, image: `${IMG}tin-${tool.id}.png` }));

export const CREDITS = [
  { role: 'Directed by', name: 'Lili' },
  { role: 'Starring', name: 'Falcon CPM, Cairo Governorate Portal' },
  { role: 'Featuring', name: 'Artistic Gymnastics World Cup, TEDx, a film night for seniors' },
  { role: 'Behind the camera', name: 'Two photo series, in the edit' },
  { role: 'Crew', name: 'Figma, Adobe Creative Suite, React, Blender' },
  { role: 'Produced by', name: 'Lamar Shehab' },
  { role: 'Filmed on location in', name: 'Cairo, Egypt' },
  { role: 'Special thanks', name: 'Lorem ipsum dolor sit amet' },
];

export const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  { label: 'Behance', href: 'https://www.behance.net/' },
];

export const CHAPTERS = [
  { id: 'lamar', label: 'Lamar' },
  { id: 'behind-the-scenes', label: 'Behind the scenes' },
  { id: 'projects', label: 'Projects' },
  { id: 'credits', label: 'Credits' },
];
