-- =====================================================================
-- AIMN Tool Store – Kontoverwaltung für den Admin (V3.9)
-- Grundlage: datenmodell.md, Abschnitt 6.5
--
-- WAS DIESE DATEI TUT
--   1. admin_list_users(): Der Admin sieht alle Konten mit Anmelde-E-Mail,
--      Registrierung, letzter Anmeldung, Rolle und Anzahl Bestellungen.
--      Passwörter gibt es nur als Hashwert; sie werden NIE gelesen.
--   2. admin_delete_user(id): Der Admin löscht ein Kundenkonto auf Wunsch
--      (Recht auf Löschung, Art. 17 DSGVO). Bestellungen bleiben als Beleg
--      erhalten (Aufbewahrungspflicht, § 147 AO / § 257 HGB), werden aber
--      vom Konto gelöst. Admin-Konten und das eigene Konto sind geschützt.
--   Passwort zurücksetzen läuft ohne SQL über den Login-Dienst (E-Mail-Link).
--
-- RECHTE: nur angemeldete Nutzer dürfen die Funktionen aufrufen; beide
--   prüfen selbst, ob der Aufrufer Admin ist. Besucher: kein Zugriff.
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN (nur beim Aufruf von
--   admin_delete_user durch den Admin).
--
-- REIHENFOLGE: schema, seed, bestellung, statistik, kontoverwaltung (diese)
-- =====================================================================


-- 1. Konten auflisten (nur Admin) ----------------------------------------
create or replace function public.admin_list_users()
returns table (
  id              uuid,
  email           text,
  created_at      timestamptz,
  last_sign_in_at timestamptz,
  first_name      text,
  last_name       text,
  city            text,
  role            text,
  orders          bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;

  return query
  select u.id, u.email::text, u.created_at, u.last_sign_in_at,
         p.first_name, p.last_name, p.city, p.role,
         (select pg_catalog.count(*) from public.orders o where o.customer_id = u.id)
  from auth.users u
  left join public.profiles p on p.id = u.id
  order by u.created_at desc
  limit 500;
end;
$$;
revoke execute on function public.admin_list_users() from public, anon;
grant  execute on function public.admin_list_users() to authenticated;


-- 2. Konto löschen (nur Admin, nur Kunden, nicht sich selbst) --------------
create or replace function public.admin_delete_user(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_kept integer;
begin
  if not (select public.is_admin()) then
    raise exception 'AIMN_NOT_ADMIN' using errcode = '42501';
  end if;
  if p_id is null or not exists (select 1 from auth.users u where u.id = p_id) then
    raise exception 'AIMN_USER_NOT_FOUND' using errcode = 'P0001';
  end if;
  if p_id = (select auth.uid()) then
    raise exception 'AIMN_SELF_DELETE' using errcode = 'P0001';
  end if;
  select p.role into v_role from public.profiles p where p.id = p_id;
  if v_role = 'admin' then
    raise exception 'AIMN_ADMIN_PROTECTED' using errcode = 'P0001';
  end if;

  -- Bestellungen bleiben als Beleg, gehören danach zu keinem Konto mehr
  update public.orders set customer_id = null where customer_id = p_id;
  get diagnostics v_kept = row_count;

  -- Konto löschen; das Profil wird automatisch mitgelöscht (on delete cascade)
  delete from auth.users u where u.id = p_id;

  return pg_catalog.jsonb_build_object('deleted', true, 'orders_kept', v_kept);
end;
$$;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
grant  execute on function public.admin_delete_user(uuid) to authenticated;


-- 3. Kontrolle (ändert nichts) --------------------------------------------
--    Erwartet: false | true | false | true
select
  has_function_privilege('anon', 'public.admin_list_users()', 'execute')           as anon_darf_auflisten_false,
  has_function_privilege('authenticated', 'public.admin_list_users()', 'execute')  as angemeldet_aufrufbar_true,
  has_function_privilege('anon', 'public.admin_delete_user(uuid)', 'execute')      as anon_darf_loeschen_false,
  has_function_privilege('authenticated', 'public.admin_delete_user(uuid)', 'execute') as angemeldet_aufrufbar_true_2;
