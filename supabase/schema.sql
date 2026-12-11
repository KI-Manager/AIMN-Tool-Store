-- =====================================================================
-- AIMN Tool Store – Datenbankschema für Supabase (PostgreSQL)
-- Grundlage: datenmodell.md, Version V3.2
--
-- WAS DIESE DATEI TUT
--   Legt alle 10 Tabellen mit Schlüsseln, Prüfregeln und Löschregeln an,
--   verbindet profiles mit dem Login-Dienst (auth.users), legt die
--   Admin-Prüfung und die Trigger an, schaltet Row Level Security (RLS)
--   auf allen Tabellen ein und vergibt die Rechte ausdrücklich mit grant.
--
-- MEHRFACH AUSFÜHRBAR
--   Die Datei darf beliebig oft laufen und löscht keine Daten:
--   Tabellen nur "if not exists", Funktionen "or replace", Trigger und
--   Regeln (Policies) werden vor dem Neuanlegen entfernt und sofort neu
--   angelegt. Rechte werden erst entzogen und dann neu vergeben, damit
--   immer genau die Rechte gelten, die hier stehen.
--   Achtung: Eine bereits bestehende Tabelle wird NICHT verändert. Neue
--   Prüfregeln für bestehende Tabellen bräuchten "alter table".
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR
--   1. supabase/schema.sql  (diese Datei)
--   2. supabase/seed.sql    (Katalogdaten und Gutschein DEMO10)
--   3. supabase/tests.sql   (optional: Rechte prüfen, ändert nichts)
--
-- Alle Daten sind erfunden. Es gibt keine echten Zahlungen.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tabellen
--    Geld in ganzen Cent (integer), Zeit mit Zeitzone (timestamptz),
--    PLZ als Text (sonst ginge die führende 0 von 01099 verloren).
-- ---------------------------------------------------------------------

-- Anbieter
create table if not exists public.vendors (
  id   text primary key
       constraint vendors_id_format check (id ~ '^[a-z0-9-]+$'),
  name text not null
       constraint vendors_name_unique unique
       constraint vendors_name_not_blank check (btrim(name) <> '')
);

-- Umgebungen ("Läuft mit")
create table if not exists public.environments (
  id   text primary key
       constraint environments_id_format check (id ~ '^[a-z0-9-]+$'),
  name text not null
       constraint environments_name_unique unique
       constraint environments_name_not_blank check (btrim(name) <> '')
);

-- Produkte
create table if not exists public.products (
  id           text primary key
               constraint products_id_format check (id ~ '^[a-z0-9-]+$'),
  name         text not null
               constraint products_name_not_blank check (btrim(name) <> ''),
  type         text not null
               constraint products_type_check
               check (type in ('agent', 'flow', 'prompt', 'kit', 'bundle')),
  area         text not null
               constraint products_area_check
               check (area in ('Marketing', 'Vertrieb', 'Entwicklung',
                               'Büro & Produktivität', 'Kundenservice',
                               'Recherche', 'Governance')),
  -- Anbieter mit Produkten lässt sich nicht löschen (on delete restrict)
  vendor_id    text not null
               references public.vendors (id) on delete restrict,
  -- Preis pro Platz in Cent; bei Abo pro Monat
  price_cents  integer not null
               constraint products_price_min check (price_cents >= 0),
  price_model  text not null
               constraint products_price_model_check
               check (price_model in ('frei', 'einmal', 'abo')),
  access_level text not null
               constraint products_access_level_check
               check (access_level in ('niedrig', 'mittel', 'hoch')),
  description  text not null
               constraint products_description_not_blank check (btrim(description) <> ''),
  details      jsonb not null default '{}'::jsonb
               constraint products_details_object check (jsonb_typeof(details) = 'object'),
  image_path   text not null
               constraint products_image_path_format
               check (image_path ~ '^img/produkt-[a-z0-9-]+\.(svg|webp|jpg|jpeg)$'),
  image_alt    text not null
               constraint products_image_alt_not_blank check (btrim(image_alt) <> ''),
  sort_order   integer not null
               constraint products_sort_order_min check (sort_order >= 0)
               constraint products_sort_order_unique unique,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  -- "frei" genau dann, wenn der Preis 0 ist
  constraint products_free_means_zero check ((price_model = 'frei') = (price_cents = 0))
);

-- Merkmale eines Produkts (eine Zeile je Merkmal, 1. Normalform)
create table if not exists public.product_features (
  id         bigint generated always as identity primary key,
  -- Merkmale verschwinden mit ihrem Produkt (on delete cascade)
  product_id text not null
             references public.products (id) on delete cascade,
  position   integer not null
             constraint product_features_position_min check (position >= 1),
  feature    text not null
             constraint product_features_feature_not_blank check (btrim(feature) <> ''),
  constraint product_features_product_position_unique unique (product_id, position)
);

-- Zwischentabelle Produkte <-> Umgebungen (n : m)
create table if not exists public.product_environments (
  product_id     text not null
                 references public.products (id) on delete cascade,
  environment_id text not null
                 references public.environments (id) on delete restrict,
  primary key (product_id, environment_id)
);

-- Inhalt eines Bundles (Bundles sind selbst Produkte, n : m auf sich selbst)
create table if not exists public.bundle_items (
  bundle_id  text not null
             references public.products (id) on delete cascade,
  product_id text not null
             references public.products (id) on delete restrict,
  primary key (bundle_id, product_id),
  constraint bundle_items_not_self check (bundle_id <> product_id)
);

-- Kundenprofile: 1 : 1 zum Login-Dienst über dieselbe ID.
-- Name und Adresse sind optional: beim Registrieren gibt es noch keine
-- Adresse; sie wird in "Mein Konto" nachgetragen.
create table if not exists public.profiles (
  id          uuid primary key
              references auth.users (id) on delete cascade,
  -- Namen: 1 bis 40 Zeichen, keine Steuerzeichen (Tab, Zeilenumbruch …)
  first_name  text
              constraint profiles_first_name_length
              check (first_name is null or char_length(first_name) between 1 and 40)
              constraint profiles_first_name_no_control
              check (first_name is null or first_name !~ '[[:cntrl:]]'),
  last_name   text
              constraint profiles_last_name_length
              check (last_name is null or char_length(last_name) between 1 and 40)
              constraint profiles_last_name_no_control
              check (last_name is null or last_name !~ '[[:cntrl:]]'),
  company     text
              constraint profiles_company_length
              check (company is null or char_length(company) between 1 and 100),
  street      text
              constraint profiles_street_length
              check (street is null or char_length(street) between 1 and 100),
  -- PLZ wird nur geprüft, wenn eine eingetragen ist
  postal_code text
              constraint profiles_postal_code_format
              check (postal_code is null or postal_code ~ '^[0-9]{5}$'),
  city        text
              constraint profiles_city_length
              check (city is null or char_length(city) between 1 and 60),
  role        text not null default 'kunde'
              constraint profiles_role_check check (role in ('kunde', 'admin')),
  created_at  timestamptz not null default now()
);

-- Gutscheine
create table if not exists public.coupons (
  code        text primary key
              constraint coupons_code_format check (code ~ '^[A-Z0-9]+$'),
  percent_off integer not null
              constraint coupons_percent_range check (percent_off between 1 and 100),
  active      boolean not null default true
);

-- Bestellungen (Summen werden wie auf einem Beleg festgehalten)
create table if not exists public.orders (
  id               bigint generated always as identity (start with 1001) primary key,
  -- Kunde mit Bestellungen lässt sich nicht löschen (on delete restrict)
  customer_id      uuid not null
                   references public.profiles (id) on delete restrict,
  -- Wird ein Gutschein gelöscht, bleibt die Bestellung, das Feld wird leer
  coupon_code      text
                   references public.coupons (code) on delete set null,
  status           text not null default 'eingegangen'
                   constraint orders_status_check
                   check (status in ('eingegangen', 'bereitgestellt', 'storniert')),
  subtotal_cents   integer not null
                   constraint orders_subtotal_min check (subtotal_cents >= 0),
  discount_cents   integer not null default 0
                   constraint orders_discount_min check (discount_cents >= 0),
  total_cents      integer not null,
  vat_rate_percent integer not null default 19
                   constraint orders_vat_rate_range check (vat_rate_percent between 0 and 100),
  vat_cents        integer not null
                   constraint orders_vat_min check (vat_cents >= 0),
  created_at       timestamptz not null default now(),
  constraint orders_discount_max check (discount_cents <= subtotal_cents),
  constraint orders_total_check  check (total_cents = subtotal_cents - discount_cents),
  constraint orders_vat_max      check (vat_cents <= total_cents)
);

-- Bestellpositionen
create table if not exists public.order_items (
  id               bigint generated always as identity primary key,
  order_id         bigint not null
                   references public.orders (id) on delete cascade,
  product_id       text not null
                   references public.products (id) on delete restrict,
  quantity         integer not null
                   constraint order_items_quantity_range check (quantity between 1 and 10),
  -- Preis und Preismodell zum Kaufzeitpunkt (kommen aus products, nie aus dem Browser)
  unit_price_cents integer not null
                   constraint order_items_unit_price_min check (unit_price_cents >= 0),
  price_model      text not null
                   constraint order_items_price_model_check
                   check (price_model in ('frei', 'einmal', 'abo')),
  constraint order_items_order_product_unique unique (order_id, product_id)
);

-- Verzeichnisse (Indizes) für Fremdschlüssel: schnellere Suche und Löschprüfung
create index if not exists products_vendor_id_idx             on public.products (vendor_id);
create index if not exists product_environments_env_id_idx    on public.product_environments (environment_id);
create index if not exists bundle_items_product_id_idx        on public.bundle_items (product_id);
create index if not exists orders_customer_id_idx             on public.orders (customer_id);
create index if not exists orders_coupon_code_idx             on public.orders (coupon_code);
create index if not exists order_items_product_id_idx         on public.order_items (product_id);


-- ---------------------------------------------------------------------
-- 2. Funktionen und Trigger
--    "set search_path = ''" heißt: Die Funktion sucht Tabellen nur dort,
--    wo sie ausdrücklich genannt sind (public.profiles). So kann niemand
--    eine gleichnamige Tabelle unterschieben.
-- ---------------------------------------------------------------------

-- 2.1 Admin-Prüfung: Ist die angemeldete Person Admin?
--     security definer: läuft mit den Rechten des Erstellers, damit sie
--     profiles lesen kann, ohne dass Besucher profiles lesen dürfen.
--     Für Besucher (keine Anmeldung) ergibt sie immer false.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- Die Regeln (Policies) rufen is_admin() auch für Besucher auf.
-- Ohne dieses Recht käme "permission denied for function is_admin".
revoke execute on function public.is_admin() from public;
grant  execute on function public.is_admin() to anon, authenticated;


-- 2.2 Profil beim Registrieren anlegen
--     Vor- und Nachname kommen aus den Registrierungsangaben
--     (supabase.auth.signUp mit options.data = { first_name, last_name }).
--     Bereinigung je Name:
--       1. Tabs, Zeilenumbrüche, andere Steuerzeichen und mehrere
--          Leerzeichen hintereinander -> ein Leerzeichen
--       2. Leerzeichen am Rand weg, höchstens 40 Zeichen
--       3. leer -> null
--     Dadurch erfüllt der Wert immer die Prüfregeln und keine
--     Registrierung scheitert am Trigger.
--     Der Name bleibt zusätzlich in den Anmeldedaten von Supabase Auth
--     (auth.users, auth.identities); ein Entfernen scheitert an Supabase
--     selbst, siehe kontodaten.sql (Tag 55).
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- 2.3 Bundle-Prüfung: bundle_id muss ein Produkt vom Typ "bundle" sein
create or replace function public.check_bundle_item()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.products
    where id = new.bundle_id and type = 'bundle'
  ) then
    raise exception 'bundle_items: "%" ist kein Produkt vom Typ bundle', new.bundle_id
      using errcode = '23514';  -- gleicher Fehlercode wie eine verletzte Prüfregel
  end if;
  return new;
end;
$$;

-- Nur als Trigger gedacht, nicht über die API aufrufbar
revoke execute on function public.check_bundle_item() from public, anon, authenticated;

drop trigger if exists bundle_items_check_type on public.bundle_items;
create trigger bundle_items_check_type
  before insert or update on public.bundle_items
  for each row execute function public.check_bundle_item();


-- ---------------------------------------------------------------------
-- 3. Rechte (grant)
--    Stufe 1: Welche Rolle darf eine Tabelle überhaupt benutzen?
--    anon = Besucher ohne Login, authenticated = angemeldet.
--    Zuerst alles entziehen, dann nur das Nötige vergeben.
--    Fehlt ein Recht: Fehler 42501 "permission denied".
-- ---------------------------------------------------------------------

revoke all on table
  public.vendors, public.environments, public.products,
  public.product_features, public.product_environments, public.bundle_items,
  public.profiles, public.coupons, public.orders, public.order_items
from anon, authenticated;

-- Katalog: alle dürfen lesen (welche Zeilen, regelt RLS)
grant select on table
  public.vendors, public.environments, public.products,
  public.product_features, public.product_environments, public.bundle_items
to anon, authenticated;

-- Katalog pflegen: nur Angemeldete, und RLS lässt nur den Admin durch
grant insert, update on table
  public.vendors, public.environments, public.products
to authenticated;
grant insert, update, delete on table
  public.product_features, public.product_environments, public.bundle_items
to authenticated;

-- Gutscheine: nur Angemeldete, RLS lässt nur den Admin durch
grant select, insert, update on table public.coupons to authenticated;

-- Profile: lesen; ändern NUR diese Spalten (nie role, nie id)
grant select on table public.profiles to authenticated;
grant update (first_name, last_name, company, street, postal_code, city)
  on table public.profiles to authenticated;

-- Bestellungen: lesen; ändern NUR den Status (RLS: nur Admin)
-- Anlegen kommt später (Bonus) und ist heute nicht erlaubt.
grant select on table public.orders, public.order_items to authenticated;
grant update (status) on table public.orders to authenticated;


-- ---------------------------------------------------------------------
-- 4. Row Level Security (RLS)
--    Stufe 2: Welche ZEILEN darf die Rolle sehen oder ändern?
--    Passt keine Zeile, kommen 0 Zeilen zurück (kein Fehler).
--    "(select auth.uid())" wird je Abfrage nur einmal berechnet.
-- ---------------------------------------------------------------------

alter table public.vendors              enable row level security;
alter table public.environments         enable row level security;
alter table public.products             enable row level security;
alter table public.product_features     enable row level security;
alter table public.product_environments enable row level security;
alter table public.bundle_items         enable row level security;
alter table public.profiles             enable row level security;
alter table public.coupons              enable row level security;
alter table public.orders               enable row level security;
alter table public.order_items          enable row level security;

-- 4.1 products: aktive für alle, alle für den Admin
drop policy if exists products_select on public.products;
create policy products_select on public.products
  for select to anon, authenticated
  using (active or (select public.is_admin()));

drop policy if exists products_insert_admin on public.products;
create policy products_insert_admin on public.products
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists products_update_admin on public.products;
create policy products_update_admin on public.products
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 4.2 vendors: sichtbar, wenn mindestens ein aktives Produkt dazugehört
drop policy if exists vendors_select on public.vendors;
create policy vendors_select on public.vendors
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p
            where p.vendor_id = vendors.id and p.active)
    or (select public.is_admin())
  );

drop policy if exists vendors_insert_admin on public.vendors;
create policy vendors_insert_admin on public.vendors
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists vendors_update_admin on public.vendors;
create policy vendors_update_admin on public.vendors
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 4.3 environments: sichtbar, wenn ein aktives Produkt darin läuft
drop policy if exists environments_select on public.environments;
create policy environments_select on public.environments
  for select to anon, authenticated
  using (
    exists (select 1
            from public.product_environments pe
            join public.products p on p.id = pe.product_id
            where pe.environment_id = environments.id and p.active)
    or (select public.is_admin())
  );

drop policy if exists environments_insert_admin on public.environments;
create policy environments_insert_admin on public.environments
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists environments_update_admin on public.environments;
create policy environments_update_admin on public.environments
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 4.4 product_features: Merkmale aktiver Produkte
drop policy if exists product_features_select on public.product_features;
create policy product_features_select on public.product_features
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p
            where p.id = product_features.product_id and p.active)
    or (select public.is_admin())
  );

drop policy if exists product_features_insert_admin on public.product_features;
create policy product_features_insert_admin on public.product_features
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists product_features_update_admin on public.product_features;
create policy product_features_update_admin on public.product_features
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists product_features_delete_admin on public.product_features;
create policy product_features_delete_admin on public.product_features
  for delete to authenticated
  using ((select public.is_admin()));

-- 4.5 product_environments: Zuordnungen aktiver Produkte
drop policy if exists product_environments_select on public.product_environments;
create policy product_environments_select on public.product_environments
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p
            where p.id = product_environments.product_id and p.active)
    or (select public.is_admin())
  );

drop policy if exists product_environments_insert_admin on public.product_environments;
create policy product_environments_insert_admin on public.product_environments
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists product_environments_update_admin on public.product_environments;
create policy product_environments_update_admin on public.product_environments
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists product_environments_delete_admin on public.product_environments;
create policy product_environments_delete_admin on public.product_environments
  for delete to authenticated
  using ((select public.is_admin()));

-- 4.6 bundle_items: sichtbar, wenn Bundle UND enthaltenes Produkt aktiv sind
drop policy if exists bundle_items_select on public.bundle_items;
create policy bundle_items_select on public.bundle_items
  for select to anon, authenticated
  using (
    (exists (select 1 from public.products b
             where b.id = bundle_items.bundle_id and b.active)
     and exists (select 1 from public.products p
                 where p.id = bundle_items.product_id and p.active))
    or (select public.is_admin())
  );

drop policy if exists bundle_items_insert_admin on public.bundle_items;
create policy bundle_items_insert_admin on public.bundle_items
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists bundle_items_update_admin on public.bundle_items;
create policy bundle_items_update_admin on public.bundle_items
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists bundle_items_delete_admin on public.bundle_items;
create policy bundle_items_delete_admin on public.bundle_items
  for delete to authenticated
  using ((select public.is_admin()));

-- 4.7 profiles: eigenes lesen und ändern; Admin liest alle
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 4.8 coupons: nur der Admin
drop policy if exists coupons_select_admin on public.coupons;
create policy coupons_select_admin on public.coupons
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists coupons_insert_admin on public.coupons;
create policy coupons_insert_admin on public.coupons
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists coupons_update_admin on public.coupons;
create policy coupons_update_admin on public.coupons
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 4.9 orders: eigene lesen; Admin liest alle und ändert den Status
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select to authenticated
  using (customer_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists orders_update_status_admin on public.orders;
create policy orders_update_status_admin on public.orders
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 4.10 order_items: Positionen eigener Bestellungen; Admin liest alle
drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items
  for select to authenticated
  using (
    exists (select 1 from public.orders o
            where o.id = order_items.order_id
              and o.customer_id = (select auth.uid()))
    or (select public.is_admin())
  );
