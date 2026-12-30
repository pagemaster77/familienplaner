-- 30.12.: Zwischenspeicher fuer Tagesspruch und Tageshoroskop der Wandanzeige (Migration "daily_extras").
-- Keine Zugriffsregeln: nur die Cloud-Funktion wall-data (Service-Schluessel) liest und schreibt.
create table if not exists public.daily_extras (
  day date not null, kind text not null check (kind in ('quote','horo')), key text not null default '',
  body text not null, author text, lang text not null default 'de', created_at timestamptz not null default now(),
  primary key (day, kind, key));
alter table public.daily_extras enable row level security;
