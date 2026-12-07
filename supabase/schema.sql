create extension if not exists pgcrypto;

create table if not exists search_events (
  id bigint generated always as identity primary key,
  query text not null default '',
  place_slug text,
  clicked boolean not null default false,
  ts timestamptz not null default now()
);
create index if not exists search_events_ts on search_events (ts);

create table if not exists community_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  place_slug text not null,
  kind text not null check (kind in ('crowd', 'weather', 'road')),
  value text not null,
  flagged boolean not null default false,
  ts timestamptz not null default now()
);
create index if not exists community_reports_place_ts on community_reports (place_slug, ts);
create index if not exists community_reports_user_ts on community_reports (user_id, ts);

create table if not exists alerts (
  id bigint generated always as identity primary key,
  email text not null,
  place_slug text not null,
  threshold int not null check (threshold between 50 and 95),
  token uuid not null default gen_random_uuid(),
  last_sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (email, place_slug)
);

alter table search_events enable row level security;
alter table community_reports enable row level security;
alter table alerts enable row level security;
