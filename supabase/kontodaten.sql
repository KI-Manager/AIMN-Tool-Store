-- =====================================================================
-- AIMN Tool Store – Name nur einmal speichern (Tag 55)
-- Grundlage: Datenschutz-Übersicht Tag 55, datenschutz.html Abschnitt 5
--
-- PROBLEM
--   Beim Registrieren schickt die Website Vor- und Nachname an den
--   Login-Dienst (signUp mit options.data). Supabase legt sie in
--   auth.users.raw_user_meta_data ab; der Trigger handle_new_user()
--   kopiert sie nach public.profiles. Danach stand der Name doppelt da,
--   und eine Änderung in "Mein Konto" erreichte nur profiles: In den
--   Anmeldedaten blieb der alte Name stehen (Datenminimierung und
--   Richtigkeit, Art. 5 Abs. 1 lit. c und d DSGVO).
--
-- WAS DIESE DATEI TUT
--   1. handle_new_user() wie bisher, zusätzlich: Nachdem der Name in
--      profiles steht, entfernt die Funktion first_name und last_name aus
--      raw_user_meta_data. Schlägt das Entfernen fehl, läuft die
--      Registrierung trotzdem weiter (der Name steht dann nur wie bisher
--      doppelt; sichtbar mit Abfrage T2).
--   2. Einmalige Bereinigung: entfernt die Namen aus den Anmeldedaten
--      aller vorhandenen Konten, die schon ein Profil haben.
--   Die Website liest die Namen nie aus den Anmeldedaten, nur aus profiles.
--
-- MEHRFACH AUSFÜHRBAR. ÄNDERT NUR raw_user_meta_data (first_name,
--   last_name); profiles, Bestellungen und alles andere bleiben gleich.
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql  8. anfragen.sql
--   9. chatkosten.sql  10. kontodaten.sql (diese)
--   Die Website und die Funktion "chat" müssen dafür NICHT geändert werden.
--
-- Alle Daten sind erfunden.
-- =====================================================================


-- 1. Profil beim Registrieren anlegen, Name danach nur noch in profiles --
--    (Bereinigung der Namen unverändert aus schema.sql, Abschnitt 2.2)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first text := new.raw_user_meta_data ->> 'first_name';
  v_last  text := new.raw_user_meta_data ->> 'last_name';
begin
  v_first := btrim(regexp_replace(coalesce(v_first, ''), '[[:space:][:cntrl:]]+', ' ', 'g'));
  v_last  := btrim(regexp_replace(coalesce(v_last,  ''), '[[:space:][:cntrl:]]+', ' ', 'g'));

  insert into public.profiles (id, first_name, last_name)
  values (
    new.id,
    nullif(btrim(left(v_first, 40)), ''),
    nullif(btrim(left(v_last,  40)), '')
  )
  on conflict (id) do nothing;

  -- Name steht jetzt in profiles: aus den Anmeldedaten entfernen.
  -- Eigener Block, damit ein Fehler hier nie eine Registrierung verhindert.
  begin
    update auth.users
       set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) - 'first_name' - 'last_name'
     where id = new.id
       and raw_user_meta_data ?| array['first_name', 'last_name'];
  exception when others then
    raise warning 'AIMN: Name in auth.users nicht entfernt (%)', sqlstate;
  end;

  return new;
end;
$$;

-- Nur als Trigger gedacht, nicht über die API aufrufbar
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Der Trigger on_auth_user_created (schema.sql) bleibt; er ruft die neue
-- Fassung automatisch auf.


-- 2. Einmalige Bereinigung vorhandener Konten ----------------------------
--    Nur Konten mit Profil (dort steht der Name bereits).
update auth.users u
   set raw_user_meta_data = u.raw_user_meta_data - 'first_name' - 'last_name'
 where u.raw_user_meta_data ?| array['first_name', 'last_name']
   and exists (select 1 from public.profiles p where p.id = u.id);


-- =====================================================================
-- TESTS (einzeln markieren und ausführen)
-- =====================================================================

-- T1 Registrierung im Kleinen (nur innerhalb des Tests, rollback)
--    Erwartet: profil_vorname "Max", profil_nachname "Beispiel",
--              namen_in_anmeldedaten false, andere_daten_bleiben "ja"
begin;
insert into auth.users (id, raw_user_meta_data)
  values ('00000000-0000-4000-8000-000000000055',
          '{"first_name":" Max ","last_name":"Beispiel","andere":"ja"}'::jsonb);
select p.first_name as profil_vorname,
       p.last_name  as profil_nachname,
       u.raw_user_meta_data ?| array['first_name', 'last_name'] as namen_in_anmeldedaten,
       u.raw_user_meta_data ->> 'andere' as andere_daten_bleiben
from auth.users u join public.profiles p on p.id = u.id
where u.id = '00000000-0000-4000-8000-000000000055';
rollback;

-- T2 Wie viele Konten haben noch einen Namen in den Anmeldedaten?
--    Erwartet nach dem Ausführen dieser Datei: 0
select pg_catalog.count(*) as konten_mit_namen_in_anmeldedaten
from auth.users
where raw_user_meta_data ?| array['first_name', 'last_name'];

-- T3 Nach einer echten Registrierung (z. B. "Max Mustermann"):
--    T2 erneut ausführen, erwartet 0; in der Verwaltung steht der Name
--    wie bisher (er kommt aus profiles).
