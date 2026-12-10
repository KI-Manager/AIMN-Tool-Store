# AIMN Tool Store – Projektregeln

## Projekt
- Moderner, professioneller, benutzerfreundlicher Demo-Shop mit HTML, CSS und JavaScript.
- Struktur: `index.html` (Startseite, nur HTML), `warenkorb.html` (eigenständige Warenkorbseite; nutzt dieselbe Funktion `renderCart()` wie das Warenkorb-Fenster, nie doppelt entwickeln), `konto.html` (Anmelden, Registrieren und Mein Konto mit Supabase Auth; Logik im Abschnitt „Konto“ in `js/app.js`, Menülink „Anmelden“/„Mein Konto“ aus `buildShell`), `admin.html` (Verwaltung nur für die Rolle `admin`: Reiter „Verwaltung“ mit Produkte ein-/ausschalten, Kundenkonten lesen, Bestellstatus ändern, Anfragen aus dem Chat bearbeiten, Reiter „Statistik“ und Reiter „Chatbot“ (Kosten, Tokens, Fehler aus `chat_log`, `chat_kosten()`); nicht im Menü, `noindex`; Prüfung über `is_admin()` in der Datenbank; Logik im Abschnitt „Verwaltung“ in `js/app.js`), `datenschutz.html` (Datenschutzerklärung, Platzhalter; muss zu Banner und Technik passen), `produkte/<id>.html` (eine echte Seite je Produkt), `css/style.css`, `js/app.js`, `js/theme-init.js` (Hell-/Dunkelmodus, läuft vor dem Rendern), `js/supabase-config.js` (Project URL und Publishable Key), `js/vendor/` (supabase-js, feste Version mit Lizenz und Prüfsumme in `js/vendor/README.md`), `supabase/` (SQL: `schema.sql`, `seed.sql`, `bestellung.sql`, `statistik.sql`, `abtest.sql`, `kontoverwaltung.sql`, `chat.sql`, `anfragen.sql`, `chatkosten.sql` und Tests; Reihenfolge steht oben in jeder Datei), `implementierungsplan.md` (Plan für die Statistik: Fragen, Kennzahlen, Messplan, Einwilligung, Tests), `ab-test-konzept.md` (A/B-Test „Lieferhinweis“, Tag 51), `chatbotregeln.md` (Chatbot: Kundenfragen, Systemanweisung, Testfragen, Einrichtung, Tag 53), `supabase/functions/chat/index.ts` (Supabase-Funktion `chat`, wird im Dashboard eingefügt), `fonts/` (lokale Schriften), `img/` (Logo, Favicon, Produktbilder).
- Alle Seiten nutzen dieselben Dateien `css/style.css` und `js/app.js`. Header, Navigation, Footer und Fenster (Warenkorb, Merkliste, Kasse) kommen aus `js/app.js` (Funktion `buildShell`) und sind deshalb auf jeder Seite gleich. Änderungen daran nur dort vornehmen.
- Pfade sind relativ: Seiten in `produkte/` verwenden `../css/…`, `../js/…`, `../img/…`, `../index.html`. Auf jeder Seite steht `data-base` am `<body>` ("" auf der Startseite, "../" in `produkte/`).
- Neue Produkte: Zeile in der Datenbanktabelle `products` (Supabase) **und** Eintrag im Katalog `ALL` in `js/app.js` (Rückfallwerte: Preise, Texte, Filterdaten) **und** eine Seite `produkte/<id>.html` mit denselben Daten im HTML (Felder mit `data-db="…"`) sowie ein Bild `img/produkt-<id>.svg`. Die Daten in Datenbank, Seite und Katalog müssen übereinstimmen. Produkte ohne eigene Seite werden nicht angezeigt.
- Datenbank: Name, Preis, Kurztext und technische Daten kommen aus `products` (nur aktive, Reihenfolge `sort_order`), geladen von `loadCatalog()` in `js/app.js`. Die Werte in `app.js` und im HTML sind nur Rückfall; die Datenbank überschreibt sie. Inaktive Produkte verschwinden aus Katalog und Suche. Antwortet die Datenbank nicht, erscheint ein deutscher Hinweis, „In den Warenkorb“ und die Kasse sind gesperrt.
- Werte aus der Datenbank werden geprüft und nur als Text eingesetzt (`textContent` oder `esc()`), nie als HTML.
- Alle Schaltflächen und Funktionen müssen tatsächlich funktionieren.

## Inhalte und Daten
- Nur fiktive Produkte und Kundendaten, keine echten personenbezogenen Daten.
- Keine erfundenen Kundenbewertungen, Sterne, Bewertungszahlen, Nutzungszahlen oder Rezensionen und keine manipulativen Verkaufsmethoden (z. B. „Bestseller“-Marken, Zeitdruck, Knappheit).
- Jedes Bild braucht einen aussagekräftigen Alternativtext (`alt`); rein dekorative Bilder haben `alt=""`. Produktbilder sind als „Symbolbild, kein Produktfoto“ gekennzeichnet. Das AIMN-Favicon (`img/favicon.png`) wird auf jeder Seite per `<link rel="icon">` eingebunden.
- Bilder (Regeln aus Tag 46, Handout „Bilder auf Websites“):
  - **Herkunft:** Nur eigene Bilder, KI-Bilder oder Fotos von freien Portalen (Pexels, Unsplash, Pixabay) mit Lizenz, die kommerzielle Nutzung erlaubt; keine CC-Lizenz mit NC, keine Bilder von fremden Websites, Google oder Social Media, keine Herstellerbilder ohne Erlaubnis. Im Zweifel nicht nutzen. Keine Lizenzangaben erfinden.
  - **Prüfen:** Fotos ohne erkennbare Personen, Marken, Logos und Kunstwerke bevorzugen. Pexels: keine Empfehlung durch Personen oder Marken andeuten.
  - **Bildliste und Nachweis:** Jedes Bild steht in `img/BILDLISTE.md` (Datei, Seite, Quelle, Urheber, Lizenz, Bedingungen, Änderungen, Alternativtext, Abrufdatum; bei KI-Bildern Anbieter, Tarif, Datum, Bedingungen) und auf der Seite `bildnachweis.html`, verlinkt im Fuß jeder Seite. Neue Bilder zuerst eintragen. Lizenzseite und Bildseite beim Download festhalten.
  - **KI-Bilder:** Immer sichtbar als „KI-generiert“ am Bild kennzeichnen (Karten, Produktseiten) und im Nachweis nennen. Nie eine Ware anders zeigen, als sie ist. Herkunftsdaten nicht absichtlich entfernen.
  - **Technik:** Bilder liegen lokal in `img/`, nie von fremden Servern. Fotos als WebP oder JPEG, Illustrationen und Icons als SVG, höchstens 300 KB, etwa doppelte Anzeigebreite, einheitliches Seitenverhältnis (Produktbilder 8:5). Standortdaten aus eigenen Fotos entfernen. Dateiname kurz, klein, ohne Leerzeichen und Umlaute.
  - **Einbau:** `width` und `height` immer angeben. Nur Bilder unterhalb des ersten sichtbaren Bereichs mit `loading="lazy"`, das große Startseitenbild und das Produktbild oben nicht. Alternativtext nennt, was das Bild zeigt (ohne „Bild von“), Schmuckbilder haben `alt=""`. Die Alternativtexte stehen auf den Produktseiten (`produkte/<id>.html`) und im Datenmodell (`image_alt` in `datenmodell.md`); sie müssen dort und in der Bildliste übereinstimmen.
- Zahlungen werden nur simuliert, es gibt keine echten Zahlungen. Bestellungen (auch als Gast) speichert nur die Datenbank-Funktion `place_order()`: Der Browser schickt Produkt-IDs, Mengen, Gutscheincode, Rechnungsadresse und Zahlungsart, nie Preise, Summen oder Kartendaten. Preise, Rabatt, Summen und MwSt. rechnet die Datenbank.
- Geldbeträge werden immer in ganzen Cent gerechnet (`p.cents`, Rabatt und MwSt. in Cent gerundet) und erst zur Anzeige mit `fmt()` deutsch formatiert (z. B. `1.197,00 €`). Nie mit Euro-Kommazahlen rechnen.
- Warenkorb im LocalStorage (`aimn-cart`): nur Produkt-ID und Menge (1 bis 10), keine personenbezogenen Daten, kein Schreiben beim bloßen Seitenaufruf. Der Eintrag entsteht beim ersten Hinzufügen und wird gelöscht, wenn der Warenkorb leer ist (auch nach der Demo-Bestellung). Kasseneingaben werden nie im Browser gespeichert (nur mit der Bestellung in der Datenbank). Zusätzlich darf `aimn-coupon` den festen Demo-Code `DEMO10` speichern (damit Fenster und Seite synchron sind); der Eintrag wird mit dem leeren Warenkorb gelöscht. `aimn-ab` (A/B-Test-Variante) entsteht nur nach „Annehmen“ und nur während der Testlaufzeit und wird beim Widerruf oder nach Testende gelöscht. Die Anmeldung (Sitzung) speichert supabase-js selbst unter `sb-<projekt>-auth-token`; sie entsteht erst beim Anmelden und wird beim Abmelden gelöscht. Passwörter und Profildaten werden nie zusätzlich im Browser gespeichert.
- Konto: Fehlermeldungen auf Deutsch, erkannt am Fehlercode; beim Anmelden nur allgemein „E-Mail oder Passwort falsch“; beim Registrieren nie verraten, ob eine E-Mail schon ein Konto hat. Nach dem Speichern im Profil prüfen, ob genau eine Zeile geändert wurde.
- Preise transparent zeigen: Einzelpreis je Platz, Menge, Zeilensumme, Gesamtsumme, enthaltene MwSt.; Abo-Preise als „pro Monat“.
- Statusmeldungen (Hinzufügen, Menge, Entfernen, Grenzen, Bestellung) müssen sichtbar sein und per Screenreader angesagt werden (`role="status"` bzw. `announce()`).

## Statistik (Tag 49, Plan in `implementierungsplan.md`)
- Erst fragen, dann zählen: Vor dem „Ja“ im Banner wird nichts gezählt, nichts gesendet und keine Sitzungsnummer gespeichert. „Ablehnen“ und „Statistik erlauben“ stehen gleichwertig auf der ersten Ebene, nichts ist vorausgewählt, kein Schließen-Kreuz. Widerruf über „Datenschutz-Einstellungen“ im Fuß jeder Seite (`data-consent`).
- Nur die sechs Ereignisse aus dem Messplan (`page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `purchase`) über `track()` in `js/app.js`, gezählt erst, wenn die Handlung passiert ist. Neue Ereignisse nur über den Plan, dann `datenmodell.md`, dann SQL und Code.
- In Ereignissen nie Namen, E-Mail, Konto-ID, Eingaben, Suchbegriffe; nur der Seitenpfad ohne `?` und `#`.
- Die Verwaltung zählt nicht mit (Website und Datenbank prüfen das). Speicherdauer 30 Tage. Lesen darf nur der Admin.
- Banner, `datenschutz.html` und Technik müssen dasselbe sagen. Testdaten vor dem Livegang löschen.

## A/B-Test (Tag 51, Konzept in `ab-test-konzept.md`)
- Nur nach „Annehmen“ im Banner und nur in der festen Laufzeit (`AB` in `js/app.js`): Der Browser würfelt einmal 50 zu 50 und merkt die Variante in `aimn-ab`. Ohne Einwilligung, nach Widerruf und nach Testende sehen alle A, und `aimn-ab` wird gelöscht.
- Genau eine Änderung je Test; Variante B zeigt nur wahre Angaben, keine Dringlichkeit, keine Preisänderung.
- Jedes Ereignis bekommt `experiment` und `variant` (Spalten aus `supabase/abtest.sql`, nach `statistik.sql` ausführen). Keine weiteren Daten.
- Hypothese, Hauptkennzahl, Leitplanke, Sitzungszahl und Laufzeit stehen vor dem Start fest und werden während des Tests nicht geändert. Die Verwaltung zeigt die Hauptkennzahl erst nach dem Testende. Testmodus vor dem Start: Produktseite mit `?abtest`, wirkt nur für den angemeldeten Admin (wird nie gezählt).
- Banner, `datenschutz.html` und Technik müssen auch zum Test dasselbe sagen. Ein neuer Test braucht ein neues Konzept, einen neuen Namen in `AB.id` und angepasste Texte.

## Chatbot (Tag 53, Regeln in `chatbotregeln.md`)
- Chatfenster aus `buildShell` (Abschnitt „Chat“ in `js/app.js`), Antworten nur als Text (`textContent`). Vor der ersten Frage sichtbar: KI, keine persönlichen Daten, Speicherdauer 30 Tage. Knopf versteckt, solange das Cookie-Banner offen ist, und in der Verwaltung.
- Der Browser schickt nur Gesprächs-ID und die letzten 10 Nachrichten an die Funktion `chat`; nichts wird im Browser gespeichert, keine Statistik-Ereignisse.
- Die Funktion `chat` (Supabase) hält den Schlüssel als Secret `ANTHROPIC_API_KEY`, nimmt nur Anfragen von den Adressen in `ALLOWED_ORIGINS` an, höchstens 500 Zeichen je Frage, Modell `claude-haiku-5-5`, kurze Antworten ohne Markdown. Produkte und Bundle-Inhalte liest sie aus `products` und `bundle_items` mit dem **Publishable Key** (Rechte wie ein Besucher: nur aktive Produkte, nur öffentliche Spalten); den Secret Key (`service_role`) nutzt sie nur für `chat_log`. In der Systemanweisung stehen keine festen Produkte oder Preise; die übrigen Regeln stehen in der Funktion und müssen mit `chatbotregeln.md` übereinstimmen.
- E-Mail und Telefon werden ersetzt, bevor etwas an Anthropic geht oder in `chat_log` landet (`supabase/chat.sql`, Fragen und Antworten nur im Dashboard lesbar, 30 Tage).
- `ALLOWED_ORIGINS` enthält im Live-Stand nur `https://ki-manager.github.io`. Zum lokalen Testen darf `http://localhost:8765` vorübergehend auf `develop` dazu; vor dem Merge nach `main` wieder entfernen (Deploy updates nicht vergessen).
- Kontaktformular (V1.2, `chatbotregeln.md` Abschnitt 5): Der Bot antwortet in der festen Struktur `{ antwort, aktion }`; `aktion` nur aus der festen Liste (`keine`, `kontaktformular`), geprüft im Schema, in der Funktion (`ACTIONS`) und im Browser (`CHAT_ACTIONS`). Formular nur bei `kontaktformular`: Name, E-Mail, Anliegen, Häkchen „Datenschutzhinweise gelesen“ mit Link auf `datenschutz.html#anfrage`, keine weiteren Pflichtfelder. Es geht mit `typ: "anfrage"` an die Funktion `chat` und nur in die Tabelle `anfragen` (`supabase/anfragen.sql`, nach `chat.sql`), **nie an Anthropic**, nichts im Browser. Lesen, Status ändern und löschen nur Admins (RLS mit `is_admin()`, Verwaltung „Anfragen aus dem Chat“). Erledigte Anfragen werden 90 Tage nach Erledigung gelöscht.
- Chatbot-Kosten (V1.3, `chatbotregeln.md` Abschnitt 6): Reiter „Chatbot“ in `admin.html` zeigt Kosten (US-Dollar), Kosten je Gespräch, Tokens und Fehler für heute und den laufenden Monat (deutsche Zeit), fertig gerechnet von `chat_kosten()` (`supabase/chatkosten.sql`, nach `anfragen.sql`). Angemeldete haben nur ein Spaltenrecht ohne `question` und `answer`, Zeilen sieht per RLS nur `is_admin()`. Gesprächsinhalte nie in der Verwaltung zeigen.
- Chat, `datenschutz.html` (Abschnitt 8, auch „Kontaktanfrage aus dem Chat“) und Technik müssen dasselbe sagen.

## Technik
- Datenschutz, Sicherheit und responsive Darstellung (Computer, Tablet, Smartphone) beachten.
- Keine externen Server oder CDNs. Schriften liegen lokal in `fonts/`. Einzige Ausnahme ist die eigene Supabase-Datenbank (nur Datenabruf; ihre Adresse steht in der Content-Security-Policy jeder Seite unter `connect-src`). Bibliotheken wie supabase-js liegen lokal in `js/vendor/`, mit fester Version, Lizenzdatei und geprüfter Prüfsumme; vor jedem Download aus dem Internet nachfragen.
- Jede Seite hat dieselbe Content-Security-Policy im `<head>` (Skripte nur aus eigenen Dateien). Ändert sich die Supabase-Adresse, sie auf allen Seiten und in `js/supabase-config.js` anpassen.
- Schlüssel: Project URL und **Publishable Key** (`sb_publishable_…`) dürfen in die Website (`js/supabase-config.js`); sie sind öffentlich, die Rechte regeln Grants und Row Level Security. **Secret Key und Datenbank-Passwort nie**: nicht in die Website, nicht in eine `.env`, nicht ins Repository, nicht in den Chat. (GitHub Pages hat keinen Server, der eine `.env` lesen könnte.)

## Qualität
- Code systematisch auf Fehler prüfen und Funktionen testen.
- Getestete und ungeprüfte Funktionen klar unterscheiden.
- Erkannte Fehler vor der Fertigstellung beheben.

## Zusammenarbeit
- Technische Entscheidungen auf Deutsch und verständlich erklären; der Auftraggeber ist kein Programmierer.
- Nichts veröffentlichen ohne ausdrückliche Freigabe.
- Git: keine Commits und keine Änderungen an Git ohne Freigabe (nur lesende Befehle wie `git status`, `git diff`).

## Kontoverwaltung (V3.9)
- Der Admin sieht Anmelde-E-Mails, schickt Passwort-Links und löscht Kundenkonten nur über die Funktionen in `supabase/kontoverwaltung.sql`.
- Passwörter werden nie gelesen oder angezeigt (nur Hashwert). Admin-Konten und das eigene Konto sind geschützt.
- Beim Löschen bleiben Bestellungen als Beleg erhalten (Aufbewahrungspflicht), ohne Verbindung zum Konto.
