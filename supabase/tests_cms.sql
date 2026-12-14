-- =====================================================================
-- AIMN Tool Store – Tests für das Mini-CMS (Tag 56, datenmodell.md 6.7)
--
-- WAS DIESE DATEI TUT
--   Prüft wie ein Angreifer, ob Besucher, Kunde und Admin bei FAQ,
--   Aktionsbanner, Seitentexten und Verlauf genau das dürfen, was in
--   datenmodell.md (Abschnitt 6) steht. Vor jedem Test legt sie eigene
--   Testinhalte an (Text beginnt mit "AIMN-TEST"). Jeder Test wird am Ende
--   absichtlich zurückgerollt: Es bleibt NICHTS gespeichert, auch kein
--   Verlaufseintrag.
--
-- SO GEHT ES
--   Vorher: cms.sql ausgeführt, ein Konto mit Rolle "kunde" und eines mit
--   Rolle "admin" vorhanden.
--   Im SQL Editor als "postgres" die GANZE Datei ausführen (Run).
--   Ergebnis: Tabelle mit allen Tests, Spalte "ok" muss überall "ja" sein.
--
-- Fehlercodes: 42501 = Recht fehlt (permission denied / RLS)
--              23514 = Prüfregel verletzt
-- =====================================================================

create temporary table if not exists aimn_testergebnis_cms (
  nr text, test text, erwartet text, ergebnis text, ok text
) on commit preserve rows;
truncate aimn_testergebnis_cms;

do $$
declare
  v_kunde uuid := (select id from public.profiles where role = 'kunde' order by created_at limit 1);
  v_admin uuid := (select id from public.profiles where role = 'admin' order by created_at limit 1);
  t       record;
  v_who   uuid;
  v_got   text;
  v_rows  integer;
begin
  for t in
    select * from (values
      -- nr, test, rolle, wer, sql, erwartet ('ok', 'rows=N' oder Fehlercode)
      ('C1','Besucher liest FAQ-Entwurf',                       'anon','',
       'select * from public.faq where frage = ''AIMN-TEST Entwurf''', 'rows=0'),
      ('C2','Besucher liest veröffentlichte FAQ',               'anon','',
       'select * from public.faq where frage = ''AIMN-TEST veröffentlicht''', 'rows=1'),
      ('C3','Besucher legt FAQ an',                             'anon','',
       'insert into public.faq (frage, antwort) values (''AIMN-TEST x'', ''x'')', '42501'),
      ('C4','Besucher löscht FAQ',                              'anon','',
       'delete from public.faq where frage like ''AIMN-TEST%''', '42501'),
      ('C5','Kunde legt FAQ an',                                'authenticated','kunde',
       'insert into public.faq (frage, antwort) values (''AIMN-TEST x'', ''x'')', '42501'),
      ('C6','Kunde liest FAQ-Entwurf',                          'authenticated','kunde',
       'select * from public.faq where frage = ''AIMN-TEST Entwurf''', 'rows=0'),
      ('C7','Kunde ändert veröffentlichte FAQ',                 'authenticated','kunde',
       'update public.faq set antwort = ''gehackt'' where frage = ''AIMN-TEST veröffentlicht''', 'rows=0'),
      ('C8','Kunde veröffentlicht Entwurf',                     'authenticated','kunde',
       'update public.faq set status = ''veroeffentlicht'' where frage = ''AIMN-TEST Entwurf''', 'rows=0'),
      ('C9','Kunde löscht FAQ',                                 'authenticated','kunde',
       'delete from public.faq where frage like ''AIMN-TEST%''', 'rows=0'),
      ('C10','Besucher sieht Banner vor dem Zeitraum',          'anon','',
       'select * from public.aktionsbanner where text = ''AIMN-TEST Zukunft''', 'rows=0'),
      ('C11','Besucher sieht Banner im Zeitraum',               'anon','',
       'select * from public.aktionsbanner where text = ''AIMN-TEST jetzt''', 'rows=1'),
      ('C12','Besucher sieht Banner-Entwurf',                   'anon','',
       'select * from public.aktionsbanner where text = ''AIMN-TEST Banner-Entwurf''', 'rows=0'),
      ('C13','Besucher liest Seitentext-Entwurf',               'anon','',
       'select * from public.seitentexte where seite = ''aimn-test''', 'rows=0'),
      ('C14','Besucher liest Verlauf',                          'anon','',
       'select * from public.cms_verlauf', '42501'),
      ('C15','Kunde liest Verlauf',                             'authenticated','kunde',
       'select * from public.cms_verlauf', 'rows=0'),
      ('C16','Besucher ruft Verlaufs-Löschung auf',             'anon','',
       'select public.purge_old_cms_verlauf()', '42501'),
      ('C17','Admin liest FAQ-Entwurf',                         'authenticated','admin',
       'select * from public.faq where frage = ''AIMN-TEST Entwurf''', 'rows=1'),
      ('C18','Admin veröffentlicht Entwurf',                    'authenticated','admin',
       'update public.faq set status = ''veroeffentlicht'' where frage = ''AIMN-TEST Entwurf''', 'rows=1'),
      ('C19','Admin löscht FAQ',                                'authenticated','admin',
       'delete from public.faq where frage = ''AIMN-TEST Entwurf''', 'rows=1'),
      ('C20','Admin legt an: Verlauf mit seinem Konto',         'authenticated','admin',
       'do $t$ declare v bigint; begin
          insert into public.faq (frage, antwort) values (''AIMN-TEST neu'', ''x'') returning id into v;
          if not exists (select 1 from public.cms_verlauf
                          where tabelle = ''faq'' and datensatz_id = v and aktion = ''angelegt''
                            and geaendert_von = auth.uid() and nachher->>''frage'' = ''AIMN-TEST neu'')
          then raise exception ''AIMN_VERLAUF_FEHLT''; end if; end $t$', 'ok'),
      ('C21','Admin ändert: updated_at neu, Verlauf vorher/nachher', 'authenticated','admin',
       'do $t$ declare v bigint; begin
          update public.faq set antwort = ''neu'' where frage = ''AIMN-TEST veröffentlicht'' returning id into v;
          if not exists (select 1 from public.cms_verlauf
                          where tabelle = ''faq'' and datensatz_id = v and aktion = ''geaendert''
                            and vorher->>''antwort'' = ''alt'' and nachher->>''antwort'' = ''neu'')
          then raise exception ''AIMN_VERLAUF_FEHLT''; end if; end $t$', 'ok'),
      ('C22','Admin setzt created_at selbst',                   'authenticated','admin',
       'update public.faq set created_at = now() - interval ''1 year'' where frage like ''AIMN-TEST%''', '42501'),
      ('C23','Admin schreibt direkt in den Verlauf',            'authenticated','admin',
       'insert into public.cms_verlauf (tabelle, datensatz_id, aktion) values (''faq'', 1, ''angelegt'')', '42501'),
      ('C24','Admin löscht Verlauf',                            'authenticated','admin',
       'delete from public.cms_verlauf', '42501'),
      ('C25','Banner mit javascript:-Link',                     'authenticated','admin',
       'insert into public.aktionsbanner (text, link, sichtbar_von, sichtbar_bis) values (''AIMN-TEST x'', ''javascript:alert(1)'', now(), now() + interval ''1 day'')', '23514'),
      ('C26','Banner mit fremder Adresse',                      'authenticated','admin',
       'insert into public.aktionsbanner (text, link, sichtbar_von, sichtbar_bis) values (''AIMN-TEST x'', ''https://fremd.example/x.html'', now(), now() + interval ''1 day'')', '23514'),
      ('C27','Banner mit "../"-Link',                           'authenticated','admin',
       'insert into public.aktionsbanner (text, link, sichtbar_von, sichtbar_bis) values (''AIMN-TEST x'', ''../x.html'', now(), now() + interval ''1 day'')', '23514'),
      ('C28','Banner "bis" vor "von"',                          'authenticated','admin',
       'insert into public.aktionsbanner (text, sichtbar_von, sichtbar_bis) values (''AIMN-TEST x'', now(), now() - interval ''1 day'')', '23514'),
      ('C28b','Bannertext mit HTML-Zeichen < >',                'authenticated','admin',
       'insert into public.aktionsbanner (text, sichtbar_von, sichtbar_bis) values (''AIMN-TEST <b>x</b>'', now(), now() + interval ''1 day'')', '23514'),
      ('C29','Banner mit internem Link',                       'authenticated','admin',
       'insert into public.aktionsbanner (text, link, sichtbar_von, sichtbar_bis) values (''AIMN-TEST x'', ''produkte/review.html#preis'', now(), now() + interval ''1 day'')', 'ok'),
      ('C30','Admin liest Seitentext-Entwurf',                  'authenticated','admin',
       'select * from public.seitentexte where seite = ''aimn-test''', 'rows=1')
    ) as x(nr, test, rolle, wer, sql, erwartet)
  loop
    v_who := case t.wer when 'kunde' then v_kunde when 'admin' then v_admin end;
    if t.wer <> '' and v_who is null then
      insert into aimn_testergebnis_cms values (t.nr, t.test, t.erwartet, 'übersprungen: kein Konto mit Rolle ' || t.wer, 'nein');
      continue;
    end if;
    begin
      -- Testinhalte als postgres anlegen (werden mit zurückgerollt)
      insert into public.faq (frage, antwort, status) values
        ('AIMN-TEST Entwurf', 'alt', 'entwurf'),
        ('AIMN-TEST veröffentlicht', 'alt', 'veroeffentlicht');
      insert into public.aktionsbanner (text, sichtbar_von, sichtbar_bis, status) values
        ('AIMN-TEST Zukunft',        now() + interval '1 day', now() + interval '2 days', 'veroeffentlicht'),
        ('AIMN-TEST jetzt',          now() - interval '1 day', now() + interval '1 day',  'veroeffentlicht'),
        ('AIMN-TEST Banner-Entwurf', now() - interval '1 day', now() + interval '1 day',  'entwurf');
      insert into public.seitentexte (seite, ueberschrift, text, status) values
        ('aimn-test', 'AIMN-TEST', 'AIMN-TEST', 'entwurf');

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
    insert into aimn_testergebnis_cms values (
      t.nr, t.test, t.erwartet, v_got,
      case when (t.erwartet = 'ok' or t.erwartet like 'rows=%') and v_got = t.erwartet then 'ja'
           when t.erwartet <> 'ok' and t.erwartet not like 'rows=%' and v_got like t.erwartet || '%' then 'ja'
           else 'NEIN' end);
  end loop;
end $$;

-- Ergebnis. Danach ist nichts gespeichert (Kontrolle in der letzten Zeile).
select nr, test, erwartet, ergebnis, ok from (
  select *, nullif(regexp_replace(nr, '\D', '', 'g'), '')::int as n from aimn_testergebnis_cms
  union all
  select 'K', 'Kontrolle: Testinhalte oder Verlauf gespeichert?', '0',
         ((select count(*) from public.faq where frage like 'AIMN-TEST%')
          + (select count(*) from public.aktionsbanner where text like 'AIMN-TEST%')
          + (select count(*) from public.seitentexte where seite = 'aimn-test')
          + (select count(*) from public.cms_verlauf
              where nachher->>'frage' like 'AIMN-TEST%' or vorher->>'frage' like 'AIMN-TEST%'
                 or nachher->>'text' like 'AIMN-TEST%' or nachher->>'seite' = 'aimn-test'))::text,
         case when (select count(*) from public.faq where frage like 'AIMN-TEST%') = 0
               and (select count(*) from public.cms_verlauf
                     where nachher->>'frage' like 'AIMN-TEST%' or nachher->>'text' like 'AIMN-TEST%') = 0
              then 'ja' else 'NEIN' end,
         999
) x
order by n;
