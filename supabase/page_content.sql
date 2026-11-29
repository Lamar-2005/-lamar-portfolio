-- Page text for the portfolio. Each row is one piece of copy on one page.
create table if not exists public.page_content (
  id bigint generated always as identity primary key,
  page text not null,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  unique (page, key)
);

alter table public.page_content enable row level security;

-- Visitors can read; only a logged-in admin can change it.
create policy "Anyone can read page content" on public.page_content
  for select using (true);
create policy "Admins can manage page content" on public.page_content
  for all to authenticated using (true) with check (true);

insert into public.page_content (page, key, value) values
  ('home', 'welcome', 'Welcome to my'),
  ('home', 'script', 'Portfolio'),
  ('home', 'reelTitle', 'Pick a reel'),
  ('home', 'reelHint', 'Hover a ticket to preview it on the TV. Each one opens its own page of projects.'),
  ('home', 'btsTitle', 'Behind the scenes'),
  ('home', 'btsLead', 'A former gymnast turned UX/UI designer, event planner, and creative. I love turning ideas into experiences and stories into something people can feel.'),
  ('home', 'btsBody', 'Before screens there was the gym floor. I grew up in rhythmic gymnastics and still coach it at Wadi Degla Club. Every routine is a story with a beginning, a middle and a landing, and I design the same way.'),
  ('home', 'kitTitle', 'The kit'),
  ('home', 'kitLead', 'The software I design, build and edit with.'),
  ('home', 'creditsTitle', 'End Credits.'),
  ('home', 'producedBy', 'Lamar Shehab'),
  ('home', 'location', 'Cairo, Egypt'),
  ('home', 'email', 'Lamarshehab01@gmail.com')
on conflict (page, key) do update set value = excluded.value, updated_at = now();

-- Contact form messages (box office tickets).
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  project_type text not null default 'other',
  message text not null check (char_length(message) between 10 and 600),
  ticket_no text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

-- Anyone can send a message; only the logged-in admin can read or change them.
create policy "Anyone can send a message" on public.messages
  for insert with check (true);
create policy "Admins can read messages" on public.messages
  for select to authenticated using (true);
create policy "Admins can update messages" on public.messages
  for update to authenticated using (true);

-- FAQ page (the Q&A screenplay).
create table if not exists public.faqs (
  id bigint generated always as identity primary key,
  topic text not null check (topic in ('work', 'process', 'time')),
  asker text not null,
  time text not null default 'NIGHT',
  question text not null,
  direction text,
  answer text not null,
  sort_order int not null default 0,
  is_published boolean not null default true
);

alter table public.faqs enable row level security;

create policy "Anyone can read published FAQs" on public.faqs
  for select using (is_published);
create policy "Admins can manage FAQs" on public.faqs
  for all to authenticated using (true) with check (true);

insert into public.faqs (topic, asker, time, question, direction, answer, sort_order) values
  ('work', 'AUDIENCE MEMBER, FRONT ROW', 'NIGHT', 'So what do you actually do?', 'counting on her fingers', 'UX research and UX/UI design, websites I design and code, branding, 3D and XR, photography, and event planning. Nine channels, one person.', 1),
  ('work', 'A SMALL BUSINESS OWNER', 'NIGHT', 'Will I be working with a whole team?', 'smiles', 'Just me. You work with me directly, from the first call to the final file.', 2),
  ('work', 'SOMEONE IN THE BACK', 'NIGHT', 'Can you design in Arabic too?', 'switches languages mid-sentence', 'Yes. I’m fluent in Arabic and English, and I design right-to-left layouts properly, not just flipped. The Cairo Governorate Portal case study has screens in both.', 3),
  ('process', 'A DESIGN STUDENT', 'LATER', 'What does your process look like?', 'pulls up a wireframe', 'Research first: who it’s for and what they need. Then wireframes, then the visual design, then I build it and test it. You see it at every stage, so nothing is a surprise at the end.', 4),
  ('process', 'A DEVELOPER, ARMS CROSSED', 'LATER', 'Do you code your own designs, or just design them?', 'opens VS Code', 'I code them. HTML, CSS, JavaScript and React, and WordPress or Shopify when that fits the project better.', 5),
  ('process', 'A FUTURE CLIENT', 'LATER', 'What do you need from me to start?', 'hands over a short list', 'What the project is, who it’s for, a few examples you like, and your deadline. If you already have a logo, photos or text, even better.', 6),
  ('time', 'THE SAME FUTURE CLIENT', 'LATE', 'And how much does it cost?', 'honestly', 'Every project is different, so I quote after a short call, based on its size and what’s included.', 7),
  ('time', 'THE PRODUCER', 'LATE', 'How long does a website take?', 'checks the calendar', 'It depends on the size. After our first call I’ll give you a clear timeline before we start, and I stick to it.', 8),
  ('time', 'EVERYONE AT ONCE', 'LAST SCENE', 'Okay, how do we start?', 'points at the exit sign', 'Book a screening on the Contact page. Tell me what you’re making and I’ll get back to you to talk it through.', 9);
