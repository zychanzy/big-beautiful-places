-- Run this in your Supabase SQL editor to set up the schema

create table if not exists places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  lat float not null,
  lng float not null,
  country text,
  province text,
  elevation_m int,
  area_km2 float,
  wikipedia_slug text,
  google_earth_url text,
  created_at timestamptz default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  place_id uuid references places(id) on delete cascade,
  author_name text not null,
  content text not null check (char_length(content) <= 1000),
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table places enable row level security;
alter table comments enable row level security;

-- Public read access
create policy "Public read places" on places for select using (true);
create policy "Public read comments" on comments for select using (true);

-- Public insert for comments (add Turnstile validation in Edge Function for production)
create policy "Public insert comments" on comments for insert with check (true);

-- Rate limit index
create index if not exists comments_place_id_idx on comments (place_id);
create index if not exists comments_created_at_idx on comments (created_at);
