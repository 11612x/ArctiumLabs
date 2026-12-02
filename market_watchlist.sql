-- Baltic watchlist tables. Run once in the Supabase SQL editor.
-- Any signed-in user can read. Only admin@arctium.so can write.
-- report_date is stored here without a foreign key; the reports table is later.

create table if not exists public.market_series (
  code        text primary key,
  name        text not null,
  grp         text not null,
  unit        text not null check (unit in ('pts','$/d','$/t')),
  description text,
  note_key    text not null,
  sort_order  int  not null
);

create table if not exists public.market_prints (
  code        text not null references public.market_series(code) on delete cascade,
  print_date  date not null,
  value       numeric not null,
  source      text not null,
  report_date date,
  updated_at  timestamptz not null default now(),
  primary key (code, print_date)
);

create index if not exists market_prints_date_idx on public.market_prints (print_date);

alter table public.market_series enable row level security;
alter table public.market_prints enable row level security;

drop policy if exists market_series_select on public.market_series;
drop policy if exists market_series_insert on public.market_series;
drop policy if exists market_series_update on public.market_series;
drop policy if exists market_series_delete on public.market_series;
drop policy if exists market_prints_select on public.market_prints;
drop policy if exists market_prints_insert on public.market_prints;
drop policy if exists market_prints_update on public.market_prints;
drop policy if exists market_prints_delete on public.market_prints;

create policy market_series_select on public.market_series
  for select to authenticated
  using (true);

create policy market_series_insert on public.market_series
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'admin@arctium.so');

create policy market_series_update on public.market_series
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@arctium.so')
  with check ((auth.jwt() ->> 'email') = 'admin@arctium.so');

create policy market_series_delete on public.market_series
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@arctium.so');

create policy market_prints_select on public.market_prints
  for select to authenticated
  using (true);

create policy market_prints_insert on public.market_prints
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'admin@arctium.so');

create policy market_prints_update on public.market_prints
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@arctium.so')
  with check ((auth.jwt() ->> 'email') = 'admin@arctium.so');

create policy market_prints_delete on public.market_prints
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@arctium.so');

grant select, insert, update, delete on public.market_series to authenticated;
grant select, insert, update, delete on public.market_prints to authenticated;
