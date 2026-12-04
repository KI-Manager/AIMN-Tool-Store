-- =====================================================================
-- AIMN Tool Store – Bonus: Bestellung landet in der Datenbank (auch als Gast)
-- Grundlage: datenmodell.md, Version V3.5 (Abschnitt 3.9 und 6.3)
--
-- WAS DIESE DATEI TUT
--   1. Erweitert orders: Gastbestellung möglich (customer_id darf leer
--      sein), Rechnungsadresse und Zahlungsart werden wie auf einem Beleg
--      in der Bestellung festgehalten.
--   2. Legt die Funktion place_order() an. NUR sie darf Bestellungen
--      anlegen. Sie nimmt aus dem Browser nur Produkt-IDs, Mengen,
--      Gutscheincode, Rechnungsadresse und Zahlungsart an. Preise,
--      Preismodell, Rabatt, Summen und MwSt. rechnet sie selbst aus
--      products und coupons (nie aus dem Browser).
--   3. Schutz vor Missbrauch: feste Grenzen für alle Eingaben, höchstens
--      20 Bestellungen pro Minute insgesamt und 3 pro E-Mail in 10 Minuten.
--
-- RECHTE
--   Besucher und Angemeldete bekommen KEIN insert auf orders/order_items.
--   Sie dürfen nur place_order() ausführen. Lesen bleibt wie gehabt:
--   Kunden sehen nur eigene Bestellungen, der Admin alle, Gäste keine.
--
-- MEHRFACH AUSFÜHRBAR, LÖSCHT KEINE DATEN
--   Spalten "add column if not exists", Prüfregeln nur, wenn sie fehlen,
--   Funktion "create or replace".
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR (Rolle postgres)
--   1. schema.sql  2. seed.sql  3. bestellung.sql (diese Datei)
--   4. statistik.sql  5. tests_bestellung_statistik.sql (optional)
--   Achtung: Läuft schema.sql später noch einmal, danach diese Datei
--   ebenfalls erneut ausführen.
--
-- Alle Daten sind erfunden. Es gibt keine echten Zahlungen.
-- =====================================================================


-- 1. Tabelle orders erweitern ------------------------------------------

-- Gäste haben kein Profil: customer_id darf leer sein
alter table public.orders alter column customer_id drop not null;

-- Rechnungsadresse und Zahlungsart zum Bestellzeitpunkt (Beleg)
alter table public.orders add column if not exists billing_first_name  text;
alter table public.orders add column if not exists billing_last_name   text;
alter table public.orders add column if not exists billing_email       text;
alter table public.orders add column if not exists billing_company     text;
alter table public.orders add column if not exists billing_street      text;
alter table public.orders add column if not exists billing_postal_code text;
alter table public.orders add column if not exists billing_city        text;
alter table public.orders add column if not exists payment_method      text;

-- Prüfregeln nur anlegen, wenn es sie noch nicht gibt.
-- "not valid": gilt für alle neuen Bestellungen; ältere Zeilen (falls es
-- welche gäbe) werden nicht nachträglich geprüft.
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('orders_billing_required',
       'check (billing_first_name is not null and billing_last_name is not null and billing_email is not null and billing_street is not null and billing_postal_code is not null and billing_city is not null and payment_method is not null)'),
      ('orders_billing_name_format',
       'check (char_length(billing_first_name) between 2 and 40 and char_length(billing_last_name) between 2 and 40 and billing_first_name !~ ''[[:cntrl:]]'' and billing_last_name !~ ''[[:cntrl:]]'')'),
      ('orders_billing_email_format',
       'check (char_length(billing_email) <= 254 and billing_email ~ ''^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'')'),
      ('orders_billing_company_length',
       'check (billing_company is null or (char_length(billing_company) between 1 and 60 and billing_company !~ ''[[:cntrl:]]''))'),
      ('orders_billing_street_length',
       'check (char_length(billing_street) between 3 and 60 and billing_street !~ ''[[:cntrl:]]'')'),
      ('orders_billing_postal_code_format',
       'check (billing_postal_code ~ ''^[0-9]{5}$'')'),
      ('orders_billing_city_length',
       'check (char_length(billing_city) between 2 and 40 and billing_city !~ ''[[:cntrl:]]'')'),
      ('orders_payment_method_check',
       'check (payment_method in (''rechnung'', ''karte'', ''wallet'', ''frei''))')
    ) as t(name, def)
  loop
    if not exists (select 1 from pg_constraint
                   where conname = r.name and conrelid = 'public.orders'::regclass) then
      execute format('alter table public.orders add constraint %I %s not valid', r.name, r.def);
    end if;
  end loop;
end $$;

-- Schnellere Prüfung der Grenzen gegen Bestell-Fluten
create index if not exists orders_created_at_idx    on public.orders (created_at);
create index if not exists orders_billing_email_idx on public.orders (lower(billing_email), created_at);


-- 2. Funktion place_order ----------------------------------------------
--    security definer: läuft mit den Rechten des Besitzers, darum darf sie
--    in orders/order_items schreiben, obwohl Besucher das nicht dürfen.
--    set search_path = '': keine fremden Tabellen oder Funktionen
--    unterschiebbar; alles ist mit "public." bzw. "pg_catalog." benannt.
--
--    Eingaben:
--      p_items   [{"id":"inbox","qty":2}, ...]   1 bis 24 Positionen
--      p_billing {"first":"Mia","last":"Beispiel","email":"…","company":"",
--                 "street":"Musterweg 1","zip":"01099","city":"Dresden"}
--      p_payment rechnung | karte | wallet  (bei 0 € immer "frei")
--      p_coupon  null oder z. B. "DEMO10"
--    Antwort: {"order_id":1001,"order_number":"AIMN-1001","total_cents":…,
--              "positions":2,"coupon_used":true}
--    Fehler: Meldung beginnt mit "AIMN_" (die Website übersetzt sie).

create or replace function public.place_order(
  p_items   jsonb,
  p_billing jsonb,
  p_payment text,
  p_coupon  text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid       uuid;
  v_customer  uuid;
  v_first     text;
  v_last      text;
  v_email     text;
  v_company   text;
  v_street    text;
  v_zip       text;
  v_city      text;
  v_payment   text;
  v_coupon    text;
  v_percent   integer := 0;
  v_count     integer;
  v_valid     integer;
  v_sub       bigint;
  v_disc      bigint;
  v_total     bigint;
  v_vat       bigint;
  v_order     bigint;
begin
  -- 2.0 Der Admin verwaltet und bestellt nicht selbst (V3.8)
  if (select public.is_admin()) then
    raise exception 'AIMN_ADMIN_NO_ORDER' using errcode = 'P0001';
  end if;

  -- 2.1 Form der Eingaben prüfen
  if p_items is null or pg_catalog.jsonb_typeof(p_items) <> 'array' then
    raise exception 'AIMN_ITEMS_INVALID' using errcode = 'P0001';
  end if;
  if pg_catalog.jsonb_array_length(p_items) not between 1 and 24 then
    raise exception 'AIMN_ITEMS_INVALID' using errcode = 'P0001';
  end if;
  if p_billing is null or jsonb_typeof(p_billing) <> 'object' then
    raise exception 'AIMN_BILLING_INVALID' using errcode = 'P0001';
  end if;
  if pg_catalog.octet_length(p_items::text) > 4000
     or pg_catalog.octet_length(p_billing::text) > 2000 then
    raise exception 'AIMN_INPUT_TOO_LARGE' using errcode = 'P0001';
  end if;

  -- 2.2 Rechnungsadresse: dieselben Regeln wie die Kasse im Browser
  v_first   := nullif(pg_catalog.btrim(p_billing->>'first'), '');
  v_last    := nullif(pg_catalog.btrim(p_billing->>'last'), '');
  v_email   := pg_catalog.lower(nullif(pg_catalog.btrim(p_billing->>'email'), ''));
  v_company := nullif(pg_catalog.btrim(p_billing->>'company'), '');
  v_street  := nullif(pg_catalog.btrim(p_billing->>'street'), '');
  v_zip     := nullif(pg_catalog.btrim(p_billing->>'zip'), '');
  v_city    := nullif(pg_catalog.btrim(p_billing->>'city'), '');

  if v_first is null or pg_catalog.char_length(v_first) not between 2 and 40 or v_first ~ '[[:cntrl:]]'
     or v_last is null or pg_catalog.char_length(v_last) not between 2 and 40 or v_last ~ '[[:cntrl:]]'
     or v_email is null or pg_catalog.char_length(v_email) > 254
     or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
     or (v_company is not null and (pg_catalog.char_length(v_company) > 60 or v_company ~ '[[:cntrl:]]'))
     or v_street is null or pg_catalog.char_length(v_street) not between 3 and 60 or v_street ~ '[[:cntrl:]]'
     or v_zip is null or v_zip !~ '^[0-9]{5}$'
     or v_city is null or pg_catalog.char_length(v_city) not between 2 and 40 or v_city ~ '[[:cntrl:]]' then
    raise exception 'AIMN_BILLING_INVALID' using errcode = 'P0001';
  end if;

  -- 2.3 Schutz vor Fluten (Flooding)
  select pg_catalog.count(*) into v_count
  from public.orders
  where created_at > pg_catalog.now() - interval '1 minute';
  if v_count >= 20 then
    raise exception 'AIMN_RATE_LIMIT' using errcode = 'P0001';
  end if;

  select pg_catalog.count(*) into v_count
  from public.orders
  where pg_catalog.lower(billing_email) = v_email
    and created_at > pg_catalog.now() - interval '10 minutes';
  if v_count >= 3 then
    raise exception 'AIMN_RATE_LIMIT' using errcode = 'P0001';
  end if;

  -- 2.4 Positionen: jede ID nur einmal, Menge 1 bis 10, Produkt aktiv
  create temporary table if not exists pg_temp.aimn_cart (
    product_id text primary key,
    qty        integer not null
  ) on commit drop;
  delete from pg_temp.aimn_cart where true;   -- "where true": Supabase verbietet DELETE ohne WHERE (pg_safeupdate)

  begin
    insert into pg_temp.aimn_cart (product_id, qty)
    select e->>'id', (e->>'qty')::integer
    from pg_catalog.jsonb_array_elements(p_items) as e;
  exception when others then
    -- doppelte ID, fehlende Menge, Text statt Zahl …
    raise exception 'AIMN_ITEMS_INVALID' using errcode = 'P0001';
  end;

  if exists (select 1 from pg_temp.aimn_cart
             where product_id is null or product_id !~ '^[a-z0-9-]{1,40}$'
                or qty is null or qty not between 1 and 10) then
    raise exception 'AIMN_ITEMS_INVALID' using errcode = 'P0001';
  end if;

  select pg_catalog.count(*) into v_valid
  from pg_temp.aimn_cart c
  join public.products p on p.id = c.product_id and p.active;
  if v_valid <> (select pg_catalog.count(*) from pg_temp.aimn_cart) then
    raise exception 'AIMN_PRODUCT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  -- 2.5 Gutschein: nur gültige, aktive Codes (Prüfung nur hier im Server)
  v_coupon := pg_catalog.upper(nullif(pg_catalog.btrim(p_coupon), ''));
  if v_coupon is not null then
    select percent_off into v_percent
    from public.coupons
    where code = v_coupon and active;
    if not found then
      raise exception 'AIMN_COUPON_INVALID' using errcode = 'P0001';
    end if;
  end if;

  -- 2.6 Summen in ganzen Cent, wie im Browser:
  --     Rabatt kaufmännisch gerundet, MwSt. 19 % ist im Gesamtpreis enthalten
  select pg_catalog.sum(p.price_cents::bigint * c.qty) into v_sub
  from pg_temp.aimn_cart c
  join public.products p on p.id = c.product_id;

  v_disc  := pg_catalog.round(v_sub * v_percent / 100.0);
  v_total := v_sub - v_disc;
  v_vat   := pg_catalog.round(v_total * 19 / 119.0);

  if v_total > 2000000000 then
    raise exception 'AIMN_ITEMS_INVALID' using errcode = 'P0001';
  end if;

  -- 2.7 Zahlungsart: kostenlose Bestellungen brauchen keine
  v_payment := case when v_total = 0 then 'frei' else p_payment end;
  if v_payment is null or v_payment not in ('rechnung', 'karte', 'wallet', 'frei')
     or (v_payment = 'frei' and v_total <> 0) then
    raise exception 'AIMN_PAYMENT_INVALID' using errcode = 'P0001';
  end if;

  -- 2.8 Angemeldet? Dann gehört die Bestellung zum eigenen Profil.
  --     Gast (oder Konto ohne Profil): customer_id bleibt leer.
  v_uid := (select auth.uid());
  if v_uid is not null and exists (select 1 from public.profiles where id = v_uid) then
    v_customer := v_uid;
  end if;

  -- 2.9 Bestellung und Positionen in einem Schritt speichern
  insert into public.orders (
    customer_id, coupon_code, subtotal_cents, discount_cents, total_cents,
    vat_rate_percent, vat_cents,
    billing_first_name, billing_last_name, billing_email, billing_company,
    billing_street, billing_postal_code, billing_city, payment_method
  ) values (
    v_customer, v_coupon, v_sub, v_disc, v_total,
    19, v_vat,
    v_first, v_last, v_email, v_company,
    v_street, v_zip, v_city, v_payment
  )
  returning id into v_order;

  insert into public.order_items (order_id, product_id, quantity, unit_price_cents, price_model)
  select v_order, p.id, c.qty, p.price_cents, p.price_model
  from pg_temp.aimn_cart c
  join public.products p on p.id = c.product_id;

  return pg_catalog.jsonb_build_object(
    'order_id',     v_order,
    'order_number', 'AIMN-' || v_order,
    'total_cents',  v_total,
    'positions',    (select pg_catalog.count(*) from pg_temp.aimn_cart),
    'coupon_used',  v_coupon is not null
  );
end;
$$;

-- Nur diese Funktion ist für Besucher und Angemeldete freigegeben
revoke execute on function public.place_order(jsonb, jsonb, text, text) from public;
grant  execute on function public.place_order(jsonb, jsonb, text, text) to anon, authenticated;

-- Kein direktes Anlegen: zur Sicherheit noch einmal ausdrücklich entziehen
revoke insert, delete on table public.orders, public.order_items from anon, authenticated;


-- 3. Kontrolle (ändert nichts) -------------------------------------------
--    Erwartet: Spalten vorhanden, Funktion für anon und authenticated
--    ausführbar, kein insert-Recht auf orders.
select
  (select count(*) from information_schema.columns
   where table_schema = 'public' and table_name = 'orders'
     and column_name like 'billing_%')                                   as rechnungsspalten_7,
  has_function_privilege('anon', 'public.place_order(jsonb, jsonb, text, text)', 'execute')          as anon_darf_bestellen,
  has_function_privilege('authenticated', 'public.place_order(jsonb, jsonb, text, text)', 'execute') as kunde_darf_bestellen,
  has_table_privilege('anon', 'public.orders', 'insert')                 as anon_darf_direkt_einfuegen_false,
  has_table_privilege('anon', 'public.orders', 'select')                 as anon_darf_lesen_false;
