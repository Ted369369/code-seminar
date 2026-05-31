create extension if not exists pgcrypto;

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  interest text,
  source text default 'AlgoPilot website',
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.contacts enable row level security;

drop policy if exists "Allow public contact inserts" on public.contacts;

create policy "Allow public contact inserts"
on public.contacts
for insert
to anon
with check (
  char_length(trim(name)) between 1 and 80
  and char_length(trim(phone)) between 5 and 30
  and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
);

create index if not exists contacts_created_at_idx
on public.contacts (created_at desc);

create index if not exists contacts_email_idx
on public.contacts (lower(email));

grant usage on schema public to anon;
grant insert on public.contacts to anon;
