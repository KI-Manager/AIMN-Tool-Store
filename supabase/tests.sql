-- =====================================================================
-- AIMN Tool Store – Tests für Rechte und Regeln (Supabase SQL Editor)
--
-- WAS DIESE DATEI TUT
--   Prüft, ob Besucher, Kunde und Admin genau das dürfen, was in
--   datenmodell.md Abschnitt 6 steht. Jeder Test steht in
--   "begin; ... rollback;" und ändert darum NICHTS dauerhaft
--   (Ausnahme: Vorbereitung V2, die bewusst die Admin-Rolle vergibt).
--
-- SO GEHT ES
--   1. Erst schema.sql, dann seed.sql ausführen.
--   2. Zwei Testkonten über die Registrierung anlegen (Kunde und Admin),
--      E-Mails mit Plus-Adresse, nicht example.org (siehe datenmodell.md).
--   3. Ihre IDs nachsehen (Vorbereitung V1) und in dieser Datei mit
--      Suchen/Ersetzen einsetzen: <KUNDE-UUID> und <ADMIN-UUID>.
--      Vergessene Platzhalter erzeugen absichtlich einen Fehler.
--   4. Jeden Test-Block EINZELN markieren und ausführen ("Run selected").
--      Erwartetes Ergebnis steht jeweils darüber.
--
-- WIE DIE ROLLEN NACHGESTELLT WERDEN
--   "set local role anon"           -> Besucher ohne Login
--   "set local role authenticated"  -> angemeldet
--   request.jwt.claims mit "sub"    -> wer angemeldet ist (auth.uid())
--   "local" heißt: gilt nur bis zum rollback.
--
-- Fehlercodes: 42501 = permission denied (Recht fehlt, kein grant)
--              23514 = Prüfregel verletzt
-- =====================================================================


-- ---------------------------------------------------------------------
-- Vorbereitung V1: IDs der Testkonten nachsehen (ändert nichts)
-- Erwartet: je Testkonto eine Zeile mit Profil (Trigger hat es angelegt)
-- ---------------------------------------------------------------------
select u.id, u.email, p.first_name, p.last_name, p.role
from auth.users u
left join public.profiles p on p.id = u.id
order by u.created_at desc;

-- ---------------------------------------------------------------------
-- Vorbereitung V2: Admin-Rolle vergeben (bleibt bewusst bestehen)
-- So wird die Rolle vergeben: nur hier im SQL Editor.
-- Erwartet: UPDATE 1
-- ---------------------------------------------------------------------
update public.profiles set role = 'admin' where id = '<ADMIN-UUID>';


-- =====================================================================
-- A. BESUCHER (anon)
-- =====================================================================

-- A1 Besucher liest profiles
-- Erwartet: FEHLER 42501 permission denied for table profiles (nicht 0 Zeilen)
begin;
set local role anon;
select * from public.profiles;
rollback;

-- A2 Besucher liest orders
-- Erwartet: FEHLER 42501 permission denied for table orders
begin;
set local role anon;
select * from public.orders;
rollback;

-- A3 Besucher liest coupons
-- Erwartet: FEHLER 42501 permission denied for table coupons
begin;
set local role anon;
select * from public.coupons;
rollback;

-- A4 Besucher liest den Katalog
-- Erwartet: produkte 24, merkmale 72, anbieter 9, ist_admin false
begin;
set local role anon;
select (select count(*) from public.products)         as produkte,
       (select count(*) from public.product_features) as merkmale,
       (select count(*) from public.vendors)          as anbieter,
       public.is_admin()                              as ist_admin;
rollback;

-- A5 Besucher sieht nur aktive Produkte
-- "ci" wird (als Datenbank-Besitzer) vorübergehend ausgeblendet.
-- Erwartet: produkte 23, ci_sichtbar 0, ci_merkmale 0
begin;
update public.products set active = false where id = 'ci';
set local role anon;
select (select count(*) from public.products)                                 as produkte,
       (select count(*) from public.products where id = 'ci')                 as ci_sichtbar,
       (select count(*) from public.product_features where product_id = 'ci') as ci_merkmale;
rollback;

-- A6 Besucher ändert einen Preis
-- Erwartet: FEHLER 42501 permission denied for table products (anon hat kein update)
begin;
set local role anon;
update public.products set price_cents = 1 where id = 'inbox';
rollback;


-- =====================================================================
-- B. KUNDE (authenticated, Rolle kunde)
-- =====================================================================

-- B1 Kunde liest sein Profil
-- Erwartet: genau 1 Zeile (die eigene), role = kunde
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
select id, first_name, last_name, role from public.profiles;
rollback;

-- B2 Kunde setzt seine Rolle auf admin
-- Erwartet: FEHLER 42501 permission denied for table profiles
--           (kein Änderungsrecht auf die Spalte role)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
update public.profiles set role = 'admin' where id = '<KUNDE-UUID>';
rollback;

-- B3 Kunde ändert ein fremdes Profil (das des Admins)
-- Erwartet: geaenderte_zeilen 0
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
with u as (
  update public.profiles set city = 'Irgendwo' where id = '<ADMIN-UUID>' returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- B4 Kunde trägt seine eigene Adresse nach
-- Erwartet: geaenderte_zeilen 1
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
with u as (
  update public.profiles
  set company = 'Beispiel GmbH', street = 'Musterweg 1', postal_code = '01099', city = 'Dresden'
  where id = '<KUNDE-UUID>'
  returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- B5 Kunde trägt eine falsche PLZ ein
-- Erwartet: FEHLER 23514 (Prüfregel profiles_postal_code_format)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
update public.profiles set postal_code = '123' where id = '<KUNDE-UUID>';
rollback;

-- B6 Kunde ändert einen Preis
-- Erwartet: geaenderte_zeilen 0 (Recht vorhanden für den Admin, Regel lässt Kunden nicht durch)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
with u as (
  update public.products set price_cents = 1 returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- B7 Kunde liest Gutscheine
-- Erwartet: 0 Zeilen (DEMO10 bleibt unsichtbar)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
select * from public.coupons;
rollback;

-- B8 Kunde liest eigene, aber keine fremden Bestellungen
-- Zwei Testbestellungen werden (als Datenbank-Besitzer) nur für diesen Test angelegt.
-- Erwartet: eigene_bestellungen 1, eigene_positionen 1, ist_admin false
begin;
insert into public.orders (id, customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  overriding system value
  values (999001, '<KUNDE-UUID>', 1900, 0, 1900, 303),
         (999002, '<ADMIN-UUID>', 600, 0, 600, 96);
insert into public.order_items (order_id, product_id, quantity, unit_price_cents, price_model)
  values (999001, 'review', 1, 1900, 'einmal'),
         (999002, 'inbox',  1,  600, 'abo');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
select (select count(*) from public.orders)      as eigene_bestellungen,
       (select count(*) from public.order_items) as eigene_positionen,
       public.is_admin()                         as ist_admin;
rollback;

-- B9 Kunde ändert den Status seiner Bestellung
-- Erwartet: geaenderte_zeilen 0 (nur der Admin ändert den Status)
begin;
insert into public.orders (id, customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  overriding system value
  values (999001, '<KUNDE-UUID>', 1900, 0, 1900, 303);
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
with u as (
  update public.orders set status = 'storniert' where id = 999001 returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- B10 Kunde legt selbst eine Bestellung an
-- Erwartet: FEHLER 42501 permission denied for table orders (kommt später als Bonus)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
insert into public.orders (customer_id, subtotal_cents, total_cents, vat_cents)
  values ('<KUNDE-UUID>', 0, 0, 0);
rollback;

-- B11 Wer darf welche Funktion aufrufen? (Abfrage der Rechte, ändert nichts)
-- Erwartet: is_admin true/true; handle_new_user false/false; check_bundle_item false/false
select f as funktion,
       has_function_privilege('anon',          f, 'execute') as anon,
       has_function_privilege('authenticated', f, 'execute') as angemeldet
from unnest(array['public.is_admin()',
                  'public.handle_new_user()',
                  'public.check_bundle_item()']) as f;


-- =====================================================================
-- C. ADMIN (authenticated, Rolle admin aus Vorbereitung V2)
-- =====================================================================

-- C1 Admin liest Gutscheine, alle Profile und erkennt sich als Admin
-- Erwartet: gutscheine 1 (DEMO10), profile >= 2, ist_admin true
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
select (select count(*) from public.coupons)  as gutscheine,
       (select count(*) from public.profiles) as profile,
       public.is_admin()                      as ist_admin;
rollback;

-- C2 Admin ändert den Status einer Bestellung
-- Erwartet: geaenderte_zeilen 1
begin;
insert into public.orders (id, customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  overriding system value
  values (999001, '<KUNDE-UUID>', 1900, 0, 1900, 303);
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
with u as (
  update public.orders set status = 'bereitgestellt' where id = 999001 returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- C3 Admin ändert eine Summe einer Bestellung (nicht erlaubt, nur Status)
-- Erwartet: FEHLER 42501 permission denied for table orders
begin;
insert into public.orders (id, customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  overriding system value
  values (999001, '<KUNDE-UUID>', 1900, 0, 1900, 303);
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
update public.orders set total_cents = 1 where id = 999001;
rollback;

-- C4 Admin pflegt ein Produkt (Preis ändern, aus dem Shop nehmen)
-- Erwartet: geaenderte_zeilen 1
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
with u as (
  update public.products set price_cents = 700, active = false where id = 'inbox' returning 1
)
select count(*) as geaenderte_zeilen from u;
rollback;

-- C5 Admin legt ein Nicht-Bundle als Bundle an
-- Erwartet: FEHLER 23514 bundle_items: "inbox" ist kein Produkt vom Typ bundle
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
insert into public.bundle_items (bundle_id, product_id) values ('inbox', 'ci');
rollback;

-- C6 Auch der Admin vergibt keine Rollen über die Website
-- Erwartet: FEHLER 42501 permission denied for table profiles
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<ADMIN-UUID>","role":"authenticated"}', true);
update public.profiles set role = 'admin' where id = '<KUNDE-UUID>';
rollback;


-- =====================================================================
-- D. PRÜFREGELN (als Datenbank-Besitzer, ohne Rollen)
-- =====================================================================

-- D1 "frei" mit Preis über 0
-- Erwartet: FEHLER 23514 (products_free_means_zero)
begin;
update public.products set price_cents = 100 where id = 'meeting';
rollback;

-- D2 Gesamtsumme passt nicht zu Zwischensumme minus Rabatt
-- Erwartet: FEHLER 23514 (orders_total_check)
begin;
insert into public.orders (customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  values ('<KUNDE-UUID>', 1800, 180, 1800, 287);
rollback;

-- D3 Menge 11 Plätze
-- Erwartet: FEHLER 23514 (order_items_quantity_range)
begin;
insert into public.orders (id, customer_id, subtotal_cents, discount_cents, total_cents, vat_cents)
  overriding system value
  values (999001, '<KUNDE-UUID>', 0, 0, 0, 0);
insert into public.order_items (order_id, product_id, quantity, unit_price_cents, price_model)
  values (999001, 'meeting', 11, 0, 'frei');
rollback;


-- =====================================================================
-- E. PROFIL-TRIGGER BEI DER REGISTRIERUNG
--    Am sichersten über die echte Registrierung testen (ohne Namen und
--    mit einem 60 Zeichen langen Vornamen) und danach V1 ausführen.
--    Erwartet: Registrierung klappt immer; ohne Namen -> first_name und
--    last_name leer (null); langer Name -> genau 40 Zeichen.
--
--    Kurzform hier im Editor (legt einen Login-Eintrag nur innerhalb
--    des Tests an). Erwartet: zeile 1: null, null; zeile 2: 40, Beispiel
--    Meldet Supabase hier einen Fehler zu auth.users (der Aufbau dieser
--    Tabelle gehört Supabase), den Test nur über die Registrierung machen.
-- =====================================================================
begin;
insert into auth.users (id, raw_user_meta_data)
  values ('00000000-0000-4000-8000-000000000001', '{}'::jsonb),
         ('00000000-0000-4000-8000-000000000002',
          '{"first_name":"Maximiliane-Annabell-Konstanze-Friederike-Charlotte-Sophia","last_name":"  Beispiel  "}'::jsonb);
select id, first_name, char_length(first_name) as laenge_vorname, last_name
from public.profiles
where id in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002')
order by id;
rollback;

-- E2 Namen mit Tab, Zeilenumbruch und nur Leerraum
--    Zeile 3: Vorname "Mia Lena" (Tab und Zeilenumbruch -> ein Leerzeichen),
--             Nachname "Beispiel" (Leerraum am Rand entfernt)
--    Zeile 4: Vorname null (nur Tab/Zeilenumbruch), Nachname null
--             (leerer Text)
--    Erwartet:
--      ...0003 | Mia Lena | Beispiel | steuerzeichen_vorname false
--      ...0004 | null     | null     | steuerzeichen_vorname null
--    Gleicher Hinweis wie bei E: notfalls über die Registrierung testen.
begin;
insert into auth.users (id, raw_user_meta_data)
  values ('00000000-0000-4000-8000-000000000003',
          jsonb_build_object('first_name', E'Mia\t\n Lena', 'last_name', E'\n  Beispiel\t')),
         ('00000000-0000-4000-8000-000000000004',
          jsonb_build_object('first_name', E'\t\n', 'last_name', ''));
select id, first_name, last_name,
       first_name ~ '[[:cntrl:]]' as steuerzeichen_vorname
from public.profiles
where id in ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000004')
order by id;
rollback;

-- E3 Kunde schreibt in "Mein Konto" einen Namen mit Zeilenumbruch
--    Erwartet: FEHLER 23514 (Prüfregel profiles_first_name_no_control)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<KUNDE-UUID>","role":"authenticated"}', true);
update public.profiles set first_name = E'Mia\nLena' where id = '<KUNDE-UUID>';
rollback;
