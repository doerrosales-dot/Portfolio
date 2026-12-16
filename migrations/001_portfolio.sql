create table if not exists profile (
  id integer primary key check (id = 1),
  full_name text not null,
  headline text not null,
  location text not null,
  phone text not null default '',
  email text not null,
  summary text not null,
  hero_image_id integer,
  updated_at timestamptz not null default now()
);

create table if not exists skills (
  id serial primary key,
  label text not null,
  sort_order integer not null default 0
);

create table if not exists experiences (
  id serial primary key,
  title text not null,
  organization text not null,
  period text not null,
  bullets jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0
);

create table if not exists education (
  id serial primary key,
  school text not null,
  detail text not null default '',
  sort_order integer not null default 0
);

create table if not exists projects (
  id serial primary key,
  title text not null,
  description text not null,
  url text not null,
  tags jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0
);

create table if not exists documents (
  id serial primary key,
  title text not null,
  filename text not null,
  mime_type text not null,
  size_bytes integer not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists images (
  id serial primary key,
  title text not null,
  filename text not null,
  mime_type text not null,
  size_bytes integer not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
