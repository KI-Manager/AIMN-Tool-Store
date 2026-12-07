-- =====================================================================
-- AIMN Tool Store – Statistik (Tag 49): Ereignisse in der eigenen Datenbank
-- Grundlage: implementierungsplan.md und datenmodell.md, Version V3.6
--
-- WAS DIESE DATEI TUT
--   1. Tabelle events: ein Eintrag je Ereignis aus dem Messplan
--      (page_view, view_item, add_to_cart, remove_from_cart, view_cart,
--      begin_checkout, purchase). Keine Namen, keine E-Mail, keine Konto-ID, keine IP.
--   2. Rechte: Besucher und Kunden dürfen nur EINTRAGEN (nur erlaubte
--      Spalten), nicht lesen. Lesen und Löschen darf nur der Admin.
--      Der Admin selbst wird nicht gezählt (auch die Datenbank prüft das).
--   3. Schutz: feste Werte und Längen, Zeit setzt der Server,
--      höchstens 60 Ereignisse je Sitzung und Minute.
--   4. Speicherdauer 30 Tage: täglicher Löschauftrag mit pg_cron, falls die
--      Erweiterung eingeschaltet ist; zusätzlich Löschknopf für den Admin.
--   5. Auswertung analytics_summary(): Kennzahlen und Trichter, nur für den
--      Admin, gerechnet in der Datenbank (keine Einzelereignisse im Browser).
--
-- Gespeichert wird nur nach der Einwilligung im Banner (§ 25 TDDDG).
-- Das prüft die Website; die Datenbank kann es nicht sehen.
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql (diese)
--   5. abtest.sql (Tag 51). Achtung: Diese Datei setzt die Rechte von events
--      neu; nach jeder erneuten Ausführung auch abtest.sql wieder ausführen.
--   Optional vorher: Database > Extensions > "pg_cron" einschalten, dann
--   legt diese Datei den täglichen Löschauftrag selbst an.
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Tabelle -------------------------------------------------------------
create table if not exists public.events (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  session_id     uuid not null,
  event_name     text not null
                 constraint events_name_check
                 check (event_name in ('page_view', 'view_item', 'add_to_cart',
                                       'remove_from_cart', 'view_cart', 'begin_checkout',
                                       'purchase')),
  -- nur der Pfad der Seite, ohne ?… und #…
  page_path      text not null
                 constraint events_page_path_format
                 check (char_length(page_path) between 1 and 200
                        and page_path ~ '^/[^?#[:space:][:cntrl:]]*$'),
  item_id        text
                 constraint events_item_id_format
                 check (item_id is null or item_id ~ '^[a-z0-9-]{1,40}$'),
  quantity       integer
                 constraint events_quantity_range
                 check (quantity is null or quantity between 0 and 100),
  value_cents    integer
                 constraint events_value_range
                 check (value_cents is null or value_cents between 0 and 10000000),
  transaction_id text
                 constraint events_transaction_id_format
                 check (transaction_id is null or transaction_id ~ '^[A-Z0-9-]{1,40}$'),
  coupon_used    boolean
);

-- Bonus (V3.7): begin_checkout (Kasse begonnen). Bestehende Tabellen bekommen
-- die erweiterte Prüfregel; vorhandene Zeilen bleiben unverändert gültig.
alter table public.events drop constraint if exists events_name_check;
alter table public.events add constraint events_name_check
  check (event_name in ('page_view', 'view_item', 'add_to_cart', 'remove_from_cart',
                        'view_cart', 'begin_checkout', 'purchase'));

create index if not exists events_created_at_idx         on public.events (created_at);
create index if not exists events_session_created_at_idx on public.events (session_id, created_at);
create index if not exists events_name_created_at_idx    on public.events (event_name, created_at);


-- 2. Schutz beim Eintragen: Server-Zeit, Ratenbegrenzung je Sitzung ------
create or replace function public.events_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := pg_catalog.now();   -- Zeit nie aus dem Browser
  if (select pg_catalog.count(*) from public.events
      where session_id = new.session_id
        and created_at > pg_catalog.now() - interval '1 minute') >= 60 then
    raise exception 'AIMN_RATE_LIMIT' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.events_before_insert() from public, anon, authenticated;

drop trigger if exists events_before_insert on public.events;
create trigger events_before_insert
  before insert on public.events
  for each row execute function public.events_before_insert();


-- 3. Rechte (Schloss 1: grant) --------------------------------------------
revoke all on table public.events from public, anon, authenticated;

-- Eintragen: nur diese Spalten (id und created_at setzt die Datenbank)
grant insert (session_id, event_name, page_path, item_id, quantity,
              value_cents, transaction_id, coupon_used)
  on table public.events to anon, authenticated;

-- Lesen und Löschen: nur Angemeldete, RLS lässt nur den Admin durch
grant select, delete on table public.events to authenticated;


-- 4. Zugriffsregeln (Schloss 2: Row Level Security) ----------------------
alter table public.events enable row level security;

-- Eintragen: alle außer dem Admin (der Admin zählt nicht mit)
drop policy if exists events_insert on public.events;
create policy events_insert on public.events
  for insert to anon, authenticated
  with check (not (select public.is_admin()));

drop policy if exists events_select_admin on public.events;
create policy events_select_admin on public.events
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists events_delete_admin on public.events;
create policy events_delete_admin on public.events
  for delete to authenticated
  using ((select public.is_admin()));


-- 5. Löschen -------------------------------------------------------------
-- 5.1 Älter als 30 Tage löschen (für den Löschauftrag und den Admin-Knopf)
create or replace function public.purge_old_events()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  -- Über die Website nur für den Admin; der Löschauftrag läuft als postgres
  if (select auth.role()) in ('anon', 'authenticated') and not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;
  delete from public.events where created_at < pg_catalog.now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.purge_old_events() from public, anon;
grant  execute on function public.purge_old_events() to authenticated;

-- 5.2 Alle Ereignisse löschen (Testdaten vor dem Livegang), nur Admin
create or replace function public.clear_events()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;
  delete from public.events where true;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.clear_events() from public, anon;
grant  execute on function public.clear_events() to authenticated;

-- 5.3 Täglicher Löschauftrag um 03:17 UTC, nur wenn pg_cron eingeschaltet ist
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('aimn-events-30-tage', '17 3 * * *',
                          'select public.purge_old_events()');
    raise notice 'Löschauftrag aimn-events-30-tage ist eingerichtet.';
  else
    raise notice 'pg_cron ist nicht eingeschaltet: Bitte im Dashboard "Älter als 30 Tage löschen" nutzen oder pg_cron einschalten und diese Datei erneut ausführen.';
  end if;
end $$;


-- 6. Auswertung (nur Admin) ----------------------------------------------
--    security invoker: läuft mit den Rechten der aufrufenden Person,
--    RLS gilt also. Zusätzlich klare Fehlermeldung für Nicht-Admins.
--    Quoten je Sitzung; Zeitraum 1 bis 30 Tage.
create or replace function public.analytics_summary(p_days integer default 30)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_days   integer := least(greatest(coalesce(p_days, 30), 1), 30);
  v_result jsonb;
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;

  with e as (
    select * from public.events
    where created_at >= pg_catalog.now() - pg_catalog.make_interval(days => v_days)
  ),
  s as (
    select session_id,
           pg_catalog.bool_or(event_name = 'page_view')   as pv,
           pg_catalog.bool_or(event_name = 'view_item')   as vi,
           pg_catalog.bool_or(event_name = 'add_to_cart') as ac,
           pg_catalog.bool_or(event_name = 'view_cart')   as vc,
           pg_catalog.bool_or(event_name = 'begin_checkout') as bc,
           pg_catalog.bool_or(event_name = 'purchase')    as pu
    from e group by session_id
  )
  select pg_catalog.jsonb_build_object(
    'days',               v_days,
    'events',             (select pg_catalog.count(*) from e),
    'sessions',           (select pg_catalog.count(*) from s),
    'sessions_page_view', (select pg_catalog.count(*) from s where pv),
    'sessions_view_item', (select pg_catalog.count(*) from s where vi),
    'sessions_cart',      (select pg_catalog.count(*) from s where ac),
    'sessions_view_cart', (select pg_catalog.count(*) from s where vc),
    'sessions_checkout',  (select pg_catalog.count(*) from s where bc),
    'sessions_purchase',  (select pg_catalog.count(*) from s where pu),
    'sessions_abandon',   (select pg_catalog.count(*) from s where ac and not pu),
    'orders',             (select pg_catalog.count(*) from e where event_name = 'purchase'),
    'orders_coupon',      (select pg_catalog.count(*) from e where event_name = 'purchase' and coupon_used),
    'revenue_cents',      (select coalesce(pg_catalog.sum(value_cents), 0) from e where event_name = 'purchase'),
    'by_event', coalesce((select pg_catalog.jsonb_object_agg(event_name, n)
                          from (select event_name, pg_catalog.count(*) as n from e group by event_name) x), '{}'::jsonb),
    'top_viewed', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', item_id, 'n', n) order by n desc, item_id)
                            from (select item_id, pg_catalog.count(*) as n from e
                                  where event_name = 'view_item' and item_id is not null
                                  group by item_id order by n desc, item_id limit 5) x), '[]'::jsonb),
    'top_added', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', item_id, 'n', n) order by n desc, item_id)
                           from (select item_id, coalesce(pg_catalog.sum(quantity), pg_catalog.count(*)) as n from e
                                 where event_name = 'add_to_cart' and item_id is not null
                                 group by item_id order by n desc, item_id limit 5) x), '[]'::jsonb),
    'per_day', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('day', d, 'sessions', n) order by d)
                         from (select (created_at at time zone 'Europe/Berlin')::date as d,
                                      pg_catalog.count(distinct session_id) as n
                               from e group by 1) x), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;
revoke execute on function public.analytics_summary(integer) from public, anon;
grant  execute on function public.analytics_summary(integer) to authenticated;


-- 7. Kontrolle (ändert nichts) --------------------------------------------
select
  has_any_column_privilege('anon', 'public.events', 'insert')            as anon_darf_eintragen_true,
  has_table_privilege('anon', 'public.events', 'select')                 as anon_darf_lesen_false,
  has_function_privilege('anon', 'public.analytics_summary(integer)', 'execute') as anon_darf_auswerten_false,
  (select relrowsecurity from pg_class where oid = 'public.events'::regclass)    as rls_an_true,
  exists (select 1 from pg_extension where extname = 'pg_cron')          as pg_cron_an;
