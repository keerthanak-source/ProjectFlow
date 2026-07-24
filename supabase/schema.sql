create extension if not exists pgcrypto;

create table if not exists public.team_members (
  id text primary key,
  name text not null,
  email text not null unique,
  avatar text,
  initials text not null,
  role text not null,
  department text not null,
  active_projects integer not null default 0,
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  name text not null,
  code text not null unique,
  description text not null default '',
  department text not null,
  lead_id text not null references public.team_members(id),
  status text not null default 'Planning',
  progress integer not null default 0 check (progress between 0 and 100),
  budget numeric(12, 2) not null default 0,
  spent numeric(12, 2) not null default 0,
  start_date date not null,
  end_date date not null,
  active_tasks_count integer not null default 0,
  completed_tasks_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id text not null references public.projects(id) on delete cascade,
  member_id text not null references public.team_members(id) on delete cascade,
  primary key (project_id, member_id)
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  description text not null default '',
  project_id text not null references public.projects(id) on delete cascade,
  assignee_id text not null references public.team_members(id),
  priority text not null default 'Medium',
  status text not null default 'To Do',
  due_date text not null,
  progress integer not null default 0 check (progress between 0 and 100),
  estimated_hours numeric(8, 2) not null default 0,
  logged_hours numeric(8, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id text primary key,
  title text not null,
  category text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  project_id text not null references public.projects(id),
  submitted_by_id text not null references public.team_members(id),
  submitted_date timestamptz not null default now(),
  status text not null default 'Pending',
  receipt_url text,
  notes text
);

create table if not exists public.budgets (
  id text primary key,
  department text not null unique,
  allocated numeric(12, 2) not null default 0,
  spent numeric(12, 2) not null default 0,
  remaining numeric(12, 2) not null default 0,
  project_count integer not null default 0
);

create table if not exists public.notifications (
  id text primary key,
  title text not null,
  message text not null,
  type text not null,
  timestamp text not null,
  read boolean not null default false
);

create table if not exists public.issues (
  id text primary key,
  title text not null,
  description text not null default '',
  severity text not null,
  category text not null,
  project_id text references public.projects(id) on delete set null,
  date text not null
);

alter table public.team_members enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.expenses enable row level security;
alter table public.budgets enable row level security;
alter table public.notifications enable row level security;
alter table public.issues enable row level security;