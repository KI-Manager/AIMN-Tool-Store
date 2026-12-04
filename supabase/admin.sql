-- =====================================================================
-- AIMN Tool Store – Admin-Rolle vergeben
--
-- NUR im Supabase SQL Editor ausführen (dort läuft es als "postgres").
-- Über die Website geht das absichtlich nicht: Angemeldete haben kein
-- Änderungsrecht auf profiles.role (siehe schema.sql und datenmodell.md, Abschnitt 6).
--
-- SO GEHT ES
--   1. DEINE-ADMIN-EMAIL unten durch die E-Mail des Admin-Testkontos ersetzen
--      (nur im SQL Editor, NICHT hier in der Datei speichern: die echte
--      Adresse gehört nicht ins Repository).
--   2. Alles ausführen. Wird kein Konto mit dieser E-Mail gefunden,
--      bricht der Befehl mit einer Fehlermeldung ab und ändert nichts.
--   3. Die Tabelle am Ende zeigt E-Mail und Rolle aller Profile zur Kontrolle.
-- =====================================================================

-- 1. Rolle setzen (Groß-/Kleinschreibung der E-Mail egal)
do $$
declare
  v_email text := 'DEINE-ADMIN-EMAIL';
  v_count integer;
begin
  update public.profiles p
     set role = 'admin'
    from auth.users u
   where u.id = p.id
     and lower(u.email) = lower(btrim(v_email));
  get diagnostics v_count = row_count;
  if v_count = 0 then
    raise exception 'Kein Profil zur E-Mail "%" gefunden. Platzhalter ersetzt? Konto registriert?', v_email;
  end if;
  raise notice 'Rolle admin gesetzt für % Profil(e).', v_count;
end
$$;

-- 2. Kontrolle: E-Mail und Rolle aller Profile
select u.email, p.role, p.first_name, p.last_name
  from public.profiles p
  join auth.users u on u.id = p.id
 order by p.role, u.email;
