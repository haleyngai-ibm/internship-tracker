-- ============================================================
-- IBM Internship Tracker — Supabase Schema
-- Run this in the Supabase SQL editor to bootstrap your database
-- ============================================================

-- ── Enums ────────────────────────────────────────────────────
create type task_status   as enum ('To Do', 'In Progress', 'Done');
create type task_priority as enum ('high', 'low');
create type contact_tab   as enum ('Done', 'Scheduled', 'Chatting');

-- ── Tasks ────────────────────────────────────────────────────
create table if not exists public.tasks (
  id          text        primary key default gen_random_uuid()::text,
  name        text        not null,
  goals       integer[]   not null default '{}',
  status      task_status not null default 'To Do',
  due_date    date        not null,
  notes       text        not null default '',
  priority    task_priority not null default 'high',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Contacts ─────────────────────────────────────────────────
create table if not exists public.contacts (
  id          text        primary key default gen_random_uuid()::text,
  name        text        not null,
  role        text        not null default '',
  company     text        not null default '',
  date        date        not null default current_date,
  notes       text        not null default '',
  tab         contact_tab not null default 'Scheduled',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Notes ────────────────────────────────────────────────────
create table if not exists public.notes (
  id          text        primary key default gen_random_uuid()::text,
  title       text        not null,
  body        text        not null default '',
  date        date        not null default current_date,
  goal_tag    integer     check (goal_tag between 1 and 4),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Auto-update updated_at ───────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tasks_updated_at
  before update on public.tasks
  for each row execute procedure public.set_updated_at();

create trigger contacts_updated_at
  before update on public.contacts
  for each row execute procedure public.set_updated_at();

create trigger notes_updated_at
  before update on public.notes
  for each row execute procedure public.set_updated_at();

-- ── Row Level Security ───────────────────────────────────────
-- Enable RLS on every table (required for anon key to work safely)
alter table public.tasks    enable row level security;
alter table public.contacts enable row level security;
alter table public.notes    enable row level security;

-- Public read/write policy (single-user intern tracker — no auth required).
-- Swap these for auth.uid() policies once you add Supabase Auth.
create policy "Allow all on tasks"    on public.tasks    for all using (true) with check (true);
create policy "Allow all on contacts" on public.contacts for all using (true) with check (true);
create policy "Allow all on notes"    on public.notes    for all using (true) with check (true);

-- ── Seed Data ────────────────────────────────────────────────
insert into public.tasks (id, name, goals, status, due_date, notes, priority) values
  ('t1',  'Complete IBM onboarding modules',                  '{1}',   'Done',        '2025-06-07', 'All 8 modules completed',              'high'),
  ('t2',  'Set up Bob Tools development environment',         '{1}',   'Done',        '2025-06-10', 'VSCode + extensions installed',         'high'),
  ('t3',  'Conduct UX research interviews (5 participants)',   '{1,3}', 'In Progress', '2025-06-28', '3/5 interviews completed',              'high'),
  ('t4',  'Redesign Bob Evaluation Dashboard wireframes',     '{2}',   'In Progress', '2025-07-05', 'Low-fi wireframes in Figma',            'high'),
  ('t5',  'Build interactive prototype in Figma',             '{3}',   'To Do',       '2025-07-12', 'Based on approved wireframes',          'high'),
  ('t6',  'Prototype usability testing with 5 designers',     '{1,3}', 'To Do',       '2025-07-19', 'Coordinate with design team',           'high'),
  ('t7',  'Prepare elevator pitch deck',                      '{4}',   'In Progress', '2025-07-10', '3-minute format',                       'high'),
  ('t8',  'Case study presentation draft',                    '{4}',   'To Do',       '2025-07-25', 'Include ROI metrics',                   'high'),
  ('t9',  'Read IBM Design Language documentation',           '{1,2}', 'In Progress', '2025-06-20', 'Carbon Design System sections',         'low'),
  ('t10', 'Attend IBM internal design critique',              '{2,3}', 'To Do',       '2025-06-27', 'Weekly session Fridays',                'low'),
  ('t11', 'Document research synthesis findings',             '{1,3}', 'To Do',       '2025-07-03', 'Affinity diagram output',               'low'),
  ('t12', 'Review competitor dashboard benchmarks',           '{2}',   'Done',        '2025-06-15', 'Salesforce, ServiceNow reviewed',       'low'),
  ('t13', 'Write weekly progress blog post',                  '{4}',   'To Do',       '2025-07-18', 'IBM intern blog platform',              'low'),
  ('t14', 'Explore IBM AI tools (watsonx)',                   '{1}',   'To Do',       '2025-07-08', 'Sandbox environment access',            'low')
on conflict (id) do nothing;

insert into public.contacts (id, name, role, company, date, notes, tab) values
  ('n1', 'Nina Chu',    'Innovation Engineer', 'Financial Services ', '2025-06-05', 'Met at onboarding. Key contact for design reviews.',        'Done'),
  ('n2', 'Marcus Webb',   'Design Manager',     'IBM Watson',        '2025-06-12', 'Discussed internship goals and roadmap.',                    'Done'),
  ('n3', 'Priya Patel',   'Research Scientist', 'IBM Research',      '2025-06-20', 'UX research methods discussion scheduled.',                  'Scheduled'),
  ('n4', 'James Okafor',  'Product Manager',    'IBM Cloud',         '2025-06-25', 'Coffee chat about PM → Design transition.',                  'Scheduled'),
  ('n5', 'Lena Müller',   'Design Engineer',    'IBM Carbon Team',   '2025-07-01', 'Ongoing Slack conversation about Carbon components.',        'Chatting'),
  ('n6', 'Alex Nguyen',   'UX Intern',          'IBM Bob Team',      '2025-06-08', 'Fellow intern, collaborating on prototype testing.',         'Chatting')
on conflict (id) do nothing;

insert into public.notes (id, title, body, date, goal_tag) values
  ('note1', 'Onboarding Reflections',      'First week at IBM was incredible. The culture of innovation is palpable. Key takeaway: IBM Design Thinking is deeply embedded in every team workflow. Need to revisit the Design Thinking Field Guide.',                                                            '2025-06-06', 1),
  ('note2', 'Dashboard Redesign Insights', 'After reviewing the current Bob Evaluation Dashboard, identified 3 core pain points: (1) information overload on main screen, (2) unclear status indicators, (3) no quick-action shortcuts. Proposed card-based layout to manager.',                            '2025-06-13', 2),
  ('note3', 'Prototype Testing Notes',     'Completed 3 of 5 usability sessions. Common themes: users want keyboard shortcuts, darker contrast on hover states, and collapsible sidebar. Will iterate wireframes before next round.',                                                                        '2025-06-22', 3),
  ('note4', 'Elevator Pitch Draft',        'Opening hook: "What if every IBM intern could visualize their impact in real time?" Core message: internship tracker as a product, not just a tool. Closing with measurable outcomes and business value proposition.',                                           '2025-06-28', 4)
on conflict (id) do nothing;
