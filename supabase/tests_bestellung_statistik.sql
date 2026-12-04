-- =====================================================================
-- AIMN Tool Store – Tests für Bonus (Bestellung), Statistik (Tag 49) und Kontoverwaltung (V3.9)
--
-- WAS DIESE DATEI TUT
--   Prüft wie ein Angreifer, ob Besucher, Kunde und Admin bei Bestellungen
--   und Ereignissen genau das dürfen, was in datenmodell.md (Abschnitt 6.3
--   und 6.4) steht. Jeder Test läuft in einem eigenen Unterschritt, der am
--   Ende absichtlich zurückgerollt wird: Es bleibt NICHTS gespeichert,
--   keine Bestellung, kein Ereignis.
--
-- SO GEHT ES
--   Vorher: schema.sql, seed.sql, bestellung.sql, statistik.sql ausgeführt,
--   ein Konto mit Rolle "kunde" und eines mit Rolle "admin" vorhanden.
--   Im SQL Editor als "postgres" die GANZE Datei ausführen (Run).
--   Ergebnis: Tabelle mit allen Tests, Spalte "ok" muss überall "ja" sein.
--
-- Fehlercodes: 42501 = Recht fehlt (permission denied / RLS)
--              23514 = Prüfregel verletzt
--              AIMN_… = eigene Meldung der Bestellfunktion
-- =====================================================================

create temporary table if not exists aimn_testergebnis (
  nr text, test text, erwartet text, ergebnis text, ok text
) on commit preserve rows;
truncate aimn_testergebnis;

do $$
declare
  v_kunde uuid := (select id from public.profiles where role = 'kunde' order by created_at limit 1);
  v_admin uuid := (select id from public.profiles where role = 'admin' order by created_at limit 1);
  addr    text := '{"first":"Max","last":"Muster","email":"test-%s@beispiel.de","street":"Musterweg 1","zip":"01099","city":"Dresden"}';
  t       record;
  v_who   uuid;
  v_got   text;
  v_rows  integer;
begin
  for t in
    select * from (values
      -- nr, test, rolle, wer, sql, erwartet ('ok', 'rows=N' oder Fehlertext)
      ('B1','Gast bestellt (Rechnung)',                       'anon','',
       format('select public.place_order(''[{"id":"inbox","qty":2}]'', %L, ''rechnung'', ''DEMO10'')', format(addr, 'b1')), 'ok'),
      ('B2','Gast liest Bestellungen',                        'anon','',
       'select * from public.orders', '42501'),
      ('B3','Gast legt Bestellung direkt an (ohne Funktion)', 'anon','',
       'insert into public.orders (subtotal_cents, total_cents, vat_cents) values (0, 0, 0)', '42501'),
      ('B4','Gast bestellt unbekanntes Produkt',              'anon','',
       format('select public.place_order(''[{"id":"gibt-es-nicht","qty":1}]'', %L, ''rechnung'')', format(addr, 'b4')), 'AIMN_PRODUCT_UNAVAILABLE'),
      ('B5','Preis aus dem Browser wird ignoriert',           'anon','',
       format('select 1 where (public.place_order(''[{"id":"review","qty":1,"price":1}]'', %L, ''karte'')->>''total_cents'')::int = (select price_cents from public.products where id = ''review'')', format(addr, 'b5')), 'rows=1'),
      ('B6','Erfundener Gutschein',                           'anon','',
       format('select public.place_order(''[{"id":"review","qty":1}]'', %L, ''karte'', ''GRATIS100'')', format(addr, 'b6')), 'AIMN_COUPON_INVALID'),
      ('B7','Menge 11 Plätze',                                'anon','',
       format('select public.place_order(''[{"id":"review","qty":11}]'', %L, ''karte'')', format(addr, 'b7')), 'AIMN_ITEMS_INVALID'),
      ('B8','Kunde bestellt, Bestellung gehört ihm',          'authenticated','kunde',
       format('do $t$ begin perform public.place_order(''[{"id":"review","qty":1}]'', %L, ''wallet''); if not exists (select 1 from public.orders where billing_email = ''test-b8@beispiel.de'' and customer_id = auth.uid()) then raise exception ''AIMN_GEHOERT_NICHT_DEM_KUNDEN''; end if; end $t$', format(addr, 'b8')), 'ok'),
      ('B9','Kunde sieht fremde Bestellungen',                'authenticated','kunde',
       'select * from public.orders where customer_id is distinct from auth.uid()', 'rows=0'),
      ('B10','Kunde ändert Bestellstatus',                    'authenticated','kunde',
       'update public.orders set status = ''storniert''', 'rows=0'),
      ('B11','Admin bestellt (nicht erlaubt)',                'authenticated','admin',
       format('select public.place_order(''[{"id":"review","qty":1}]'', %L, ''karte'')', format(addr, 'b11')), 'AIMN_ADMIN_NO_ORDER'),
      ('K1','Gast listet Konten auf',                         'anon','',
       'select * from public.admin_list_users()', '42501'),
      ('K2','Kunde listet Konten auf',                        'authenticated','kunde',
       'select * from public.admin_list_users()', 'AIMN_NOT_ADMIN'),
      ('K3','Admin listet Konten mit E-Mail auf',             'authenticated','admin',
       'select 1 from public.admin_list_users() where email is not null limit 1', 'rows=1'),
      ('K4','Kunde löscht ein Konto',                         'authenticated','kunde',
       format('select public.admin_delete_user(%L::uuid)', v_admin), 'AIMN_NOT_ADMIN'),
      ('K5','Admin löscht sich selbst',                       'authenticated','admin',
       format('select public.admin_delete_user(%L::uuid)', v_admin), 'AIMN_SELF_DELETE'),
      ('K6','Admin löscht Kundenkonto (zurückgerollt)',       'authenticated','admin',
       format('select public.admin_delete_user(%L::uuid)', v_kunde), 'ok'),
      ('S1','Besucher trägt Ereignis ein',                    'anon','',
       'insert into public.events (session_id, event_name, page_path) values (gen_random_uuid(), ''page_view'', ''/index.html'')', 'ok'),
      ('S2','Besucher liest Ereignisse',                      'anon','',
       'select * from public.events', '42501'),
      ('S3','Besucher ruft Auswertung auf',                   'anon','',
       'select public.analytics_summary(30)', '42501'),
      ('S4','Ereignis mit E-Mail im Pfad',                    'anon','',
       'insert into public.events (session_id, event_name, page_path) values (gen_random_uuid(), ''page_view'', ''/index.html?mail=a@b.de'')', '23514'),
      ('S5','Unbekannter Ereignisname',                       'anon','',
       'insert into public.events (session_id, event_name, page_path) values (gen_random_uuid(), ''login'', ''/index.html'')', '23514'),
      ('S6','Kunde liest Ereignisse',                         'authenticated','kunde',
       'select * from public.events', 'rows=0'),
      ('S7','Kunde ruft Auswertung auf',                      'authenticated','kunde',
       'select public.analytics_summary(30)', 'AIMN_NOT_ADMIN'),
      ('S8','Admin wird nicht gezählt',                       'authenticated','admin',
       'insert into public.events (session_id, event_name, page_path) values (gen_random_uuid(), ''page_view'', ''/admin.html'')', '42501'),
      ('S9','Admin ruft Auswertung auf',                      'authenticated','admin',
       'select public.analytics_summary(30)', 'ok'),
      ('S10','Besucher: Kasse begonnen (Bonus)',              'anon','',
       'insert into public.events (session_id, event_name, page_path) values (gen_random_uuid(), ''begin_checkout'', ''/index.html'')', 'ok')
    ) as x(nr, test, rolle, wer, sql, erwartet)
  loop
    v_who := case t.wer when 'kunde' then v_kunde when 'admin' then v_admin end;
    if t.wer <> '' and v_who is null then
      insert into aimn_testergebnis values (t.nr, t.test, t.erwartet, 'übersprungen: kein Konto mit Rolle ' || t.wer, 'nein');
      continue;
    end if;
    begin
      perform set_config('request.jwt.claim.sub', coalesce(v_who::text, ''), true);
      perform set_config('request.jwt.claims',
        json_build_object('sub', v_who, 'role', t.rolle)::text, true);
      execute format('set local role %I', t.rolle);
      execute t.sql;
      get diagnostics v_rows = row_count;
      v_got := case when t.erwartet like 'rows=%' then 'rows=' || v_rows else 'ok' end;
      raise exception 'AIMN_TEST_ZURUECK';            -- alles wieder zurückrollen
    exception when others then
      if sqlerrm <> 'AIMN_TEST_ZURUECK' then
        v_got := sqlstate || ' ' || sqlerrm;
      end if;
    end;
    insert into aimn_testergebnis values (
      t.nr, t.test, t.erwartet, v_got,
      case when (t.erwartet in ('ok') or t.erwartet like 'rows=%') and v_got = t.erwartet then 'ja'
           when t.erwartet not in ('ok') and t.erwartet not like 'rows=%' and v_got like '%' || t.erwartet || '%' then 'ja'
           else 'NEIN' end);
  end loop;
end $$;

-- Ergebnis. Danach ist nichts gespeichert (Kontrolle in der letzten Zeile).
select nr, test, erwartet, ergebnis, ok from (
  select *, left(nr, 1) as g, nullif(regexp_replace(nr, '\D', '', 'g'), '')::int as n from aimn_testergebnis
  union all
  select 'K', 'Kontrolle: Test-Bestellungen gespeichert?', '0',
         (select count(*)::text from public.orders where billing_email like 'test-b_@beispiel.de'),
         case when (select count(*) from public.orders where billing_email like 'test-b_@beispiel.de') = 0 then 'ja' else 'NEIN' end,
         'Z', 0
) x
order by g, n;
