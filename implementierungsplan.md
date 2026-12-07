# Implementierungsplan: Statistik im AIMN Tool Store

Stand: 04.12.2026 · Version 1.2 (umgesetzt, mit Bonus) · Grundlage: Kurs Tag 49 „Webanalyse im Shop“
**Alle Daten sind erfunden** (Demo-Shop, keine echten Personen, keine echten Zahlungen). Keine Rechtsberatung.

> **Regel:** Jede Änderung an Shop oder Messung wird zuerst hier eingetragen, dann umgesetzt und getestet (siehe `CLAUDE.md`).

---

## 1. Ziele und Fragen

**Ziel:** Verstehen, wie Besucher den Shop nutzen, um Katalog und Kasse zu verbessern.

| Nr. | Frage | Warum sie zählt |
|---|---|---|
| F1 | Welche Werkzeuge und Werkzeugtypen (Agent, Flow, Prompt, Kit, Bundle) werden am häufigsten angesehen? | Sortierung und Startseite gezielt gestalten |
| F2 | Wie viele Besuche legen etwas in den Warenkorb? | Wirkt der Katalog überzeugend? |
| F3 | Wo steigen Besucher aus: vor oder nach dem Warenkorb? | Hindernisse in Warenkorb oder Kasse finden |
| F4 | Welche Werkzeuge werden angesehen, aber selten in den Warenkorb gelegt? | Texte, Preise oder Bilder überarbeiten |
| F5 | Werden Bundles gekauft? Wie oft wird der Gutschein `DEMO10` genutzt? | Lohnen sich Bundles und Rabatte? |

**Bewusst nicht gefragt:** Herkunft (Suchmaschine, Werbung), Gerät, Standort, einzelne Personen. Dafür bräuchte es mehr Daten, als für diese Fragen nötig sind (Datenminimierung, Art. 5 Abs. 1 lit. c DSGVO).

## 2. Kennzahlen

Alle Quoten **je Sitzung** und immer mit Grundlage („Anteil wovon?“). Zeitraum: die letzten 30 Tage.

| Kennzahl | Formel | Beantwortet |
|---|---|---|
| Sitzungen | Anzahl verschiedener Sitzungsnummern | Grundlage für alle Quoten |
| Warenkorb-Quote | Sitzungen mit `add_to_cart` ÷ alle Sitzungen | F2 |
| Bestellquote | Sitzungen mit `purchase` ÷ alle Sitzungen | F3 |
| Abbruch im Warenkorb | Sitzungen mit `add_to_cart`, aber ohne `purchase` ÷ Sitzungen mit `add_to_cart` | F3 |
| Ansicht → Warenkorb je Produkt | `add_to_cart` ÷ `view_item` je Werkzeug | F1, F4 |
| Top 5 angesehen / in den Warenkorb | Anzahl je Werkzeug | F1 |
| Bestellwert gesamt und Ø | Summe bzw. Mittel aus `value_cents` bei `purchase` | F5 |

**Trichter:** Seite geladen → Produkt angesehen → In den Warenkorb → Warenkorb angesehen → Bestellung.
**Vergleichswert:** Laut Baymard Institute werden im Schnitt rund 70 % der Warenkörbe nicht bestellt.

## 3. Messplan

Ereignisnamen wie bei den empfohlenen Ereignissen von Google Analytics, damit ein Wechsel des Werkzeugs möglich bleibt.
Jedes Ereignis bekommt automatisch: Zeitpunkt (Server), Sitzungsnummer, Pfad der Seite.

| Ereignis | Auslöser (erst wenn die Handlung passiert ist) | Details | Frage |
|---|---|---|---|
| `page_view` | Seite fertig geladen | nur Pfad, z. B. `/produkte/inbox.html` (ohne `?` und `#`) | Grundlage |
| `view_item` | Produktseite (`produkte/*.html`) aufgerufen | `item_id`, `value_cents` (Preis pro Platz) | F1, F4 |
| `add_to_cart` | Artikel liegt **wirklich** im Warenkorb | `item_id`, `quantity` (Plätze 1–10), `value_cents` | F2, F4 |
| `remove_from_cart` | Artikel aus dem Warenkorb entfernt | `item_id`, `quantity` | F3 |
| `view_cart` | Warenkorb-Fenster oder `warenkorb.html` geöffnet | `quantity` (Anzahl Positionen), `value_cents` (Summe) | F3 |
| `begin_checkout` (**Bonus**) | „Zur Kasse“ geklickt, Kasse geöffnet | `quantity` (Positionen), `value_cents` (Summe) | F3: Wo genau brechen Käufer ab, im Warenkorb oder erst in der Kasse? |
| `purchase` | Demo-Bestellung erfolgreich abgeschlossen | `transaction_id` (Bestellnummer), `value_cents` (Gesamt), `quantity` (Positionen), `coupon_used` (ja/nein) | F3, F5 |

**Nie gesendet:** Namen, E-Mail, Adresse, Konto-ID, Eingaben aus Formularen, Suchbegriffe, IP-Adresse (wird nicht gespeichert), Gerätemerkmale.

**Sitzung:** zufällige Nummer (UUID), erst **nach dem Ja** im `sessionStorage` (`aimn-sid`). Nach 30 Minuten ohne Aktivität beginnt eine neue Sitzung. Es gibt **keine** dauerhafte Besucherkennung: Wiederkehrende Besucher werden bewusst nicht erkannt.

## 4. Einwilligung

Rechtsgrundlage: § 25 Abs. 1 TDDDG (Speichern auf dem Gerät nur mit Einwilligung), Art. 6 Abs. 1 lit. a DSGVO.

**Banner beim ersten Besuch**
- Zwei **gleichwertige** Schaltflächen auf der ersten Ebene: „Ablehnen“ und „Annehmen“, gleich groß, gleich gestaltet.
- Nichts vorausgewählt, kein „Schließen“-Kreuz, das als Zustimmung zählt.
- Text nennt: Zweck (anonyme Nutzungsstatistik des Shops), was gespeichert wird (Sitzungsnummer bis zum Schließen des Tabs, Ereignisse 30 Tage), wer Zugriff hat (nur der Shop-Admin; Supabase in Frankfurt als Auftragsverarbeiter), Link zur Datenschutzseite.
- **Bis zur Entscheidung wird nichts gezählt** und keine Sitzungsnummer angelegt.
- Ohne JavaScript oder ohne Datenbank: kein Banner nötig, es wird ohnehin nichts gezählt.

**Gespeicherte Entscheidung (ohne Einwilligung erlaubt, § 25 Abs. 2 Nr. 2 TDDDG)**
`localStorage` `aimn-consent` = `{"stats": true|false, "date": "2026-12-04", "v": 1}`, **ohne Kennung**. Neue Banner-Version **oder älter als 12 Monate** → erneut fragen.

**Widerruf**
„Datenschutz-Einstellungen“ im Fuß **jeder** Seite öffnet den Banner wieder. Nach „Ablehnen“: Sitzungsnummer wird gelöscht, ab sofort wird nichts mehr gesendet.

**Datenschutzseite** (Abschnitt „Statistik“, Art. 13 DSGVO): Verantwortlicher (Platzhalter), Zweck und Rechtsgrundlage, welche Daten, Speicherort Supabase Frankfurt, Speicherdauer 30 Tage, Empfänger (Supabase als Auftragsverarbeiter, kein Drittland), Rechte inklusive Widerruf und Beschwerde bei der Aufsichtsbehörde. Banner, Datenschutzseite und Technik müssen dasselbe sagen.

## 5. Werkzeug und Datenfluss

**Entscheidung: Eigenbau** mit der vorhandenen Supabase-Datenbank (Bewertungsmatrix, Abschnitt 9).

```
Besucher sagt JA   → Browser → Supabase, Tabelle events (Frankfurt) → Tab „Statistik“ nur für den Admin
Besucher sagt NEIN → Browser → nichts wird gesendet → nichts im Dashboard
```

| Pfeil | Wer bekommt was | Wo | Wie lange | Grundlage |
|---|---|---|---|---|
| Browser → Supabase | Ereignis, Sitzungsnummer, Pfad, Produkt, Menge, Wert | Supabase, Region Frankfurt (EU) | 30 Tage | Einwilligung; Supabase verarbeitet im Auftrag (Art. 28 DSGVO, DPA für echten Shop abschließen) |
| Supabase → Dashboard | aggregierte Kennzahlen | Browser des Admins | nur zur Anzeige | berechtigtes Interesse an Auswertung der eigenen erteilten Einwilligung |
| Browser (lokal) | Entscheidung zur Einwilligung | `localStorage` | bis Widerruf | § 25 Abs. 2 Nr. 2 TDDDG |

**Konfiguration**

| Stellschraube | Einstellung |
|---|---|
| Ereignisse | die sechs aus dem Messplan, nur diese Namen erlaubt (Prüfregel in der Datenbank) |
| Speicherdauer | 30 Tage; danach automatisch löschen (Supabase-Erweiterung `pg_cron`, täglicher Auftrag). Falls nicht verfügbar: Löschfunktion, die der Admin im Dashboard auslöst; Dashboard zeigt ohnehin nur 30 Tage |
| Sitzung | endet nach 30 Minuten ohne Aktivität |
| Zeit und Währung | `timestamptz` (Server-Zeit), Euro in Cent, Anzeige deutsch |
| Eigene Zugriffe | angemeldeter Admin wird nicht gezählt; Dashboard zählt sich nicht selbst; Testdaten vor dem Start löschen |
| Personendaten | nur Pfad, keine Eingaben, keine Konto-ID |

## 6. Rollen und Rechte

Prinzip: so wenig Zugriff wie nötig (Art. 25 Abs. 2 DSGVO).

| Rolle | Tabelle `events` | Tab „Statistik“ |
|---|---|---|
| Besucher (`anon`) | nur **eintragen**, nur erlaubte Spalten, nicht lesen | nicht sichtbar |
| Kunde (`authenticated`) | nur **eintragen**, nicht lesen | nicht sichtbar, auch nicht über die Adresse |
| Admin (`role = admin`) | lesen, Testdaten löschen; wird selbst nicht gezählt | sichtbar |

Umsetzung mit beiden Schlössern: `grant insert (…)` für `anon` und `authenticated`, `grant select, delete` nur über Policy mit `is_admin()`; Row Level Security an.

**Tabelle `events`** (Ergänzung in `datenmodell.md`)

| Spalte | Datentyp | Regel |
|---|---|---|
| id | bigint | Primärschlüssel, fortlaufend |
| created_at | timestamptz | Standard jetzt, vom Server, nicht vom Browser setzbar |
| session_id | uuid | Pflicht |
| event_name | text | Pflicht; nur die sechs Namen aus dem Messplan |
| page_path | text | Pflicht; beginnt mit `/`, höchstens 200 Zeichen, ohne `?` und `#` |
| item_id | text | optional; höchstens 40 Zeichen (kein Fremdschlüssel, damit Löschungen von Produkten die Statistik nicht stören) |
| quantity | integer | optional; 0 bis 100 |
| value_cents | integer | optional; 0 bis 10.000.000 |
| transaction_id | text | optional; höchstens 40 Zeichen |
| coupon_used | boolean | optional |

Kein Bezug zu `profiles`, keine Konto-ID: Statistik bleibt von Konten getrennt.

**Schutz vor Missbrauch:** Der Schlüssel im Browser ist öffentlich, also kann jeder Ereignisse eintragen. Gegenmaßnahmen: nur erlaubte Spalten und Werte (Prüfregeln), feste Längen, Server-Zeit, Supabase-Ratenbegrenzung. Restrisiko: Jemand kann gefälschte Ereignisse senden und Zahlen verfälschen. Für einen Demo-Shop akzeptiert, im Dashboard als Hinweis vermerkt.

## 7. Umsetzung (Reihenfolge, nach jedem Schritt testen)

1. Stand sichern (Commit).
2. `datenmodell.md`: Tabelle `events`, Rechte, Speicherdauer. Danach `supabase/analytics.sql` (Tabelle, Rechte, RLS, Löschauftrag), mehrfach ausführbar, **letzter Check wie ein Angreifer**, Ausführung im SQL Editor, Tests als `anon`.
3. Banner, gespeicherte Entscheidung, „Datenschutz-Einstellungen“ im Fuß aller Seiten.
4. Messcode in `js/app.js`: die sechs Ereignisse, nur nach Ja, nicht für den Admin, Fehler beim Senden still ignorieren (Shop funktioniert weiter).
5. Datenschutzseite: Abschnitt „Statistik“.
6. Tab „Statistik“ auf der Admin-Seite: Kennzahlen, Trichter, Top-Produkte, Zeitraum 30 Tage, Knopf „Testdaten löschen“.
7. CSP prüfen: Verbindungen weiterhin nur zur eigenen Supabase-Adresse.
8. `CLAUDE.md` um die Regeln ergänzen: erst fragen, dann zählen; keine Personendaten in Ereignissen; neue Ereignisse nur über diesen Plan.
9. Tests (Abschnitt 8), Testdaten löschen, Commit, Push, Online-Test.

## 8. Tests vor dem Livegang

| Nr. | Test | Erwartet | Ergebnis |
|---|---|---|---|
| T1 | Erster Besuch | Banner da; im Table Editor kein neues Ereignis; kein `aimn-sid` | ✓ Testbrowser |
| T2 | Ablehnen | Shop funktioniert voll; keine Anfrage an `events` (Netzwerk F12) | ✓ Testbrowser |
| T3 | Annehmen, jedes Ereignis einmal auslösen | jedes steht genau einmal in `events`, mit richtigen Details | ✓ Testbrowser, offen: echte DB |
| T4 | Widerruf über „Datenschutz-Einstellungen“ | danach nichts mehr gezählt, `aimn-sid` gelöscht | ✓ Testbrowser |
| T5 | Nachzählen | Kennzahlen im Dashboard von Hand nachgerechnet | ✓ Testdatenbank (2 Sitzungen, 1 Bestellung, 1 Abbruch), offen: echte DB |
| T6 | Rechte | ohne Login und als Kunde: kein Tab, keine Daten, auch nicht über die Adresse; SQL Editor als `anon`: `select` auf `events` → Fehler 42501, `insert` erlaubt | ✓ Testdatenbank (S1–S9), offen: echte DB |
| T7 | Admin zählt nicht | als Admin klicken: keine neuen Ereignisse | ✓ Testbrowser und Testdatenbank |
| T8 | Keine Personendaten | in `events` keine Namen, E-Mails, Konto-IDs, Suchbegriffe | ✓ Testbrowser |
| T9 | Online | alles noch einmal auf GitHub Pages, auch bei 320 px; Webbkoll: Anfragen nur an die eigene Seite und Supabase | bestanden 04.12.2026: Gastbestellung AIMN-1009, Ereignisse mit Pfad /AIMN-Tool-Store/, 320 px ohne Querscrollen, Webbkoll: HTTPS, CSP gut, 0 Cookies, Anfragen nur an Supabase; Referrer-Policy ergänzt |

## 9. Bewertungsmatrix (Werkzeugwahl)

**K.-o.-Kriterien:** kostenlos und ohne eigenen Server (GitHub Pages). Matomo On-Premise braucht einen Server, Matomo Cloud und Plausible kosten nach der Testphase. Es bleiben Google Analytics 4 und ein Eigenbau.

| Kriterium | Gewicht | GA4 Punkte | GA4 gewichtet | Eigenbau Punkte | Eigenbau gewichtet | Begründung |
|---|---|---|---|---|---|---|
| Datenschutz und Datenfluss | 30 % | 2 | 0,60 | 5 | 1,50 | GA4: Verarbeitung bei Google, Drittland USA; Eigenbau: nur Supabase Frankfurt |
| Datenhoheit und Zugriff | 20 % | 3 | 0,60 | 5 | 1,00 | Eigenbau: Daten in eigener Datenbank, Zugriff per eigener Regel |
| Funktionen und Berichte | 20 % | 5 | 1,00 | 2 | 0,40 | GA4 hat Herkunft, Geräte, fertige Berichte |
| Aufwand für Einbau und Pflege | 15 % | 3 | 0,45 | 3 | 0,45 | GA4: Konto, Konfiguration; Eigenbau: Code und Tests selbst |
| Nachvollziehbarkeit | 15 % | 2 | 0,30 | 5 | 0,75 | Eigenbau: jedes Ereignis einzeln prüfbar |
| **Summe** | **100 %** | | **2,95** | | **4,10** | |

**Entscheidung:** Eigenbau. Für einen Shop mit großem Marketingbudget könnte dieselbe Matrix anders ausgehen (höheres Gewicht für Funktionen und Herkunft).

## 10. Änderungsprotokoll

| Datum | Änderung |
|---|---|
| 04.12.2026 | Version 1.0 erstellt |
| 04.12.2026 | Version 1.1: umgesetzt in `supabase/statistik.sql`, `js/app.js`, `admin.html` (Reiter „Statistik“), `datenschutz.html`; Ergebnisse der Tests eingetragen („Testbrowser“ = Website mit simulierter Datenbank, „Testdatenbank“ = PostgreSQL 16 mit nachgebautem Supabase-Login) |
| 04.12.2026 | Version 1.2: **Bonus** `begin_checkout` (Kasse begonnen) als zusätzlicher Trichterschritt, erst im Plan, dann in `statistik.sql` (Prüfregel, Auswertung `sessions_checkout`) und `js/app.js`; Test S10. Banner-Knopf heißt „Annehmen“ wie in der Aufgabe; Einwilligung gilt 12 Monate, danach fragt der Banner neu. |
| 07.12.2026 | Version 1.3: A/B-Test „Lieferhinweis“ (Tag 51, `ab-test-konzept.md`): keine neuen Ereignisse; jedes Ereignis bekommt während des Tests `experiment` und `variant` (`supabase/abtest.sql`), Variante im Browser unter `aimn-ab` nur nach Einwilligung; Banner und `datenschutz.html` ergänzt. |
