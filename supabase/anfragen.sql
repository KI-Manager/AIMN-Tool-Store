-- =====================================================================
-- AIMN Tool Store – Kontaktanfragen aus dem Chat (Tag 53, Teil B)
-- Grundlage: chatbotregeln.md (Abschnitt 5) und datenmodell.md, Version V4.1
--
-- WAS DIESE DATEI TUT
--   1. chat_log bekommt die Spalte aktion ('keine' oder 'kontaktformular').
--      Daran prüft die Funktion "chat", ob der Bot im Gespräch das
--      Kontaktformular wirklich angeboten hat.
--   2. Tabelle anfragen: Name, E-Mail, Anliegen, Zeitpunkt des Häkchens
--      „Datenschutzhinweise gelesen“, Status (offen, in_bearbeitung, erledigt).
--      Das Datum erledigt_at setzt die Datenbank selbst.
--   3. Rechte: Website-Besucher (anon) dürfen NICHTS. Kunden (authenticated)
--      sehen dank RLS keine Zeile; nur Admins (is_admin()) dürfen lesen,
--      den Status ändern und löschen. Eintragen darf nur die Funktion "chat"
--      (Rolle service_role). Die Anfragen gehen NICHT an Anthropic.
--   4. Löschfrist: erledigte Anfragen 90 Tage nach Erledigung löschen
--      (täglicher pg_cron-Auftrag um 03:37 UTC). Offene Anfragen bleiben,
--      bis sie erledigt sind.
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN (außer erledigten Anfragen nach 90 Tagen)
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql  8. anfragen.sql (diese)
--   Danach die Funktion "chat" neu deployen (siehe chatbotregeln.md, Abschnitt 4).
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. chat_log: hat der Bot das Formular angeboten? ------------------------
alter table public.chat_log add column if not exists aktion text not null default 'keine';
alter table public.chat_log drop constraint if exists chat_log_aktion_check;
alter table public.chat_log add constraint chat_log_aktion_check
  check (aktion in ('keine', 'kontaktformular'));
create index if not exists chat_log_aktion_idx on public.chat_log (conversation_id, aktion, created_at);


-- 2. Tabelle anfragen -------------------------------------------------------
create table if not exists public.anfragen (
  id                     bigint generated always as identity primary key,
  created_at             timestamptz not null default now(),
  -- Gesprächsnummer aus dem Chat (zum Nachlesen im chat_log, solange es dort steht)
  conversation_id        uuid,
  name                   text not null
                         constraint anfragen_name_len check (char_length(btrim(name)) between 1 and 100),
  email                  text not null
                         constraint anfragen_email_check
                         check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  anliegen               text not null
                         constraint anfragen_anliegen_len check (char_length(btrim(anliegen)) between 1 and 1000),
  -- Zeitpunkt, zu dem das Häkchen „Datenschutzhinweise gelesen“ gesetzt war
  datenschutz_gelesen_at timestamptz not null,
  status                 text not null default 'offen'
                         constraint anfragen_status_check
                         check (status in ('offen', 'in_bearbeitung', 'erledigt')),
  erledigt_at            timestamptz,
  constraint anfragen_erledigt_check check ((status = 'erledigt') = (erledigt_at is not null))
);

create index if not exists anfragen_created_idx  on public.anfragen (created_at);
create index if not exists anfragen_erledigt_idx on public.anfragen (status, erledigt_at);
create index if not exists anfragen_conv_idx     on public.anfragen (conversation_id);

comment on table public.anfragen is
  'Kontaktanfragen aus dem Chat (V4.1). Nur die Funktion chat schreibt, nur Admins lesen. Erledigte nach 90 Tagen gelöscht.';


-- 3. Datum "erledigt" setzt die Datenbank selbst ----------------------------
create or replace function public.anfragen_set_erledigt()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'erledigt' then
    if old.status is distinct from 'erledigt' then
      new.erledigt_at := pg_catalog.now();
    else
      new.erledigt_at := old.erledigt_at;
    end if;
  else
    new.erledigt_at := null;
  end if;
  return new;
end;
$$;
revoke execute on function public.anfragen_set_erledigt() from public, anon, authenticated;

drop trigger if exists anfragen_erledigt on public.anfragen;
create trigger anfragen_erledigt
  before update of status on public.anfragen
  for each row execute function public.anfragen_set_erledigt();


-- 4. Rechte und Row Level Security ----------------------------------------
alter table public.anfragen enable row level security;

revoke all on table public.anfragen from public, anon, authenticated;
-- Kunden haben das Recht nur formal; die Policies lassen nur Admins Zeilen sehen
grant select, delete  on table public.anfragen to authenticated;
grant update (status) on table public.anfragen to authenticated;
-- Funktion "chat": eintragen und für die Mengengrenzen zählen
grant select, insert  on table public.anfragen to service_role;

drop policy if exists anfragen_select_admin on public.anfragen;
drop policy if exists anfragen_update_admin on public.anfragen;
drop policy if exists anfragen_delete_admin on public.anfragen;
create policy anfragen_select_admin on public.anfragen
  for select to authenticated using (public.is_admin());
create policy anfragen_update_admin on public.anfragen
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy anfragen_delete_admin on public.anfragen
  for delete to authenticated using (public.is_admin());


-- 5. Löschfrist: 90 Tage nach Erledigung ----------------------------------
create or replace function public.purge_erledigte_anfragen()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  delete from public.anfragen
   where status = 'erledigt'
     and erledigt_at < pg_catalog.now() - interval '90 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
-- Nur für den Löschauftrag und das Dashboard, nie für die Website
revoke execute on function public.purge_erledigte_anfragen() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('aimn-anfragen-90-tage', '37 3 * * *',
                          'select public.purge_erledigte_anfragen()');
    raise notice 'Löschauftrag aimn-anfragen-90-tage ist eingerichtet.';
  else
    raise notice 'pg_cron ist nicht eingeschaltet: Bitte Database > Extensions > pg_cron einschalten und diese Datei erneut ausführen. Bis dahin von Hand: select public.purge_erledigte_anfragen();';
  end if;
end $$;


-- 6. Kontrolle (ändert nichts) --------------------------------------------
--    Erwartet: alle *_false sind false, alle *_true sind true.
select
  has_table_privilege('anon', 'public.anfragen', 'select')                    as anon_liest_false,
  has_table_privilege('anon', 'public.anfragen', 'insert')                    as anon_traegt_ein_false,
  has_table_privilege('authenticated', 'public.anfragen', 'insert')           as kunde_traegt_ein_false,
  has_column_privilege('authenticated', 'public.anfragen', 'email', 'update') as kunde_aendert_email_false,
  has_column_privilege('authenticated', 'public.anfragen', 'status', 'update') as admin_aendert_status_true,
  has_table_privilege('service_role', 'public.anfragen', 'insert')            as funktion_traegt_ein_true,
  has_function_privilege('anon', 'public.purge_erledigte_anfragen()', 'execute') as anon_darf_loeschen_false,
  (select relrowsecurity from pg_class where oid = 'public.anfragen'::regclass) as rls_an_true,
  (select count(*) from pg_policies where tablename = 'anfragen')             as policies_3,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'chat_log' and column_name = 'aktion') as chat_log_aktion_true,
  exists (select 1 from pg_extension where extname = 'pg_cron')               as pg_cron_an;
