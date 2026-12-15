// What each category looks like as a TV network: its room, its colour and the tools it runs on.
// Keyed by the category slug in Supabase; the name, number and description come from the database.
export const NETWORKS = {
  'ux-research': { room: 'The lab', color: '#9fd3c7', tools: ['FigJam', 'Figma', 'Google Forms', 'Interviews'] },
  '3d-design': { room: 'The workshop', color: '#c9b6ff', tools: ['Blender'] },
  'ui-ux-design': { room: 'The studio', color: '#f2a7a0', tools: ['Figma', 'Illustrator', 'Prototyping'] },
  'xr-design': { room: 'The holodeck', color: '#7dd3fc', tools: ['WebXR', 'React Three Fiber', 'Blender'] },
  coding: { room: 'The engine room', color: '#7dff9a', tools: ['React', 'VS Code', 'WordPress', 'Shopify', 'Supabase'] },
  'game-ui-ux': { room: 'The arcade', color: '#ffb86b', tools: ['Figma', 'Prototyping'] },
  branding: { room: 'The print shop', color: '#ffd36e', tools: ['Illustrator', 'Figma', 'Canva'] },
  photography: { room: 'The darkroom', color: '#ff8a6d', tools: ['Camera', 'Editing'] },
  events: { room: 'The main stage', color: '#fbe3dd', tools: ['Canva', 'CapCut', 'Planning and logistics'] },
};

export const networkOf = (slug) => NETWORKS[slug] || { room: 'The set', color: '#efe6d6', tools: [] };
