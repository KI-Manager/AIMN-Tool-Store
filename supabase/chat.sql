-- =====================================================================
-- AIMN Tool Store – Chat-Protokoll (Tag 53): Tabelle chat_log
-- Grundlage: chatbotregeln.md und datenmodell.md, Version V4.0
--
-- WAS DIESE DATEI TUT
--   1. Tabelle chat_log: ein Eintrag je Antwort des Chatbots mit
--      Gesprächs-ID, Status, Frage und Antwort (E-Mail und Telefon sind
--      schon ersetzt), Tokens, Kosten in US-Dollar und Antwortzeit.
--      Keine Namen, keine Konto-ID, keine IP-Adresse.
--   2. Rechte: Website-Besucher (anon) und Kunden (authenticated) dürfen
--      NICHTS: nicht lesen, nicht eintragen. Eintragen darf nur die
--      Supabase-Funktion "chat" (Rolle service_role). Lesen nur im
--      Supabase-Dashboard (Table Editor, Rolle postgres).
--      Zusätzlich darf die Funktion die Tabelle products LESEN (Produktliste).
--   3. Speicherdauer 30 Tage: täglicher Löschauftrag mit pg_cron um 03:27 UTC,
--      falls die Erweiterung eingeschaltet ist (wie bei der Statistik).
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN (außer Einträgen älter als 30 Tage)
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql (diese)
--   Danach im Dashboard die Funktion "chat" anlegen (siehe chatbotregeln.md).
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Tabelle -------------------------------------------------------------
create table if not exists public.chat_log (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  -- zufällige ID je Gespräch, nur im Arbeitsspeicher des Browsers
  conversation_id uuid not null,
  status          text not null
                  constraint chat_log_status_check
                  check (status in ('ok', 'gekuerzt', 'abgelehnt', 'zu_lang', 'fehler')),
  -- letzte Frage und Antwort, E-Mail und Telefon bereits ersetzt
  question        text
                  constraint chat_log_question_len check (char_length(question) <= 500),
  answer          text
                  constraint chat_log_answer_len check (char_length(answer) <= 2000),
  model           text,
  input_tokens    integer not null default 0
                  constraint chat_log_input_tokens_min check (input_tokens >= 0),
  output_tokens   integer not null default 0
                  constraint chat_log_output_tokens_min check (output_tokens >= 0),
  -- Kosten in US-Dollar, so wie Anthropic abrechnet
  cost_usd        numeric(12, 8) not null default 0
                  constraint chat_log_cost_min check (cost_usd >= 0),
  duration_ms     integer not null default 0
                  constraint chat_log_duration_min check (duration_ms >= 0)
);

create index if not exists chat_log_created_at_idx on public.chat_log (created_at);
create index if not exists chat_log_conversation_idx on public.chat_log (conversation_id);

comment on table public.chat_log is
  'Chat-Protokoll (Tag 53). Nur die Funktion chat schreibt, lesen nur im Dashboard. Löschung nach 30 Tagen.';


-- 2. Rechte und Row Level Security ----------------------------------------
--    RLS an und KEINE Policy für anon/authenticated: Die Website kommt
--    an keine Zeile heran. service_role (nur in der Funktion) umgeht RLS.
alter table public.chat_log enable row level security;

revoke all on table public.chat_log from public, anon, authenticated;
grant select, insert, delete on table public.chat_log to service_role;

-- Produktliste für die Funktion chat: NUR lesen (Tag 53, Fehler im Test
-- "permission denied for table products"). schema.sql gibt das Leserecht
-- nur anon und authenticated; service_role umgeht zwar RLS, braucht aber
-- trotzdem das Grundrecht auf die Tabelle. Keine Schreibrechte.
grant select on table public.products to service_role;
-- Optional, damit Bundles "Enthält: …" bekommen (ebenfalls nur lesen):
-- grant select on table public.bundle_items to service_role;


-- 3. Speicherdauer 30 Tage --------------------------------------------------
create or replace function public.purge_old_chat_log()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  delete from public.chat_log where created_at < pg_catalog.now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
-- Nur für den Löschauftrag und das Dashboard, nie für die Website
revoke execute on function public.purge_old_chat_log() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('aimn-chat-30-tage', '27 3 * * *',
                          'select public.purge_old_chat_log()');
    raise notice 'Löschauftrag aimn-chat-30-tage ist eingerichtet.';
  else
    raise notice 'pg_cron ist nicht eingeschaltet: Bitte Database > Extensions > pg_cron einschalten und diese Datei erneut ausführen. Bis dahin von Hand: select public.purge_old_chat_log();';
  end if;
end $$;


-- 4. Kontrolle (ändert nichts) --------------------------------------------
--    Erwartet: alle *_false sind false, alle *_true sind true.
select
  has_table_privilege('anon', 'public.chat_log', 'select')               as anon_darf_lesen_false,
  has_table_privilege('anon', 'public.chat_log', 'insert')               as anon_darf_eintragen_false,
  has_table_privilege('authenticated', 'public.chat_log', 'select')      as kunde_darf_lesen_false,
  has_table_privilege('service_role', 'public.chat_log', 'insert')       as funktion_darf_eintragen_true,
  has_table_privilege('service_role', 'public.products', 'select')       as funktion_liest_produkte_true,
  has_function_privilege('anon', 'public.purge_old_chat_log()', 'execute') as anon_darf_loeschen_false,
  (select relrowsecurity from pg_class where oid = 'public.chat_log'::regclass) as rls_an_true,
  exists (select 1 from pg_extension where extname = 'pg_cron')          as pg_cron_an;
