-- =====================================================================
-- AIMN Tool Store – Chatbot-Kosten in der Verwaltung (Tag 53, Teil C)
-- Grundlage: chatbotregeln.md (Abschnitt 6) und datenmodell.md, Version V4.2
--
-- WAS DIESE DATEI TUT
--   1. Leserecht auf chat_log für Angemeldete, aber NUR auf die Zahlenspalten
--      (Zeit, Gesprächs-ID, Status, Aktion, Modell, Tokens, Kosten, Dauer).
--      Fragen und Antworten (question, answer) bleiben gesperrt: Sie sind
--      weiterhin nur im Supabase-Dashboard lesbar.
--   2. Row Level Security: Zeilen sieht nur der Admin (is_admin()).
--      Kunden und Besucher sehen keine einzige Zeile.
--   3. Funktion chat_kosten(): rechnet Kosten, Tokens, Gespräche und Fehler
--      für "heute" und den "laufenden Monat" (deutsche Zeit). Sie läuft mit
--      den Rechten der aufrufenden Person (security invoker), RLS gilt also,
--      und meldet Nicht-Admins zusätzlich einen klaren Fehler.
--
-- HINWEIS: chat_log wird nach 30 Tagen gelöscht (chat.sql). Am 31. eines
--   Monats fehlt deshalb der 1. in der Monatssumme; die Funktion liefert
--   "daten_ab", die Verwaltung zeigt es an.
--
-- MEHRFACH AUSFÜHRBAR, ÄNDERT UND LÖSCHT KEINE DATEN
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql  8. anfragen.sql
--   9. chatkosten.sql (diese)
--   Die Funktion "chat" muss dafür NICHT neu deployed werden.
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Leserecht nur auf die Zahlenspalten ----------------------------------
--    Erst alles zurücknehmen (falls jemand früher mehr vergeben hat),
--    dann gezielt die Spalten ohne Frage und Antwort freigeben.
revoke all on table public.chat_log from public, anon, authenticated;
grant select (id, created_at, conversation_id, status, aktion, model,
              input_tokens, output_tokens, cost_usd, duration_ms)
  on table public.chat_log to authenticated;


-- 2. Row Level Security: nur der Admin sieht Zeilen ------------------------
--    (RLS ist seit chat.sql eingeschaltet; service_role umgeht RLS weiterhin)
drop policy if exists chat_log_select_admin on public.chat_log;
create policy chat_log_select_admin on public.chat_log
  for select to authenticated
  using ((select public.is_admin()));


-- 3. Auswertung (nur Admin) ----------------------------------------------
create or replace function public.chat_kosten()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_jetzt timestamp   := pg_catalog.timezone('Europe/Berlin', pg_catalog.now());
  v_heute timestamptz := pg_catalog.timezone('Europe/Berlin', pg_catalog.date_trunc('day', v_jetzt));
  v_monat timestamptz := pg_catalog.timezone('Europe/Berlin', pg_catalog.date_trunc('month', v_jetzt));
  v_result jsonb;
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;

  with m as (
    select created_at, conversation_id, status, input_tokens, output_tokens, cost_usd
    from public.chat_log
    where created_at >= v_monat
  ),
  -- Kennzahlen je Zeitraum: h = heute, m = laufender Monat
  z as (
    select k.zeitraum,
           pg_catalog.count(m.*)                                        as antworten,
           pg_catalog.count(distinct m.conversation_id)                 as gespraeche,
           coalesce(pg_catalog.sum(m.input_tokens), 0)                  as eingabe,
           coalesce(pg_catalog.sum(m.output_tokens), 0)                 as ausgabe,
           coalesce(pg_catalog.sum(m.cost_usd), 0)                      as kosten,
           coalesce(pg_catalog.round(pg_catalog.sum(m.cost_usd)
                    / nullif(pg_catalog.count(distinct m.conversation_id), 0), 8), 0) as kosten_je_gespraech,
           pg_catalog.count(m.*) filter (where m.status <> 'ok')        as fehler,
           pg_catalog.count(m.*) filter (where m.status = 'gekuerzt')   as gekuerzt,
           pg_catalog.count(m.*) filter (where m.status = 'abgelehnt')  as abgelehnt,
           pg_catalog.count(m.*) filter (where m.status = 'zu_lang')    as zu_lang,
           pg_catalog.count(m.*) filter (where m.status = 'fehler')     as technisch
    from (values ('heute', v_heute), ('monat', v_monat)) as k(zeitraum, ab)
    left join m on m.created_at >= k.ab
    group by k.zeitraum
  ),
  -- teuerstes Gespräch im Monat (nur Zahlen, keine Inhalte)
  g as (
    select conversation_id, pg_catalog.count(*) as antworten,
           pg_catalog.sum(cost_usd) as kosten, pg_catalog.min(created_at) as beginn
    from m group by conversation_id
    order by kosten desc limit 1
  ),
  -- die letzten 10 Fehler im Monat (Zeit und Art, kein Text)
  f as (
    select created_at, status from m
    where status <> 'ok'
    order by created_at desc limit 10
  )
  select pg_catalog.jsonb_build_object(
    'zeitzone',  'Europe/Berlin',
    'heute_ab',  v_heute,
    'monat_ab',  v_monat,
    'daten_ab',  (select pg_catalog.min(created_at) from m),
    'heute',     (select pg_catalog.to_jsonb(z) - 'zeitraum' from z where zeitraum = 'heute'),
    'monat',     (select pg_catalog.to_jsonb(z) - 'zeitraum' from z where zeitraum = 'monat'),
    'teuerstes_gespraech', (select pg_catalog.jsonb_build_object(
                              'antworten', g.antworten, 'kosten', g.kosten, 'beginn', g.beginn) from g),
    'letzte_fehler', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
                                 'zeit', f.created_at, 'status', f.status) order by f.created_at desc) from f),
                              '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

revoke execute on function public.chat_kosten() from public, anon;
grant  execute on function public.chat_kosten() to authenticated;


-- 4. Kontrolle (ändert nichts) --------------------------------------------
--    Erwartet: alle *_false sind false, alle *_true sind true, policies_1 = 1.
select
  has_column_privilege('authenticated', 'public.chat_log', 'question', 'select') as admin_liest_fragen_false,
  has_column_privilege('authenticated', 'public.chat_log', 'answer', 'select')   as admin_liest_antworten_false,
  has_column_privilege('authenticated', 'public.chat_log', 'cost_usd', 'select') as kosten_lesbar_true,
  has_table_privilege('authenticated', 'public.chat_log', 'insert')              as kunde_traegt_ein_false,
  has_table_privilege('anon', 'public.chat_log', 'select')                       as besucher_liest_false,
  has_function_privilege('anon', 'public.chat_kosten()', 'execute')              as besucher_rechnet_false,
  has_function_privilege('authenticated', 'public.chat_kosten()', 'execute')     as admin_rechnet_true,
  has_table_privilege('service_role', 'public.chat_log', 'insert')               as funktion_traegt_ein_true,
  (select relrowsecurity from pg_class where oid = 'public.chat_log'::regclass)  as rls_an_true,
  (select count(*) from pg_policies where tablename = 'chat_log')                as policies_1;
