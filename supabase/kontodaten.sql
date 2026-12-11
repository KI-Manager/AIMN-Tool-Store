-- =====================================================================
-- AIMN Tool Store – Name in den Anmeldedaten (Tag 55, zurückgenommen)
-- Grundlage: Datenschutz-Übersicht Tag 55, datenschutz.html Abschnitt 5
--
-- VERSUCH (Tag 55, erste Fassung dieser Datei)
--   Ziel war, Vor- und Nachname nur in public.profiles zu speichern:
--   handle_new_user() sollte den Namen nach dem Kopieren aus
--   auth.users.raw_user_meta_data entfernen.
--
-- ERGEBNIS DES ECHTEN REGISTRIERUNGSTESTS (T3, 11.12.2026): GESCHEITERT
--   Supabase Auth legt nach dem Konto auch einen Eintrag in auth.identities
--   an (identity_data enthält ebenfalls den Namen) und schreibt danach die
--   Anmeldedaten aus seinem eigenen Zwischenspeicher zurück, wieder MIT
--   Namen. Die Löschung im Trigger wird dadurch überschrieben.
--   Ein dauerhaftes Entfernen ginge nur mit Triggern direkt an den
--   Supabase-Tabellen auth.users und auth.identities, die bei jeder
--   Anmeldung laufen. Darauf verzichten wir bewusst (Eingriff in fremde
--   Technik, Risiko bei Supabase-Updates).
--
-- ENTSCHEIDUNG
--   Der Name aus der Registrierung bleibt auch in den Anmeldedaten von
--   Supabase Auth (auth.users, auth.identities). Die Website zeigt und
--   ändert nur den Namen in profiles und liest die Anmeldedaten nie.
--   Beim Löschen des Kontos (admin_delete_user) verschwindet alles.
--   So steht es in datenschutz.html Abschnitt 5.
--
-- WAS DIESE DATEI TUT
--   Setzt handle_new_user() wieder auf die Fassung aus schema.sql
--   (Abschnitt 2.2) zurück: Profil anlegen, sonst nichts.
--   Die einmalige Bereinigung der ersten Fassung (Name aus
--   raw_user_meta_data der damals 6 Konten entfernt) wird nicht
--   rückgängig gemacht; dort fehlt der Name, in profiles und
--   auth.identities steht er weiterhin. Das schadet nicht.
--
-- MEHRFACH AUSFÜHRBAR, ÄNDERT KEINE DATEN
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql  4. statistik.sql
--   5. abtest.sql  6. kontoverwaltung.sql  7. chat.sql  8. anfragen.sql
--   9. chatkosten.sql  10. kontodaten.sql (diese)
--
-- Alle Daten sind erfunden.
-- =====================================================================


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
  return new;
end;
$$;

-- Nur als Trigger gedacht, nicht über die API aufrufbar
revoke execute on function public.handle_new_user() from public, anon, authenticated;


-- =====================================================================
-- TEST (nur lesen)
-- T1 Ist die alte Fassung aktiv? Erwartet: false
select pg_get_functiondef('public.handle_new_user()'::regprocedure) like '%raw_user_meta_data = %'
       as entfernt_noch_namen;
