// All Home page copy lives here, so it can later come from Supabase (table page_content, page = 'home').
const IMG = `${process.env.PUBLIC_URL}/images/`;

export const HOME_TEXT = {
  welcome: 'Welcome to my',
  reelTitle: 'Pick a reel',
  reelHint: 'Eight channels, one for every kind of work. Hover a channel to preview it on the TV.',
  showingTitle: 'Now showing',
  showingLead: 'Selected projects, from research and screens to code and the stage.',
  kitTitle: 'The kit',
  kitLead: 'The software I design, build and edit with.',
  creditsTitle: 'End Credits.',
  email: 'lamarshehab.business@gmail.com',
  copyright: '© 2026 Lamar Shehab El Din Hamed. No part of this broadcast may be reproduced.',
};

// The nine channels (project categories), in the order they appear on the TV guide.
// `image` is only set where there is real work to show; empty channels play colour bars.
export const CATEGORIES = [
  { id: 'ux-research', number: '1', name: 'UX research', short: 'Research', projects: ['IKEA Egypt: The Strategic Pitch', 'Canvas LMS research', 'eBay research', 'Edu Quest game research'] },
  { id: '3d-design', number: '2', name: '3D design', short: '3D', projects: ['Milestones booth', 'Milestones drone', 'Low-poly car'] },
  { id: 'ui-ux-design', number: '3', name: 'UX/UI design', short: 'UX/UI', projects: ['Cult', 'Susho', 'Lamar smartwatch OS', 'Halo TV OS'] },
  { id: 'xr-design', number: '4', name: 'XR design', short: 'XR', projects: [] },
  { id: 'coding', number: '5', name: 'Coding & development', short: 'Code', projects: ['Falcon CPM'], image: `${IMG}falcon-home.jpg` },
  { id: 'game-ui-ux', number: '6', name: 'Game UI/UX', short: 'Games', projects: ['Edu Quest'] },
  { id: 'branding', number: '7', name: 'Graphic design & branding', short: 'Brand', projects: [] },
  { id: 'photography', number: '8', name: 'Photography', short: 'Photo', projects: ['Light, people and places'] },
  { id: 'events', number: '9', name: 'Event planning', short: 'Events', projects: [] },
];

// Featured on the Home page "Now showing" strip, shown until the live list loads from Supabase.
export const FEATURED = [
  { slug: 'falcon-cpm', title: 'Falcon CPM', kind: 'Website', category: 'Coding & development', year: '2026', image: `${IMG}falcon-projects.jpg` },
  { slug: 'cult', title: 'Cult', kind: 'Website', category: 'UX/UI design', year: '2025', image: `${IMG}projects/cult/cover.jpg` },
  { slug: 'susho', title: 'Susho', kind: 'Website', category: 'UX/UI design', year: '2025', image: `${IMG}projects/susho/cover.jpg` },
  { slug: 'lamar-smartwatch-os', title: 'Lamar smartwatch OS', kind: 'App', category: 'UX/UI design', year: '', image: `${IMG}projects/lamar-smartwatch-os/cover.jpg` },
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
  { role: 'Starring', name: 'Falcon CPM, Exhibitors Fabric, Cult' },
  { role: 'Featuring', name: 'Two TEDx events at EUI, two watch parties' },
  { role: 'Behind the camera', name: 'Two photo series, in the edit' },
  { role: 'Crew', name: 'Figma, Adobe Creative Suite, React, Blender' },
  { role: 'Produced by', name: 'Lamar Shehab' },
  { role: 'Filmed on location in', name: 'Cairo, Egypt' },
  { role: 'Special thanks', name: 'EUI' },
];

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lamar-shehab-90a640264' },
];

export const CHAPTERS = [
  { id: 'lamar', label: 'Lamar' },
  { id: 'channels', label: 'Channels' },
  { id: 'now-showing', label: 'Now showing' },
  { id: 'credits', label: 'Credits' },
];
