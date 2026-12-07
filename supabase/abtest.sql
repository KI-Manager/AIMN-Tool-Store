-- =====================================================================
-- AIMN Tool Store – A/B-Test (Tag 51): Variante je Ereignis
-- Grundlage: ab-test-konzept.md und datenmodell.md, Version V3.10
--
-- WAS DIESE DATEI TUT
--   1. Tabelle events bekommt zwei Spalten: experiment (Name des Tests)
--      und variant ('A' oder 'B'). Beide leer oder beide gefüllt.
--   2. Rechte: Besucher und Kunden dürfen die zwei Spalten mit EINTRAGEN.
--      Lesen bleibt wie bisher nur beim Admin.
--   3. Auswertung ab_test_summary(): Sitzungen, Quoten und Datenqualität
--      je Variante, nur für den Admin, gerechnet in der Datenbank.
--
-- Die Variante wird nur nach der Einwilligung im Banner vergeben und
-- gesendet (§ 25 TDDDG). Das prüft die Website; die Datenbank kann es
-- nicht sehen. Keine Namen, keine E-Mail, keine Konto-ID.
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql (diese)
--   WICHTIG: statistik.sql setzt die Rechte von events neu. Wer
--   statistik.sql noch einmal ausführt, muss danach auch diese Datei
--   noch einmal ausführen.
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Spalten --------------------------------------------------------------
alter table public.events add column if not exists experiment text;
alter table public.events add column if not exists variant    text;

alter table public.events drop constraint if exists events_experiment_format;
alter table public.events add constraint events_experiment_format
  check (experiment is null or experiment ~ '^[a-z0-9-]{1,40}$');

alter table public.events drop constraint if exists events_variant_check;
alter table public.events add constraint events_variant_check
  check (variant is null or variant in ('A', 'B'));

-- beide leer (kein Test) oder beide gefüllt (Test läuft)
alter table public.events drop constraint if exists events_experiment_variant_pair;
alter table public.events add constraint events_experiment_variant_pair
  check ((experiment is null) = (variant is null));

create index if not exists events_experiment_idx
  on public.events (experiment, session_id) where experiment is not null;


-- 2. Rechte ---------------------------------------------------------------
-- Nur Eintragen der zwei neuen Spalten; die übrigen Rechte setzt statistik.sql.
grant insert (experiment, variant) on table public.events to anon, authenticated;


-- 3. Auswertung (nur Admin) -------------------------------------------------
--    security invoker: läuft mit den Rechten der aufrufenden Person, RLS gilt.
--    Hauptkennzahl laut Konzept: Sitzungen mit view_item UND add_to_cart
--    geteilt durch Sitzungen mit view_item, je Variante.
--    Leitplanke: Sitzungen mit view_item UND purchase geteilt durch
--    Sitzungen mit view_item.
create or replace function public.ab_test_summary(p_experiment text)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_result jsonb;
  v_first  timestamptz;
  v_last   timestamptz;
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;
  if p_experiment is null or p_experiment !~ '^[a-z0-9-]{1,40}$' then
    raise exception 'AIMN_BAD_EXPERIMENT' using errcode = '22023';
  end if;

  select pg_catalog.min(created_at), pg_catalog.max(created_at)
    into v_first, v_last
    from public.events where experiment = p_experiment;

  with e as (
    select * from public.events where experiment = p_experiment
  ),
  s as (
    select session_id,
           pg_catalog.min(variant) as variant,
           pg_catalog.count(distinct variant) as n_variants,
           pg_catalog.bool_or(event_name = 'view_item')   as vi,
           pg_catalog.bool_or(event_name = 'add_to_cart') as ac,
           pg_catalog.bool_or(event_name = 'purchase')    as pu
    from e group by session_id
  ),
  clean as (select * from s where n_variants = 1),
  per as (
    select variant,
           pg_catalog.count(*)                          as sessions,
           pg_catalog.count(*) filter (where vi)        as sessions_view_item,
           pg_catalog.count(*) filter (where vi and ac) as sessions_item_cart,
           pg_catalog.count(*) filter (where vi and pu) as sessions_item_purchase
    from clean group by variant
  ),
  dup as (
    -- gleiche Sitzung, gleiches Ereignis, gleiche Seite und gleiches Produkt in derselben Sekunde
    select pg_catalog.count(*) - pg_catalog.count(distinct (session_id, event_name, page_path,
             coalesce(item_id, ''), pg_catalog.date_trunc('second', created_at))) as n
    from e
  )
  select pg_catalog.jsonb_build_object(
    'experiment',      p_experiment,
    'first_event',     v_first,
    'last_event',      v_last,
    'events',          (select pg_catalog.count(*) from e),
    'variants',        coalesce((select pg_catalog.jsonb_object_agg(variant, pg_catalog.jsonb_build_object(
                          'sessions',               sessions,
                          'sessions_view_item',     sessions_view_item,
                          'sessions_item_cart',     sessions_item_cart,
                          'sessions_item_purchase', sessions_item_purchase)) from per), '{}'::jsonb),
    -- Datenqualität (Konzept, Abschnitt 6, P4 und P5)
    'sessions_mixed',  (select pg_catalog.count(*) from s where n_variants > 1),
    'events_without_variant',
                       (select pg_catalog.count(*) from public.events
                         where experiment is null and v_first is not null
                           and created_at between v_first and v_last),
    'duplicates',      (select n from dup)
  ) into v_result;

  return v_result;
end;
$$;
revoke execute on function public.ab_test_summary(text) from public, anon;
grant  execute on function public.ab_test_summary(text) to authenticated;


-- 4. Kontrolle (ändert nichts) --------------------------------------------
select
  has_column_privilege('anon', 'public.events', 'variant', 'insert')     as anon_darf_variante_eintragen_true,
  has_column_privilege('anon', 'public.events', 'experiment', 'insert')  as anon_darf_test_eintragen_true,
  has_table_privilege('anon', 'public.events', 'select')                 as anon_darf_lesen_false,
  has_function_privilege('anon', 'public.ab_test_summary(text)', 'execute') as anon_darf_auswerten_false;
