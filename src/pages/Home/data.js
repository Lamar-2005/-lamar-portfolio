// All Home page copy lives here, so it can later come from Supabase (table page_content, page = 'home').
const IMG = `${process.env.PUBLIC_URL}/images/`;

export const HOME_TEXT = {
  welcome: 'Welcome to my',
  reelTitle: 'Pick a reel',
  reelHint: 'Nine channels, one for every kind of work. Hover a channel to preview it on the TV.',
  showingTitle: 'Now showing',
  showingLead: 'Selected projects, from research and screens to code and the stage.',
  kitTitle: 'The kit',
  kitLead: 'The software I design, build and edit with.',
  creditsTitle: 'End Credits.',
  email: 'Lamarshehab01@gmail.com',
  copyright: '© 2026 Lamar Shehab El Din Hamed. No part of this broadcast may be reproduced.',
};

// The nine channels (project categories), in the order they appear on the TV guide.
// `image` is only set where there is real work to show; empty channels play colour bars.
export const CATEGORIES = [
  { id: 'ux-research', number: '1', name: 'UX research', short: 'Research', projects: ['Cairo Governorate Portal', 'AWG athlete app'] },
  { id: '3d-design', number: '2', name: '3D design', short: '3D', projects: [] },
  { id: 'ui-ux-design', number: '3', name: 'UX/UI design', short: 'UX/UI', projects: ['Cairo Governorate Portal redesign', 'AWG athlete app'] },
  { id: 'xr-design', number: '4', name: 'XR design', short: 'XR', projects: [] },
  { id: 'coding', number: '5', name: 'Coding & development', short: 'Code', projects: ['Falcon CPM website', 'EUI Festival website', 'This portfolio'], image: `${IMG}falcon-home.jpg` },
  { id: 'game-ui-ux', number: '6', name: 'Game UI/UX', short: 'Games', projects: [] },
  { id: 'branding', number: '7', name: 'Graphic design & branding', short: 'Brand', projects: ['AWG brand identity', 'Lamar personal brand'] },
  { id: 'photography', number: '8', name: 'Photography', short: 'Photo', projects: ['Two photo series'] },
  { id: 'events', number: '9', name: 'Event planning', short: 'Events', projects: ['Artistic Gymnastics World Cup', 'TEDx', 'Film screening for seniors'], image: `${IMG}still-1.jpg` },
];

// Featured on the Home page "Now showing" strip. Later these come from Supabase (projects table).
export const FEATURED = [
  { slug: 'falcon-cpm', title: 'Falcon CPM', kind: 'Website', category: 'Coding & development', year: '2026', image: `${IMG}falcon-projects.jpg` },
  { slug: 'cairo-governorate-portal', title: 'Cairo Governorate Portal', kind: 'Redesign', category: 'UX research · UX/UI', year: '2026', poster: 'Cairo' },
  { slug: 'awg', title: 'AWG', kind: 'Athlete wellbeing app', category: 'UX/UI · Branding', year: '2027', poster: 'AWG.' },
  { slug: 'tedx-the-unsaid-goodbye', title: 'The Unsaid Goodbye', kind: 'TEDx talk', category: 'Events', year: '2026', image: `${IMG}still-1.jpg` },
  { slug: 'eui-festival', title: 'EUI Festival', kind: 'Website', category: 'Coding & development', year: '2026', poster: 'Fest' },
];

export const STILLS = [
  { src: `${IMG}still-1.jpg`, alt: 'Lamar giving her TEDx talk on stage' },
  { src: `${IMG}still-2.jpg`, alt: 'Lamar in sunglasses with an iced drink' },
  { src: `${IMG}still-3.jpg`, alt: 'A rhythmic gymnast mid-routine with a ball' },
  { src: `${IMG}still-4.jpg`, alt: 'Lamar at the Milestones event' },
];

export const PORTRAIT = `${IMG}lamar-portrait.png`;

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
  { id: 'channels', label: 'Channels' },
  { id: 'now-showing', label: 'Now showing' },
  { id: 'credits', label: 'Credits' },
];
