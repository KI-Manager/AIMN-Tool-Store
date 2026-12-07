# A/B-Test-Konzept: Hinweis „Digitale Lieferung“ beim Preis

Stand: 07.12.2026 · Version 1.2 (umgesetzt; **Start 14.12.2026**, nach den Prüfungen P1 und P2) · Grundlage: Kurs Tag 51 „A/B-Testing im Shop“, Folien 8 bis 18
**Alle Daten sind erfunden** (Demo-Shop, keine echten Personen, keine echten Zahlungen). Keine Rechtsberatung.

> **Regel:** Dieses Konzept wird **vor dem Start** festgelegt und während des Tests nicht mehr geändert (Folie 18, Schritt 1 und 6).
> Umsetzung erst nach Freigabe, in der Reihenfolge aus `CLAUDE.md`: Plan → `datenmodell.md` → SQL → Code.

---

## 1. Hypothese (Folie 8)

**Ausgangslage im Shop:** Auf jeder Produktseite steht unter dem Preis heute nur die Preisart
(z. B. „einmalig pro Platz, inkl. 19 % MwSt.“ oder „pro Platz und Monat, monatlich kündbar“).
Dass alle Werkzeuge **digital und ohne Versandkosten** geliefert werden, erfährt der Besucher erst im Warenkorb
(Zeile „Lieferung: digital, kostenlos“). Wer bei Online-Käufen mit Versandkosten rechnet, zögert vielleicht schon vor „In den Warenkorb“.

**Hypothese nach dem Muster:**

> Wenn wir auf den Produktseiten direkt unter dem Preis den Hinweis **„Digitale Lieferung, keine Versandkosten“** einblenden,
> für **alle Besucher, die im Cookie-Banner „Annehmen“ klicken und eine Produktseite öffnen**,
> steigt die **Warenkorb-Quote der Produktseiten-Sitzungen** von **24 %** auf **mindestens 28 %**,
> weil **unerwartete Zusatzkosten (z. B. Versand) einer der häufigsten Gründe für Kaufabbrüche sind** (Baymard Institute, laut Folie 8 rund 40 % der Abbrecher) und unser Shop diese Sorge mit einer wahren Angabe sofort ausräumen kann.

| Teil | Inhalt |
|---|---|
| Änderung | genau eine: Hinweiszeile unter dem Preis auf `produkte/<id>.html` |
| Zielgruppe | Besucher mit Einwilligung, die mindestens eine Produktseite sehen |
| Kennzahl | Warenkorb-Quote der Produktseiten-Sitzungen (Definition in Abschnitt 3) |
| Heute → Ziel | 24 % → mindestens 28 % (+4 Prozentpunkte) |
| Grund | Unsicherheit über Zusatzkosten; der Hinweis ist im Shop wahr (siehe Warenkorb) |
| Kann scheitern? | Ja: Bleibt B unter 28 % oder ist der Unterschied Zufall, wird B nicht übernommen. |

> **Wichtig zum Ausgangswert:** Die 24 % sind ein **Planungswert aus der Folie**, kein Messwert unseres Shops.
> Vor dem Start ersetzen wir ihn durch den echten Wert aus dem Reiter „Statistik“ (letzte 30 Tage) und rechnen Abschnitt 5 neu.

**Warum diese Idee und nicht andere?** (geprüft und verworfen)
- Preise ändern: ausgeschlossen (Folie 9: „Keine Preisänderungen“).
- „Bestseller“-Marke oder „Nur noch heute“: verboten (`CLAUDE.md`: keine manipulativen Verkaufsmethoden).
- Bundle-Ersparnis in Euro zeigen: gute Idee, betrifft aber nur 2 von 24 Produkten, also viel zu wenig Sitzungen. Kandidat für später.

## 2. Zielgruppe (Folie 10)

| Frage | Festlegung |
|---|---|
| Wer nimmt teil? | Alle Besucher, die im Banner **„Annehmen“** klicken, auf allen Geräten (Computer, Tablet, Smartphone). |
| Wer nicht? | Wer ablehnt oder noch nicht entschieden hat (sieht immer A, wird nicht gezählt). Angemeldete Admins (werden schon heute nicht gezählt). |
| Wer zählt für die Auswertung? | Nur Sitzungen mit mindestens einem `view_item`, denn nur dort ist der Hinweis zu sehen. Sitzungen, die nur die Startseite sehen, würden den Unterschied verwässern. |
| Welche Seiten? | Alle 24 Produktseiten `produkte/*.html`. Startseite, Warenkorb, Kasse bleiben unverändert. |

## 3. Varianten, Hauptkennzahl und Leitplanke (Folie 10)

**Varianten** (sonst ist alles gleich: Preis, Bild, Texte, Knöpfe, Reihenfolge)

| | Unter dem Preis auf der Produktseite |
|---|---|
| **A** (Kontrolle, wie bisher) | „einmalig pro Platz, inkl. 19 % MwSt.“ (bzw. Abo- oder Gratis-Text wie heute) |
| **B** (neu) | wie A, **plus** eine zweite Zeile: „Digitale Lieferung, keine Versandkosten“ |

Der Text in B ist **wahr**: Der Warenkorb zeigt schon heute „Lieferung: digital, kostenlos“. Kein Versprechen über Lieferzeit, keine Dringlichkeit.
Bei kostenlosen Produkten erscheint die Zeile ebenfalls, damit sich A und B auf allen Produktseiten gleich unterscheiden.

**Hauptkennzahl** (genau eine, vor dem Start festgelegt)

> **Warenkorb-Quote der Produktseiten-Sitzungen**
> = Sitzungen mit `view_item` **und** `add_to_cart` ÷ alle Sitzungen mit `view_item` — **getrennt nach Variante A und B**

Beispiel: 240 von 1.000 Produktseiten-Sitzungen legen etwas in den Warenkorb → 24 %.

**Leitplanke** (darf nicht leiden)

> **Bestellquote** = Sitzungen mit `purchase` ÷ alle Sitzungen mit `view_item`, je Variante.
> Regel: Liegt die Bestellquote von B **am Ende** deutlich unter A (mehr als 1 Prozentpunkt niedriger), wird B **nicht** übernommen, auch wenn die Warenkorb-Quote steigt.
> Grund: Mehr Warenkörbe nützen nichts, wenn weniger bestellt wird (z. B. weil Besucher mit falschen Erwartungen in den Warenkorb gehen).

**Weitere Leitplanken (technisch, für den Abbruch während des Tests):** Fehler in der Browser-Konsole, Seite lädt sichtbar langsamer, „In den Warenkorb“ funktioniert nicht.

**Nur beobachten, nicht entscheiden:** Abbruch im Warenkorb, `begin_checkout`, Bestellwert. (Folie 19, Punkt 6: Wer viele Kennzahlen prüft, findet zufällig einen „Gewinner“.)

## 4. Messplan (Tag 49, erweitert für den Test)

Wir zählen **dieselben Ereignisse wie heute**; neu ist nur, dass jedes Ereignis die Variante mitbekommt.

| Ereignis | Auslöser (erst wenn es passiert ist) | Rolle im Test |
|---|---|---|
| `page_view` | Seite fertig geladen | Aufteilung A/B prüfen |
| `view_item` | Produktseite aufgerufen | **Grundgesamtheit** (Nenner) |
| `add_to_cart` | Artikel liegt wirklich im Warenkorb | **Hauptkennzahl** (Zähler) |
| `remove_from_cart` | Artikel entfernt | Beobachtung |
| `view_cart` | Warenkorb geöffnet | Beobachtung |
| `begin_checkout` | Kasse geöffnet (Bonus Tag 49) | Beobachtung |
| `purchase` | Demo-Bestellung abgeschlossen | **Leitplanke** |

**Neu für den Test** (erst in `datenmodell.md`, dann in SQL und Code, siehe `CLAUDE.md`):

| Was | Wo | Regel |
|---|---|---|
| Spalte `variant` | Tabelle `events` | `text`, nur `'A'` oder `'B'` (Prüfregel), sonst leer; keine weiteren Angaben |
| Spalte `experiment` | Tabelle `events` | `text`, fester Name `lieferhinweis-1`, damit spätere Tests getrennt bleiben |
| Gemerkte Variante | `localStorage` `aimn-ab` = `{"exp":"lieferhinweis-1","v":"A"\|"B"}` | **erst nach „Annehmen“** angelegt, beim Widerruf gelöscht; keine Kennung, keine Personendaten |

**Weiterhin nie gesendet:** Namen, E-Mail, Konto-ID, Eingaben, Suchbegriffe, IP-Adresse.

## 5. Stichprobe und Laufzeit (Folien 13 und 16)

**Rechnung** (Signifikanzniveau 5 %, Teststärke 80 %, zweiseitig; Werte aus Folie 16, Evan Miller Sample Size Calculator):

| | Wert |
|---|---|
| Heute (A) | 24 % |
| Erwartet (B) | 28 % |
| Unterschied | +4 Prozentpunkte |
| **Sitzungen je Variante** | **1.818** (Produktseiten-Sitzungen mit Einwilligung) |
| **Sitzungen gesamt** | **3.636** |

**Laufzeit:** Sitzungen gesamt ÷ Produktseiten-Sitzungen pro Tag, **aufgerundet auf volle Wochen** (Montag kauft anders als Sonntagabend).

| Produktseiten-Sitzungen mit Einwilligung pro Tag | Rechnung | **Laufzeit** |
|---|---|---|
| 300 (Annahme wie Folie 16) | 3.636 ÷ 300 = 12,1 Tage | **2 Wochen** |
| 100 | 36,4 Tage | **6 Wochen** |
| 10 (realistisch im Kurs-Shop) | 364 Tage | **52 Wochen** → nicht sinnvoll |

**Festlegung:** Start Montag, **14.12.2026**, Ende Sonntag, **27.12.2026** (14 Tage, bei 300 Sitzungen/Tag). Hinweis: Die zweite Woche fällt auf Weihnachten; im Testbericht als Grenze nennen (beide Varianten sind gleich betroffen, aber das Kaufverhalten ist untypisch). Mindestens 1 Woche, auch wenn die Sitzungen früher erreicht sind.
Ist nach dem Messen der echten Besucherzahl klar, dass die Laufzeit über 8 Wochen liegt, wird der Test **nicht gestartet**; stattdessen 5 Besucher beim Bedienen beobachten (Folie 6).

**Achtung Speicherdauer:** Ereignisse werden nach **30 Tagen** gelöscht. Die Auswertung muss also **spätestens am Tag nach dem Testende** erfolgen
(Daten vorher als CSV aus Supabase sichern, nur Admin). Bei Laufzeiten über 4 Wochen müsste die Speicherdauer vorher geändert werden, inklusive Banner und `datenschutz.html`.

**Zuteilung (Folie 13 bis 15):**
1. Erst nach „Annehmen“ wird zugeteilt.
2. Der Browser würfelt einmal: 50 % A, 50 % B (`crypto.getRandomValues`), nicht nach Gerät oder Uhrzeit.
3. Die Variante wird in `aimn-ab` gemerkt: Wer wiederkommt, sieht dieselbe.
4. Jedes Ereignis bekommt `variant` und `experiment`.
5. Ohne Entscheidung, nach „Ablehnen“ oder nach Widerruf: immer A, nichts gespeichert, nichts gezählt. Beim Widerruf wird `aimn-ab` gelöscht und der Hinweis sofort wieder auf A gestellt.

**Grenze des Designs:** Die Hauptkennzahl zählt Sitzungen, die Variante hängt aber am Browser. Ein Besucher mit mehreren Sitzungen zählt mehrfach, immer in derselben Variante. Das ist für diesen Test vertretbar und wird im Testbericht als Grenze genannt.

## 6. Prüfungen während des Tests (Folie 18)

| Nr. | Wann | Prüfung | Erwartet | Wenn nicht |
|---|---|---|---|---|
| P1 | **Vor dem Start** | Dieses Konzept unverändert speichern (Commit), Testdaten in `events` löschen | Hypothese, Kennzahlen, Sitzungen und Laufzeit stehen fest | nicht starten |
| P2 | Vor dem Start | Testbrowser: Banner offen → A, Ablehnen → A und kein `aimn-ab`, Annehmen → A oder B, Widerruf → A und `aimn-ab` gelöscht (Testmodus: als Admin angemeldet `produkte/inbox.html?abtest` öffnen; Link in der Verwaltung) | alle vier Fälle wie Folie 15 | Fehler beheben, erneut prüfen |
| P3 | **Erster Tag** | Beide Varianten selbst ansehen (Computer und 320 px Smartphone); in `events` kommen Zeilen mit `variant` A und B an | Hinweis nur in B, sonst alles gleich | Test stoppen, Fehler beheben, neu starten (Daten verwerfen) |
| P4 | **Täglich** | **Aufteilung:** Sitzungen je Variante ungefähr 50 zu 50? Bei 3.636 Sitzungen sollte A etwa zwischen **1.741 und 1.895** liegen (1.818 ± 2,58 × √(3.636 × 0,25), entspricht einem Chi-Quadrat-Test mit Grenze 1 %) | innerhalb des Bereichs | „Ungleiche Aufteilung“ (Folie 19): Fehler suchen, Ergebnis nicht verwenden |
| P5 | Täglich | **Vollständigkeit:** kein Ereignis ohne `variant`, keine doppelten Ereignisse, keine Admin-Zugriffe, keine eigenen Testklicks (eigene Tests nur vor dem Start) | 0 Zeilen ohne Variante | Ursache finden; betroffene Zeilen im Bericht nennen |
| P6 | Täglich | **Leitplanken:** Bestellquote, Konsole ohne Fehler, Ladezeit wie vorher, Bestellung funktioniert | kein Einbruch | **Test sofort stoppen**, alle sehen wieder A |
| P7 | Die ganzen 14 Tage | **Nicht eingreifen:** A und B nicht ändern, keine anderen Shop-Änderungen, nicht nach Zwischenständen entscheiden | — | Wer früh stoppt, „findet“ oft einen Zufallsgewinner (Folie 19) |
| P8 | **Ende (Tag 15)** | Daten sichern, erst jetzt auswerten, alles im Testbericht notieren (Folie 22), danach Testdaten gemäß 30 Tagen löschen | Bericht mit Entscheidung | — |

> **Merksatz (Folie 18):** Täglich nach Fehlern schauen: ja. Täglich den Gewinner küren: nein.

## 7. Datenschutz und Regeln im Shop

- Die gemerkte Variante ist **Speichern auf dem Gerät** und braucht wie das Tracking die Einwilligung (§ 25 Abs. 1 TDDDG). Deshalb nur nach „Annehmen“.
- **Banner und `datenschutz.html` ergänzen:** „Zur Verbesserung des Shops sehen manche Besucher eine leicht andere Fassung einer Seite; welche, wird im Browser gemerkt und beim Widerruf gelöscht.“ Banner, Datenschutzseite und Technik müssen dasselbe sagen.
- Keine neuen Server, keine fremden Testwerkzeuge: alles im eigenen `js/app.js` und in der eigenen Supabase-Datenbank.
- `CLAUDE.md` ergänzen: Regeln für A/B-Tests (nur nach Einwilligung, nur eine Änderung, Variante B nur wahre Angaben, Laufzeit vorher fest).

## 8. Was danach kommt (Ausblick, nicht Teil dieses Auftrags)

Auswertung und Testbericht nach Folie 21 und 22: Quoten je Variante, Unterschied in Prozentpunkten, Zufall oder echt, Leitplanke, Entscheidung (übernehmen, verwerfen oder weiter testen) und Maßnahmen.

## 9. Änderungsprotokoll

| Datum | Änderung |
|---|---|
| 07.12.2026 | Version 1.0: Konzept erstellt (Hypothese, Zielgruppe, Varianten, Kennzahlen, Messplan, Stichprobe, Laufzeit, Prüfungen) |
| 07.12.2026 | Version 1.1: umgesetzt in `supabase/abtest.sql` (Spalten `experiment`, `variant`, Auswertung `ab_test_summary()`), `js/app.js` (Abschnitt „A/B-Test“, Laufzeit in `AB`), `admin.html` (Karte „A/B-Test“ im Reiter „Statistik“: Aufteilung, Datenqualität und Leitplanke täglich, Hauptkennzahl und Ergebnis erst nach Testende), Banner, `datenschutz.html`, `datenmodell.md` (V3.10), `CLAUDE.md` |
| 07.12.2026 | Version 1.2: Testmodus für P2: Produktseite mit `?abtest` zeigt dem angemeldeten Admin den Test schon vor dem Start (Admin wird nie gezählt, nichts zusätzlich gespeichert) |
