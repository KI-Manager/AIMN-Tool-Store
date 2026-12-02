-- =====================================================================
-- AIMN Tool Store - Startdaten (Seed) für Supabase
-- Grundlage: datenmodell.md V3.2; Werte aus js/app.js und produkte/<id>.html
--
-- WAS DIESE DATEI TUT
--   Legt die Katalogdaten an: 9 Anbieter, 4 Umgebungen, 24 Produkte
--   (mit details, image_path, image_alt, sort_order), 72 Merkmale,
--   32 Umgebungs-Zuordnungen, 6 Bundle-Zeilen und den Gutschein DEMO10.
--   KEINE Personen, KEINE Profile, KEINE Bestellungen.
--
-- MEHRFACH AUSFÜHRBAR
--   Jede Zeile wird mit "on conflict do nothing" eingefügt: Es entstehen
--   nur fehlende Zeilen, vorhandene Zeilen werden nicht überschrieben
--   und nichts wird gelöscht. Geänderte Preise oder Texte werden darum
--   NICHT übernommen, wenn das Produkt schon existiert.
--
-- WANN AUSFÜHREN
--   Nur zum ERSTBEFÜLLEN einer leeren Datenbank (und zur Probe ein
--   zweites Mal direkt danach). Nicht mehr, nachdem der Admin den Katalog
--   gepflegt hat:
--   - Merkmale, Umgebungs-Zuordnungen oder Bundle-Inhalte, die der Admin
--     bewusst gelöscht hat, gelten als "fehlend" und würden WIEDER
--     angelegt.
--   - Hat der Admin eine sort_order oder einen Anbieternamen vergeben, den
--     eine noch fehlende Seed-Zeile braucht, bricht der Seed mit einem
--     Fehler ab ("duplicate key"). Dann wird nichts geändert, weil die
--     Datei in einer Transaktion läuft (begin ... commit).
--
-- REIHENFOLGE IM SUPABASE SQL EDITOR
--   1. supabase/schema.sql
--   2. supabase/seed.sql    (diese Datei, erst nach schema.sql)
--   3. supabase/tests.sql   (optional)
--
-- Geld in ganzen Cent (6,00 EUR = 600). Alle Daten sind erfunden.
-- =====================================================================

begin;

-- Anbieter
insert into public.vendors (id, name) values
  ('nordlicht-labs', 'Nordlicht Labs'),
  ('klarwerk', 'Klarwerk'),
  ('bitwerft', 'Bitwerft'),
  ('servio', 'Servio'),
  ('rankwerk', 'Rankwerk'),
  ('pipeline-studio', 'Pipeline Studio'),
  ('lumen-research', 'Lumen Research'),
  ('zahlwerk', 'Zahlwerk'),
  ('aimn-redaktion', 'AIMN Redaktion')
on conflict (id) do nothing;

-- Umgebungen ("Läuft mit")
insert into public.environments (id, name) values
  ('no-code', 'No-Code'),
  ('browser', 'Browser'),
  ('python', 'Python'),
  ('docker', 'Docker')
on conflict (id) do nothing;

-- Produkte (sort_order = Reihenfolge in app.js, Preis = Euro x 100)
insert into public.products
  (id, name, type, area, vendor_id, price_cents, price_model, access_level,
   description, details, image_path, image_alt, sort_order, active)
values
  ('meeting', 'Meeting-Protokoll-Agent', 'agent', 'Büro & Produktivität', 'nordlicht-labs', 0, 'frei', 'mittel',
   'Macht aus einem Besprechungstranskript strukturierte Notizen, Entscheidungen und Aufgaben mit Verantwortlichen.',
   '{"sample_output": ["Transkript Jour fixe, 42 Min.", "Entscheidung: Pilot startet am 3. Februar", "Aufgabe: Datenschutz-Check, J. Weber, bis 20.01.", "Offen: Budget für Schulungen klären"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-meeting.svg', 'Symbolbild: KI-Agent „Meeting-Protokoll-Agent“ (Illustration, kein Produktfoto)', 0, true),
  ('inbox', 'Postfach-Sortier-Agent', 'agent', 'Büro & Produktivität', 'klarwerk', 600, 'abo', 'mittel',
   'Sortiert eingehende Mails in Antworten, Ablegen und Delegieren und schreibt Antwortentwürfe.',
   '{"sample_output": ["38 neue E-Mails seit gestern", "Antworten (7): Entwürfe liegen bereit", "Delegieren (4): an Vertrieb und Buchhaltung", "Ablegen (27): Newsletter, Benachrichtigungen"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-inbox.svg', 'Symbolbild: KI-Agent „Postfach-Sortier-Agent“ (Illustration, kein Produktfoto)', 1, true),
  ('review', 'Code-Review-Agent', 'agent', 'Entwicklung', 'bitwerft', 1900, 'einmal', 'niedrig',
   'Prüft Code-Änderungen auf Fehler und riskante Stellen und schreibt konkrete Review-Kommentare.',
   '{"sample_output": ["Änderung #218, 14 Dateien", "Hoch: Datenbankabfrage ohne Parameter in orders.py, Zeile 88", "Mittel: Leere Liste wird nicht abgefangen", "Hinweis: Funktion doppelt in utils.py"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-review.svg', 'Symbolbild: KI-Agent „Code-Review-Agent“ (Illustration, kein Produktfoto)', 2, true),
  ('ci', 'CI-Fehler-Detektiv', 'agent', 'Entwicklung', 'bitwerft', 0, 'frei', 'niedrig',
   'Liest ein fehlgeschlagenes Build-Protokoll und benennt die wahrscheinliche Ursache mit Lösungsvorschlag.',
   '{"sample_output": ["Build #1043 fehlgeschlagen", "Ursache: Paketversion von date-utils nicht festgelegt", "Betroffen: 3 von 212 Tests", "Vorschlag: Version 2.4.1 festschreiben"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-ci.svg', 'Symbolbild: KI-Agent „CI-Fehler-Detektiv“ (Illustration, kein Produktfoto)', 3, true),
  ('support', 'Kundenservice-Agent', 'agent', 'Kundenservice', 'servio', 2900, 'abo', 'mittel',
   'Beantwortet Kundenfragen aus deiner Wissensdatenbank und übergibt unklare Fälle an Menschen.',
   '{"sample_output": ["Frage: Wie ändere ich meine Rechnungsadresse?", "Antwort aus Hilfeartikel »Konto und Rechnung«", "Quelle verlinkt, Ton freundlich", "Sicherheit hoch, keine Übergabe nötig"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-support.svg', 'Symbolbild: KI-Agent „Kundenservice-Agent“ (Illustration, kein Produktfoto)', 4, true),
  ('refund', 'Erstattungs-Prüfer', 'agent', 'Kundenservice', 'servio', 4900, 'einmal', 'niedrig',
   'Prüft Erstattungsanfragen gegen deine Richtlinie und bereitet Entscheidungen zur Freigabe vor.',
   '{"sample_output": ["Anfrage #5531 über 89,00 €", "Richtlinie »30 Tage« erfüllt", "Empfehlung: erstatten, Freigabe durch Teamleitung", "Begründung im Prüfprotokoll gespeichert"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-refund.svg', 'Symbolbild: KI-Agent „Erstattungs-Prüfer“ (Illustration, kein Produktfoto)', 5, true),
  ('seo', 'Technischer SEO-Audit-Agent', 'agent', 'Marketing', 'rankwerk', 3500, 'einmal', 'hoch',
   'Durchsucht eine Website und erstellt einen priorisierten Bericht mit Belegen für jeden Befund.',
   '{"sample_output": ["Prüfung von 312 Seiten", "Hoch: 41 Seiten ohne Meta-Beschreibung", "Mittel: 12 Weiterleitungsketten", "Niedrig: 6 Bilder ohne Alternativtext"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "ganze Websites oder Datenquellen", "writes": "Berichte und Listen", "sends": "Anfragen an öffentliche Quellen", "stores": "Ergebnisse bis zur Löschung"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-seo.svg', 'Symbolbild: KI-Agent „Technischer SEO-Audit-Agent“ (Illustration, kein Produktfoto)', 6, true),
  ('ads', 'Kampagnen-Analyst', 'agent', 'Marketing', 'rankwerk', 1500, 'abo', 'niedrig',
   'Wertet Kampagnenzahlen aus und schlägt Änderungen an Budget und Geboten vor.',
   '{"sample_output": ["6 Kampagnen, Kalenderwoche 47", "Budget von »Messe« zu »Webinar« verschieben", "Gebot für »KI Schulung« senken", "Anzeige B pausieren, Klickrate 0,4 %"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-ads.svg', 'Symbolbild: KI-Agent „Kampagnen-Analyst“ (Illustration, kein Produktfoto)', 7, true),
  ('leads', 'Lead-Recherche-Agent', 'agent', 'Vertrieb', 'pipeline-studio', 2400, 'abo', 'hoch',
   'Baut aus öffentlichen Quellen eine Liste passender Unternehmen nach deinen Zielkunden-Kriterien.',
   '{"sample_output": ["Zielkunden: Maschinenbau, 50 bis 250 Beschäftigte", "128 Unternehmen gefunden", "Je Eintrag Branche, Größe und Quelle", "Keine Daten zu Privatpersonen"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "ganze Websites oder Datenquellen", "writes": "Berichte und Listen", "sends": "Anfragen an öffentliche Quellen", "stores": "Ergebnisse bis zur Löschung"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-leads.svg', 'Symbolbild: KI-Agent „Lead-Recherche-Agent“ (Illustration, kein Produktfoto)', 8, true),
  ('coldmail', 'Erstkontakt-Mail-Assistent', 'agent', 'Vertrieb', 'pipeline-studio', 900, 'abo', 'mittel',
   'Entwirft persönliche Erstkontakt-Mails aus einer Liste, die du bereitstellst, und plant Nachfassmails.',
   '{"sample_output": ["Liste mit 40 Kontakten (selbst bereitgestellt)", "40 Entwürfe mit je 90 bis 120 Wörtern", "Nachfassmail nach 5 Werktagen geplant", "Versand wartet auf deine Freigabe"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-coldmail.svg', 'Symbolbild: KI-Agent „Erstkontakt-Mail-Assistent“ (Illustration, kein Produktfoto)', 9, true),
  ('markt', 'Marktbeobachtungs-Agent', 'agent', 'Recherche', 'lumen-research', 0, 'frei', 'mittel',
   'Beobachtet Nachrichtenquellen zu deinen Stichwörtern und fasst Relevantes regelmäßig zusammen.',
   '{"sample_output": ["Stichwörter: KI-Verordnung, Agenten", "9 relevante Meldungen diese Woche", "Top-Thema: neue Leitlinien zur KI-Verordnung", "Zusammenfassung mit allen Quellen"], "setup_minutes": 15, "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-markt.svg', 'Symbolbild: KI-Agent „Marktbeobachtungs-Agent“ (Illustration, kein Produktfoto)', 10, true),
  ('onboard', 'Onboarding-Workflow HR', 'flow', 'Büro & Produktivität', 'klarwerk', 2900, 'einmal', 'mittel',
   'Automatisiert Checklisten, Zugänge und Begrüßungsmails für neue Mitarbeitende.',
   '{"sample_output": ["Neue Person im HR-System", "Checkliste mit 12 Schritten anlegen", "Zugänge bei der IT beantragen", "Begrüßungsmail am ersten Tag"], "setup_minutes": 20, "setup_steps": ["Vorlage importieren", "Schritte anpassen", "Aktivieren"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-onboard.svg', 'Symbolbild: Workflow „Onboarding-Workflow HR“ (Illustration, kein Produktfoto)', 11, true),
  ('content', 'Content-Pipeline Social Media', 'flow', 'Marketing', 'rankwerk', 3900, 'einmal', 'niedrig',
   'Vom Blogartikel zu fünf Social-Media-Beiträgen mit Freigabeschritt vor der Veröffentlichung.',
   '{"sample_output": ["Blogartikel veröffentlicht", "Fünf Beiträge je Kanal entwerfen", "Freigabe durch das Team", "In den Redaktionskalender eintragen"], "setup_minutes": 20, "setup_steps": ["Vorlage importieren", "Schritte anpassen", "Aktivieren"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-content.svg', 'Symbolbild: Workflow „Content-Pipeline Social Media“ (Illustration, kein Produktfoto)', 12, true),
  ('rechnung', 'Rechnungseingang-Workflow', 'flow', 'Büro & Produktivität', 'zahlwerk', 1200, 'abo', 'mittel',
   'Liest Rechnungen aus dem Postfach, prüft Pflichtangaben und legt sie zur Freigabe ab.',
   '{"sample_output": ["Rechnung kommt im Postfach an", "Pflichtangaben prüfen", "Nach Lieferant ablegen", "Zur Freigabe vorlegen"], "setup_minutes": 20, "setup_steps": ["Vorlage importieren", "Schritte anpassen", "Aktivieren"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-rechnung.svg', 'Symbolbild: Workflow „Rechnungseingang-Workflow“ (Illustration, kein Produktfoto)', 13, true),
  ('crm', 'CRM-Pflege-Workflow', 'flow', 'Vertrieb', 'pipeline-studio', 1900, 'abo', 'mittel',
   'Hält Kontaktdaten aktuell, findet Dubletten und erinnert an überfällige Nachfassaktionen.',
   '{"sample_output": ["Jeden Morgen um 7 Uhr", "Dubletten suchen", "Daten abgleichen", "Vertrieb an Nachfassaktion erinnern"], "setup_minutes": 20, "setup_steps": ["Vorlage importieren", "Schritte anpassen", "Aktivieren"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-crm.svg', 'Symbolbild: Workflow „CRM-Pflege-Workflow“ (Illustration, kein Produktfoto)', 14, true),
  ('ticket', 'Ticket-Triage-Workflow', 'flow', 'Kundenservice', 'servio', 0, 'frei', 'niedrig',
   'Ordnet Support-Tickets nach Thema und Dringlichkeit und leitet sie ans richtige Team.',
   '{"sample_output": ["Neues Ticket geht ein", "Thema erkennen", "Dringlichkeit festlegen", "An das passende Team leiten"], "setup_minutes": 20, "setup_steps": ["Vorlage importieren", "Schritte anpassen", "Aktivieren"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-ticket.svg', 'Symbolbild: Workflow „Ticket-Triage-Workflow“ (Illustration, kein Produktfoto)', 15, true),
  ('pmanager', 'Prompt-Paket KI-Manager', 'prompt', 'Governance', 'aimn-redaktion', 1400, 'einmal', 'niedrig',
   '120 erprobte Prompts für Use-Case-Bewertung, Risikoanalyse, Schulungsplanung und Stakeholder-Kommunikation.',
   '{"sample_output": ["Bewerte den folgenden KI-Anwendungsfall nach Nutzen, Risiko und Datenlage. Gib je Kriterium eine Note von 1 bis 5 und begründe sie in einem Satz: ", "{Anwendungsfall}"], "setup_minutes": 2, "setup_steps": ["Paket öffnen", "Platzhalter füllen", "Ergebnis prüfen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch", "Englisch"]}'::jsonb,
   'img/produkt-pmanager.svg', 'Symbolbild: Prompt-Paket „Prompt-Paket KI-Manager“ (Illustration, kein Produktfoto)', 16, true),
  ('pmarketing', 'Prompt-Paket Marketing', 'prompt', 'Marketing', 'rankwerk', 900, 'einmal', 'niedrig',
   'Prompts für Zielgruppen, Kampagnenideen, Texte und Auswertungen mit Platzhaltern zum Ausfüllen.',
   '{"sample_output": ["Beschreibe die Zielgruppe für ", "{Produkt}", " in drei Personas mit je einem Problem, einem Ziel und einem Satz, der sie anspricht."], "setup_minutes": 2, "setup_steps": ["Paket öffnen", "Platzhalter füllen", "Ergebnis prüfen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-pmarketing.svg', 'Symbolbild: Prompt-Paket „Prompt-Paket Marketing“ (Illustration, kein Produktfoto)', 17, true),
  ('pdev', 'Prompt-Paket Entwicklung', 'prompt', 'Entwicklung', 'bitwerft', 0, 'frei', 'niedrig',
   'Prompts für Code-Erklärungen, Tests, Fehlersuche und Dokumentation.',
   '{"sample_output": ["Erkläre diesen Code für Menschen ohne Programmierkenntnisse in höchstens fünf Sätzen und nenne eine mögliche Fehlerquelle: ", "{Code}"], "setup_minutes": 2, "setup_steps": ["Paket öffnen", "Platzhalter füllen", "Ergebnis prüfen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-pdev.svg', 'Symbolbild: Prompt-Paket „Prompt-Paket Entwicklung“ (Illustration, kein Produktfoto)', 18, true),
  ('policy', 'KI-Richtlinie Vorlage', 'kit', 'Governance', 'aimn-redaktion', 5900, 'einmal', 'niedrig',
   'Anpassbare Vorlage für eine unternehmensweite KI-Nutzungsrichtlinie mit Erläuterungen je Abschnitt.',
   '{"sample_output": ["1. Geltungsbereich", "2. Erlaubte und verbotene Nutzung", "3. Umgang mit personenbezogenen Daten", "4. Freigabe neuer Werkzeuge"], "setup_minutes": 30, "setup_steps": ["Vorlage herunterladen", "Anpassen", "Abstimmen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-policy.svg', 'Symbolbild: Vorlage „KI-Richtlinie Vorlage“ (Illustration, kein Produktfoto)', 19, true),
  ('risk', 'Risiko-Register für KI-Projekte', 'kit', 'Governance', 'lumen-research', 4500, 'einmal', 'niedrig',
   'Tabellenvorlage zur Bewertung von KI-Anwendungsfällen nach Risiko, Nutzen und Datenlage.',
   '{"sample_output": ["Chatbot im Kundenservice", "Risiko 3 von 5", "Nutzen 4 von 5", "Ampel: gelb"], "setup_minutes": 30, "setup_steps": ["Vorlage herunterladen", "Anpassen", "Abstimmen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-risk.svg', 'Symbolbild: Vorlage „Risiko-Register für KI-Projekte“ (Illustration, kein Produktfoto)', 20, true),
  ('roi', 'ROI-Rechner KI-Einführung', 'kit', 'Recherche', 'zahlwerk', 0, 'frei', 'niedrig',
   'Rechenvorlage für Zeitersparnis, Kosten und Amortisation eines KI-Projekts.',
   '{"sample_output": ["Zeitersparnis pro Woche", "6 Stunden", "Kosten pro Jahr", "2.400 €", "Amortisation", "5 Monate"], "setup_minutes": 30, "setup_steps": ["Vorlage herunterladen", "Anpassen", "Abstimmen"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-roi.svg', 'Symbolbild: Vorlage „ROI-Rechner KI-Einführung“ (Illustration, kein Produktfoto)', 21, true),
  ('starter', 'Bundle: KI-Manager Starter', 'bundle', 'Governance', 'aimn-redaktion', 9900, 'einmal', 'niedrig',
   'KI-Richtlinie, Risiko-Register und Prompt-Paket KI-Manager zusammen zum Vorteilspreis.',
   '{"setup_minutes": 45, "setup_steps": ["Alles freischalten", "Einführungsplan öffnen", "Schrittweise starten"], "permissions": {"reads": "nur Daten, die du übergibst", "writes": "nur in eigene Ausgabedateien", "sends": "nie", "stores": "nichts nach Abschluss"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-starter.svg', 'Symbolbild: Bundle „Bundle: KI-Manager Starter“ (Illustration, kein Produktfoto)', 22, true),
  ('office', 'Bundle: Büro-Automatisierung', 'bundle', 'Büro & Produktivität', 'klarwerk', 3400, 'abo', 'mittel',
   'Postfach-Agent, Rechnungseingang und Onboarding-Workflow in einem Monatspaket.',
   '{"setup_minutes": 45, "setup_steps": ["Alles freischalten", "Einführungsplan öffnen", "Schrittweise starten"], "permissions": {"reads": "Postfach, Dokumente oder Tickets nach Freigabe", "writes": "Entwürfe, keine endgültigen Aktionen", "sends": "nur nach deiner Bestätigung", "stores": "Verlauf 30 Tage"}, "languages": ["Deutsch"]}'::jsonb,
   'img/produkt-office.svg', 'Symbolbild: Bundle „Bundle: Büro-Automatisierung“ (Illustration, kein Produktfoto)', 23, true)
on conflict (id) do nothing;

-- Merkmale (je Produkt 3, Reihenfolge wie in app.js)
insert into public.product_features (product_id, position, feature) values
  ('meeting', 1, 'Erkennt Entscheidungen und offene Punkte'),
  ('meeting', 2, 'Aufgaben mit Fälligkeit und Person'),
  ('meeting', 3, 'Export als Markdown und Tabelle'),
  ('inbox', 1, 'Regeln in Alltagssprache'),
  ('inbox', 2, 'Entwürfe statt automatischer Versand'),
  ('inbox', 3, 'Tageszusammenfassung'),
  ('review', 1, 'Liest nur, schreibt nie in das Repository'),
  ('review', 2, 'Kommentare mit Begründung'),
  ('review', 3, 'Eigene Prüfregeln möglich'),
  ('ci', 1, 'Unterstützt gängige Build-Protokolle'),
  ('ci', 2, 'Ursache in einem Satz'),
  ('ci', 3, 'Vorschlag als Patch-Entwurf'),
  ('support', 1, 'Antwortet nur aus freigegebenen Quellen'),
  ('support', 2, 'Übergabe mit Zusammenfassung'),
  ('support', 3, 'Wochenbericht zu offenen Themen'),
  ('refund', 1, 'Keine Auszahlung ohne Freigabe'),
  ('refund', 2, 'Begründung je Fall'),
  ('refund', 3, 'Prüfprotokoll für die Revision'),
  ('seo', 1, 'Priorisiert nach Aufwand und Wirkung'),
  ('seo', 2, 'Belege mit Fundstelle'),
  ('seo', 3, 'Bericht als PDF-Vorlage'),
  ('ads', 1, 'Nur Lesezugriff auf Berichte'),
  ('ads', 2, 'Vorschläge mit erwarteter Wirkung'),
  ('ads', 3, 'Wöchentlicher Überblick'),
  ('leads', 1, 'Nur Firmendaten, keine Privatpersonen'),
  ('leads', 2, 'Quellenangabe je Eintrag'),
  ('leads', 3, 'Export als CSV'),
  ('coldmail', 1, 'Versand nur nach Freigabe'),
  ('coldmail', 2, 'Ton anpassbar'),
  ('coldmail', 3, 'Abmelde-Hinweis automatisch'),
  ('markt', 1, 'Stichwortlisten je Thema'),
  ('markt', 2, 'Zusammenfassung mit Quellen'),
  ('markt', 3, 'Tägliche oder wöchentliche Mail'),
  ('onboard', 1, 'Fertige Checkliste in 12 Schritten'),
  ('onboard', 2, 'Erinnerungen an Verantwortliche'),
  ('onboard', 3, 'Anpassbar ohne Programmierung'),
  ('content', 1, 'Freigabe durch Menschen eingebaut'),
  ('content', 2, 'Redaktionskalender als Tabelle'),
  ('content', 3, 'Varianten je Kanal'),
  ('rechnung', 1, 'Pflichtangaben-Prüfung'),
  ('rechnung', 2, 'Ablage nach Lieferant'),
  ('rechnung', 3, 'Nur Demo-Daten im Lieferumfang'),
  ('crm', 1, 'Dubletten-Vorschläge'),
  ('crm', 2, 'Erinnerungen per Mail'),
  ('crm', 3, 'Änderungsprotokoll'),
  ('ticket', 1, 'Kategorien frei definierbar'),
  ('ticket', 2, 'Dringlichkeit in drei Stufen'),
  ('ticket', 3, 'Kein Zugriff auf Kundendaten nötig'),
  ('pmanager', 1, '120 Prompts in 8 Kapiteln'),
  ('pmanager', 2, 'Mit Beispielausgaben'),
  ('pmanager', 3, 'Deutsch und Englisch'),
  ('pmarketing', 1, '80 Prompts'),
  ('pmarketing', 2, 'Tonalitäts-Bausteine'),
  ('pmarketing', 3, 'Prüfliste gegen Übertreibungen'),
  ('pdev', 1, '60 Prompts'),
  ('pdev', 2, 'Für Einsteiger erklärt'),
  ('pdev', 3, 'Mit Gegenprüf-Prompts'),
  ('policy', 1, 'Vorlage mit 14 Abschnitten'),
  ('policy', 2, 'Erläuterungen für die Abstimmung'),
  ('policy', 3, 'Checkliste zur Einführung'),
  ('risk', 1, 'Bewertungsmatrix'),
  ('risk', 2, 'Beispiele für 10 Anwendungsfälle'),
  ('risk', 3, 'Ampel-Übersicht für die Leitung'),
  ('roi', 1, 'Szenarien vorsichtig, mittel, optimistisch'),
  ('roi', 2, 'Annahmen sichtbar'),
  ('roi', 3, 'Grafik für Präsentationen'),
  ('starter', 1, 'Enthält 3 Produkte'),
  ('starter', 2, 'Sparen gegenüber Einzelkauf'),
  ('starter', 3, 'Einführungsfahrplan für 90 Tage'),
  ('office', 1, 'Enthält 3 Produkte'),
  ('office', 2, 'Gemeinsame Einrichtungshilfe'),
  ('office', 3, 'Monatlich kündbar (Demo)')
on conflict (product_id, position) do nothing;

-- Zuordnung Produkte <-> Umgebungen
insert into public.product_environments (product_id, environment_id) values
  ('meeting', 'browser'),
  ('meeting', 'python'),
  ('inbox', 'browser'),
  ('review', 'docker'),
  ('review', 'python'),
  ('ci', 'docker'),
  ('support', 'no-code'),
  ('support', 'docker'),
  ('refund', 'python'),
  ('seo', 'docker'),
  ('ads', 'browser'),
  ('ads', 'python'),
  ('leads', 'python'),
  ('leads', 'docker'),
  ('coldmail', 'no-code'),
  ('markt', 'browser'),
  ('onboard', 'no-code'),
  ('content', 'no-code'),
  ('rechnung', 'no-code'),
  ('rechnung', 'python'),
  ('crm', 'no-code'),
  ('ticket', 'no-code'),
  ('pmanager', 'browser'),
  ('pmarketing', 'browser'),
  ('pdev', 'browser'),
  ('policy', 'browser'),
  ('risk', 'browser'),
  ('roi', 'browser'),
  ('starter', 'browser'),
  ('starter', 'no-code'),
  ('office', 'no-code'),
  ('office', 'browser')
on conflict (product_id, environment_id) do nothing;

-- Bundle-Inhalte (aus app.js: starter und office)
insert into public.bundle_items (bundle_id, product_id) values
  ('starter', 'policy'),
  ('starter', 'risk'),
  ('starter', 'pmanager'),
  ('office', 'inbox'),
  ('office', 'rechnung'),
  ('office', 'onboard')
on conflict (bundle_id, product_id) do nothing;

-- Gutschein (fester Demo-Code, 10 Prozent)
insert into public.coupons (code, percent_off, active) values
  ('DEMO10', 10, true)
on conflict (code) do nothing;

commit;

-- Kontrolle nach dem Lauf (erwartet: 9, 4, 24, 72, 32, 6, 1):
-- select (select count(*) from public.vendors)              as anbieter,
--        (select count(*) from public.environments)         as umgebungen,
--        (select count(*) from public.products)             as produkte,
--        (select count(*) from public.product_features)     as merkmale,
--        (select count(*) from public.product_environments) as zuordnungen,
--        (select count(*) from public.bundle_items)         as bundle_zeilen,
--        (select count(*) from public.coupons)              as gutscheine;
