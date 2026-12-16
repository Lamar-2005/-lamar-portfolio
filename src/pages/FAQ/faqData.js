// Local copy of the FAQ. Once Supabase is connected these come from the `faqs` table.
export const TOPICS = [
  { id: 'all', label: 'All scenes' },
  { id: 'work', label: 'Working with me' },
  { id: 'process', label: 'How I work' },
  { id: 'time', label: 'Price & timing' },
];

export const FAQS = [
  {
    topic: 'work',
    asker: 'YOU',
    time: 'NIGHT',
    question: 'So what do you actually do?',
    direction: '',
    answer:
      'UX research and UX/UI design, websites I design and code, branding, 3D, photography, and XR (coming soon). Eight channels, one person.',
  },
  {
    topic: 'work',
    asker: 'YOU',
    time: 'NIGHT',
    question: 'Will I be working with a whole team?',
    direction: '',
    answer: 'Just me. You work with me directly, from the first call to the final file.',
  },
  {
    topic: 'work',
    asker: 'YOU',
    time: 'NIGHT',
    question: 'Can you design in Arabic too?',
    direction: '',
    answer:
      'Yes. I’m fluent in Arabic and English, and I design right-to-left layouts properly, not just flipped.',
  },
  {
    topic: 'process',
    asker: 'A DESIGN STUDENT',
    time: 'LATER',
    question: 'What does your process look like?',
    direction: 'pulls up a wireframe',
    answer:
      'Research first: who it’s for and what they need. Then wireframes, then the visual design, then I build it and test it. You see it at every stage, so nothing is a surprise at the end.',
  },
  {
    topic: 'process',
    asker: 'A DEVELOPER, ARMS CROSSED',
    time: 'LATER',
    question: 'Do you code your own designs, or just design them?',
    direction: 'opens VS Code',
    answer: 'I code them. HTML, CSS, JavaScript and React, and WordPress or Shopify when that fits the project better.',
  },
  {
    topic: 'process',
    asker: 'A FUTURE CLIENT',
    time: 'LATER',
    question: 'What do you need from me to start?',
    direction: '',
    answer:
      'What the project is, who it’s for, a few examples you like, and your deadline. If you already have a logo, photos or text, even better.',
  },
  {
    topic: 'time',
    asker: 'A FUTURE CLIENT',
    time: 'LATE',
    question: 'And how much does it cost?',
    direction: '',
    answer: 'Every project is different, so I quote after a short call, based on its size and what’s included.',
  },
  {
    topic: 'time',
    asker: 'YOU',
    time: 'LATE',
    question: 'How long does a website take?',
    direction: 'checks the calendar',
    answer: 'It depends on the size. After our first call I’ll give you a clear timeline before we start, and I stick to it.',
  },
  {
    topic: 'time',
    asker: 'EVERYONE AT ONCE',
    time: 'LAST SCENE',
    question: 'Okay, how do we start?',
    direction: '',
    answer: 'Book a screening on the Contact page. Tell me what you’re making and I’ll get back to you to talk it through.',
  },
];
