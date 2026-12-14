-- =====================================================================
-- AIMN Tool Store – Mini-CMS (Tag 56)
-- Grundlage: datenmodell.md, Version V4.4 (Abschnitte 3.14 bis 3.17 und 6.7)
--
-- WAS DIESE DATEI TUT
--   1. Tabellen faq, aktionsbanner, seitentexte (Inhalte der Website,
--      jeweils mit Status 'entwurf' oder 'veroeffentlicht') und cms_verlauf
--      (wer hat wann was geändert).
--   2. Trigger: updated_at und der Verlauf werden NUR von der Datenbank
--      gesetzt. Der Browser kann "wer" und "wann" nicht fälschen.
--   3. Rechte und Row Level Security:
--      - Besucher (anon) und Kunden lesen nur Veröffentlichtes,
--        das Aktionsbanner nur im Zeitraum sichtbar_von bis sichtbar_bis.
--      - Nur Admins (is_admin()) legen an, ändern, veröffentlichen, löschen
--        und lesen Entwürfe und den Verlauf.
--      - Den Verlauf schreibt nur der Trigger; niemand darf ihn ändern.
--   4. Löschfrist für den Verlauf: 12 Monate (täglicher pg_cron-Auftrag).
--   5. Startinhalte als ENTWURF (erfunden), nur wenn noch nichts da ist.
--
-- Inhalte werden auf der Website nur als Text angezeigt, nie als HTML.
-- Banner-Links: nur interne Ziele (Prüfregel unten), nie http, javascript: oder "..".
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE INHALTE
-- (nur Verlaufseinträge, die älter als 12 Monate sind)
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql  8. anfragen.sql
--   9. chatkosten.sql  10. kontodaten.sql  11. cms.sql (diese)
--   Braucht nur is_admin() aus schema.sql.
--   Danach: tests_cms.sql ausführen und die Funktion "chat" neu deployen
--   (chatbotregeln.md, Abschnitt 4), damit der Chat die FAQ kennt.
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Tabellen -----------------------------------------------------------

create table if not exists public.faq (
  id          bigint generated always as identity primary key,
  frage       text not null
              constraint faq_frage_check
              check (char_length(btrim(frage)) between 1 and 200 and frage !~ '[[:cntrl:]]'),
  antwort     text not null
              constraint faq_antwort_check
              -- Zeilenumbrüche erlaubt, andere Steuerzeichen nicht
              check (char_length(btrim(antwort)) between 1 and 2000 and antwort !~ '[\x01-\x09\x0b-\x1f\x7f]'),
  sort_order  integer not null default 100
              constraint faq_sort_check check (sort_order between 0 and 9999),
  status      text not null default 'entwurf'
              constraint faq_status_check check (status in ('entwurf', 'veroeffentlicht')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.aktionsbanner (
  id            bigint generated always as identity primary key,
  text          text not null
                constraint aktionsbanner_text_check
                check (char_length(btrim(text)) between 1 and 160 and text !~ '[[:cntrl:]<>]'),   -- ohne Steuerzeichen und ohne < >
  -- nur interne Ziele: "#abschnitt" oder "seite.html", "ordner/seite.html", jeweils mit optionalem "#abschnitt".
  -- Kein Doppelpunkt (also kein http:, javascript:), kein Punkt außer in ".html" (also kein ".."),
  -- kein "/" am Anfang (also kein "//fremde-seite").
  link          text
                constraint aktionsbanner_link_check
                check (link is null or link ~ '^(#[a-z0-9_-]{1,40}|[a-z0-9][a-z0-9/_-]{0,80}\.html(#[a-z0-9_-]{1,40})?)$'),
  sichtbar_von  timestamptz not null,
  sichtbar_bis  timestamptz not null,
  status        text not null default 'entwurf'
                constraint aktionsbanner_status_check check (status in ('entwurf', 'veroeffentlicht')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint aktionsbanner_zeitraum_check check (sichtbar_bis > sichtbar_von)
);

create table if not exists public.seitentexte (
  id            bigint generated always as identity primary key,
  seite         text not null
                constraint seitentexte_seite_key unique
                constraint seitentexte_seite_check check (seite ~ '^[a-z0-9-]{1,40}$'),
  ueberschrift  text not null
                constraint seitentexte_ueberschrift_check
                check (char_length(btrim(ueberschrift)) between 1 and 120 and ueberschrift !~ '[[:cntrl:]]'),
  text          text not null
                constraint seitentexte_text_check
                check (char_length(btrim(text)) between 1 and 5000 and text !~ '[\x01-\x09\x0b-\x1f\x7f]'),
  status        text not null default 'entwurf'
                constraint seitentexte_status_check check (status in ('entwurf', 'veroeffentlicht')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.cms_verlauf (
  id             bigint generated always as identity primary key,
  geaendert_at   timestamptz not null default now(),
  -- Konto des Admins (auth.uid()); leer bei Änderungen im Supabase-Dashboard
  geaendert_von  uuid references public.profiles(id) on delete set null,
  tabelle        text not null
                 constraint cms_verlauf_tabelle_check check (tabelle in ('faq', 'aktionsbanner', 'seitentexte')),
  -- loser Verweis (kein Fremdschlüssel), damit der Verlauf nach dem Löschen bleibt
  datensatz_id   bigint not null,
  aktion         text not null
                 constraint cms_verlauf_aktion_check check (aktion in ('angelegt', 'geaendert', 'geloescht')),
  vorher         jsonb,
  nachher        jsonb
);

-- Bannertext-Regel auch bei erneutem Ausführen auf den aktuellen Stand bringen
-- ("create table if not exists" ändert eine vorhandene Tabelle nicht)
alter table public.aktionsbanner drop constraint if exists aktionsbanner_text_check;
alter table public.aktionsbanner add constraint aktionsbanner_text_check
  check (char_length(btrim(text)) between 1 and 160 and text !~ '[[:cntrl:]<>]');

create index if not exists faq_status_sort_idx         on public.faq (status, sort_order, id);
create index if not exists aktionsbanner_sichtbar_idx   on public.aktionsbanner (status, sichtbar_von, sichtbar_bis);
create index if not exists cms_verlauf_geaendert_idx    on public.cms_verlauf (geaendert_at desc);
create index if not exists cms_verlauf_datensatz_idx    on public.cms_verlauf (tabelle, datensatz_id);
create index if not exists cms_verlauf_von_idx          on public.cms_verlauf (geaendert_von);

comment on table public.faq           is 'Häufige Fragen (V4.4). Besucher sehen nur veröffentlichte; nur Admins ändern. Anzeige nur als Text.';
comment on table public.aktionsbanner is 'Hinweisleiste (V4.4). Besucher sehen nur veröffentlichte im Zeitraum; nur interne Links. Keine Dringlichkeit, kein Zeitdruck.';
comment on table public.seitentexte   is 'Texte ganzer Seiten, z. B. ueber-uns (V4.4). Besucher sehen nur veröffentlichte; nur Admins ändern.';
comment on table public.cms_verlauf   is 'Wer hat wann was geändert (V4.4). Schreibt nur der Trigger, lesen nur Admins, 12 Monate.';


-- 2. Trigger: Zeitstempel und Verlauf -------------------------------------

-- 2.1 updated_at setzt die Datenbank; created_at bleibt, wie es war
create or replace function public.cms_zeitstempel()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_at := old.created_at;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- 2.2 Verlauf: eine Zeile je Anlegen, Ändern, Löschen.
--     security definer: schreibt in cms_verlauf, obwohl niemand sonst dort
--     schreiben darf. auth.uid() kommt aus der Anmeldung, nicht vom Browser.
create or replace function public.cms_verlauf_schreiben()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.cms_verlauf (geaendert_von, tabelle, datensatz_id, aktion, vorher, nachher)
  values (
    (select auth.uid()),
    tg_table_name,
    case when tg_op = 'DELETE' then old.id else new.id end,
    case tg_op when 'INSERT' then 'angelegt' when 'UPDATE' then 'geaendert' else 'geloescht' end,
    case when tg_op = 'INSERT' then null else pg_catalog.to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else pg_catalog.to_jsonb(new) end
  );
  return null;
end;
$$;

-- Trigger-Funktionen sind über die API nicht aufrufbar
revoke execute on function public.cms_zeitstempel()       from public, anon, authenticated;
revoke execute on function public.cms_verlauf_schreiben() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['faq', 'aktionsbanner', 'seitentexte'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_zeitstempel', t);
    execute format('create trigger %I before update on public.%I
                      for each row execute function public.cms_zeitstempel()', t || '_zeitstempel', t);
    execute format('drop trigger if exists %I on public.%I', t || '_verlauf', t);
    execute format('create trigger %I after insert or update or delete on public.%I
                      for each row execute function public.cms_verlauf_schreiben()', t || '_verlauf', t);
  end loop;
end $$;


-- 3. Rechte und Row Level Security ----------------------------------------
--    Zwei Schlösser wie überall im Projekt: grant (welche Spalten überhaupt)
--    und RLS (welche Zeilen). Besucher und Kunden haben formal Leserechte,
--    RLS zeigt ihnen aber nur Veröffentlichtes.

alter table public.faq           enable row level security;
alter table public.aktionsbanner enable row level security;
alter table public.seitentexte   enable row level security;
alter table public.cms_verlauf   enable row level security;

revoke all on table public.faq, public.aktionsbanner, public.seitentexte, public.cms_verlauf
  from public, anon, authenticated;

-- Lesen (Zeilen regelt RLS)
grant select on table public.faq, public.aktionsbanner, public.seitentexte to anon, authenticated;

-- Schreiben nur die Inhaltsspalten (nie id, created_at, updated_at); Zeilen nur für Admins (RLS)
grant insert (frage, antwort, sort_order, status),
      update (frage, antwort, sort_order, status)
  on table public.faq to authenticated;
grant insert (text, link, sichtbar_von, sichtbar_bis, status),
      update (text, link, sichtbar_von, sichtbar_bis, status)
  on table public.aktionsbanner to authenticated;
grant insert (seite, ueberschrift, text, status),
      update (seite, ueberschrift, text, status)
  on table public.seitentexte to authenticated;
grant delete on table public.faq, public.aktionsbanner, public.seitentexte to authenticated;

-- Verlauf: nur lesen (und nur Admins, RLS); schreiben nur der Trigger
grant select on table public.cms_verlauf to authenticated;

-- Policies: alte Fassungen entfernen, dann neu anlegen
do $$
declare t text;
begin
  foreach t in array array['faq', 'aktionsbanner', 'seitentexte'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_admin', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_admin', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_admin', t);

    execute format('create policy %I on public.%I for insert to authenticated
                      with check ((select public.is_admin()))', t || '_insert_admin', t);
    execute format('create policy %I on public.%I for update to authenticated
                      using ((select public.is_admin())) with check ((select public.is_admin()))', t || '_update_admin', t);
    execute format('create policy %I on public.%I for delete to authenticated
                      using ((select public.is_admin()))', t || '_delete_admin', t);
  end loop;
end $$;

-- Lesen: Besucher und Kunden nur Veröffentlichtes, Admins alles
create policy faq_select on public.faq
  for select to anon, authenticated
  using (status = 'veroeffentlicht' or (select public.is_admin()));

create policy seitentexte_select on public.seitentexte
  for select to anon, authenticated
  using (status = 'veroeffentlicht' or (select public.is_admin()));

-- Banner zusätzlich nur im Zeitraum
create policy aktionsbanner_select on public.aktionsbanner
  for select to anon, authenticated
  using ((status = 'veroeffentlicht' and now() >= sichtbar_von and now() < sichtbar_bis)
         or (select public.is_admin()));

drop policy if exists cms_verlauf_select_admin on public.cms_verlauf;
create policy cms_verlauf_select_admin on public.cms_verlauf
  for select to authenticated
  using ((select public.is_admin()));


-- 4. Löschfrist für den Verlauf: 12 Monate --------------------------------
create or replace function public.purge_old_cms_verlauf()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  delete from public.cms_verlauf
   where geaendert_at < pg_catalog.now() - interval '12 months';
  get diagnostics n = row_count;
  return n;
end;
$$;
-- Nur für den Löschauftrag und das Dashboard, nie für die Website
revoke execute on function public.purge_old_cms_verlauf() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('aimn-cms-verlauf-12-monate', '47 3 * * *',
                          'select public.purge_old_cms_verlauf()');
    raise notice 'Löschauftrag aimn-cms-verlauf-12-monate ist eingerichtet.';
  else
    raise notice 'pg_cron ist nicht eingeschaltet: Bitte Database > Extensions > pg_cron einschalten und diese Datei erneut ausführen. Bis dahin von Hand: select public.purge_old_cms_verlauf();';
  end if;
end $$;


-- 5. Startinhalte (erfunden) – alle als ENTWURF ----------------------------
--    Der Admin prüft sie in der Verwaltung (Reiter „Inhalte“) und
--    veröffentlicht sie dort. Nur, wenn noch keine FAQ bzw. kein Text da ist.
insert into public.faq (frage, antwort, sort_order)
select x.frage, x.antwort, x.sort_order
  from (values
    ('Gibt es Versandkosten?',
     'Nein. Alle Werkzeuge werden digital geliefert, deshalb gibt es keine Versandkosten.', 10),
    ('Kann ich einen Kauf widerrufen?',
     'Ja. Bei Einmalkäufen gilt ein Widerrufsrecht von 14 Tagen. Schreib uns dazu an hallo@aimn-demo.example (fiktiv).', 20),
    ('Wie kündige ich ein Abo?',
     'Abos sind monatlich kündbar. Im Demo-Shop wird nichts abgebucht.', 30),
    ('Wird wirklich bezahlt?',
     'Nein. Der AIMN Tool Store ist ein Übungsprojekt. Alle Zahlungsarten sind nur simuliert, es fließt kein echtes Geld.', 40),
    ('Brauche ich ein Kundenkonto?',
     'Nein. Du kannst auch als Gast bestellen. Mit Konto siehst du deine Bestellungen unter „Mein Konto“.', 50)
  ) as x(frage, antwort, sort_order)
 where not exists (select 1 from public.faq);

insert into public.seitentexte (seite, ueberschrift, text)
values ('ueber-uns', 'Über uns',
        'Der AIMN Tool Store ist ein Übungsprojekt aus einer Weiterbildung zum KI-Manager. Hier zeigen wir, wie ein moderner Shop für KI-Werkzeuge aussehen kann: Agenten, Workflows, Prompt-Pakete, Vorlagen und Bundles.' || chr(10) || chr(10) ||
        'Alle Produkte, Anbieter, Preise und Firmenangaben sind erfunden. Es wird nichts verkauft und kein Geld abgebucht.' || chr(10) || chr(10) ||
        'Fragen beantwortet unser Team unter hallo@aimn-demo.example (fiktiv).')
on conflict (seite) do nothing;


-- 6. Kontrolle (ändert nichts) --------------------------------------------
--    Erwartet: alle *_false sind false, alle *_true sind true, policies_13 = 13.
select
  has_table_privilege('anon', 'public.faq', 'select')                          as anon_liest_true,
  has_table_privilege('anon', 'public.faq', 'insert')                          as anon_traegt_ein_false,
  has_table_privilege('anon', 'public.faq', 'delete')                          as anon_loescht_false,
  has_column_privilege('authenticated', 'public.faq', 'frage', 'update')       as admin_aendert_frage_true,
  has_column_privilege('authenticated', 'public.faq', 'created_at', 'update')  as aendert_created_at_false,
  has_column_privilege('authenticated', 'public.faq', 'updated_at', 'update')  as aendert_updated_at_false,
  has_table_privilege('anon', 'public.cms_verlauf', 'select')                  as anon_liest_verlauf_false,
  has_table_privilege('authenticated', 'public.cms_verlauf', 'insert')         as schreibt_verlauf_false,
  has_table_privilege('authenticated', 'public.cms_verlauf', 'update')         as aendert_verlauf_false,
  has_table_privilege('authenticated', 'public.cms_verlauf', 'delete')         as loescht_verlauf_false,
  has_function_privilege('anon', 'public.purge_old_cms_verlauf()', 'execute')  as anon_purge_false,
  has_function_privilege('authenticated', 'public.cms_verlauf_schreiben()', 'execute') as trigger_aufrufbar_false,
  (select bool_and(relrowsecurity) from pg_class
    where oid in ('public.faq'::regclass, 'public.aktionsbanner'::regclass,
                  'public.seitentexte'::regclass, 'public.cms_verlauf'::regclass)) as rls_an_true,
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename in ('faq', 'aktionsbanner', 'seitentexte', 'cms_verlauf')) as policies_13,
  exists (select 1 from pg_extension where extname = 'pg_cron')                as pg_cron_an;
