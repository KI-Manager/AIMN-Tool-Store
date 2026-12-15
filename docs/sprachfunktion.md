# Sprachfunktion für den Chat – Plan (Tag 57)

Stand: 15.12.2026 · Branch `develop` · Entscheidung E1: **Variante B** (Sprachpaket nur nach Hinweis und Klick laden). Gebaut am 15.12.2026 (V1.6, `?v=1.12`). Auf echtem Gerät getestet am 15.12.2026 in Microsoft Edge 159 (Ergebnisse in Abschnitt 10); Screenreader und Netzwerk-Mitschnitt noch offen.

## 1. Ziel in einem Satz

Kundinnen und Kunden können ihre Frage einsprechen. Der erkannte Text erscheint im Eingabefeld des Chats, sie prüfen ihn und schicken ihn wie eine getippte Frage ab. Ab dort läuft alles wie bisher über die Funktion `chat`.

## 2. Bedingungen (vom Auftraggeber festgelegt)

| Bedingung | Wie der Plan sie erfüllt |
|---|---|
| Kostenlos | Spracherkennung des Browsers, keine Gebühren, kein Vertrag |
| Kein neuer Dienst | Keine neue Adresse, keine neue Bibliothek, keine Änderung an Supabase oder an der Funktion `chat` |
| Kein Schlüssel | Die Web Speech API braucht keinen Schlüssel |
| Nur Erkennung auf dem Gerät | `recognition.processLocally = true`; ohne diese Möglichkeit kein Mikrofon-Knopf |
| Kein Audio gespeichert oder gesendet | Die Website bekommt nie Ton, nur den fertigen Text vom Browser. Nichts davon geht an Supabase oder Claude, bevor die Person auf „Senden“ klickt, und dann nur der Text |
| 500 Zeichen gelten auch gesprochen | Text wird beim Einsetzen auf `CHAT_MAX` begrenzt, Aufnahme stoppt bei der Grenze (Abschnitt 5) |

## 3. Technik: Web Speech API mit `processLocally`

Die Web Speech API (`SpeechRecognition`) ist in Chrome eingebaut. Normalerweise schickt der Browser dabei **den Ton an Server seines Herstellers** zur Erkennung (Chrome an Google, Edge an Microsoft). Genau das wollen wir nicht. Seit Chrome 139 gibt es deshalb die Erkennung auf dem Gerät:

- `SpeechRecognition.available({ langs: ["de-DE"], processLocally: true })` prüft, ob Deutsch auf diesem Gerät erkannt werden kann. Antworten: `"available"` (bereit), `"downloadable"` (möglich, Sprachpaket fehlt noch), `"downloading"` (wird gerade geladen), `"unavailable"` (geht nicht).
- `SpeechRecognition.install({ langs: ["de-DE"], processLocally: true })` lässt den Browser das Sprachpaket laden (siehe Entscheidung E1).
- `recognition.processLocally = true` vor `start()` sorgt dafür, dass der Browser nur auf dem Gerät erkennt. Geht das nicht, bricht er mit einem Fehler ab, statt heimlich auf den Server auszuweichen.

Die Funktion ist laut MDN noch **experimentell**. Das heißt: Nur dort anbieten, wo sie sicher funktioniert, sonst unsichtbar lassen.

### Wann wird der Mikrofon-Knopf angezeigt?

Nur wenn **alle** Punkte zutreffen (geprüft beim Öffnen des Chats, nicht beim Seitenaufruf):

1. `window.SpeechRecognition` oder `window.webkitSpeechRecognition` existiert,
2. die Funktion `available` existiert (ältere Chrome-Versionen und Safari haben sie nicht, dort würde der Ton an einen Server gehen),
3. `processLocally` gibt es als Eigenschaft,
4. `available(...)` antwortet `"available"`, `"downloadable"` oder `"downloading"` (Variante B, siehe E1); bei `"unavailable"` kein Knopf,
5. der Chat ist offen und die Seite ist keine Verwaltungsseite (der Chat ist dort ohnehin aus).

Sonst bleibt der Knopf `hidden`. Es gibt **keinen** Hinweis „Dein Browser kann das nicht“; der Chat funktioniert wie bisher mit Tippen.

Erwartung: Chrome am Computer ab Version 139 ja; Chrome auf Android und Brave unsicher; Safari und Firefox nein (Knopf unsichtbar). **Microsoft Edge 159 unter Windows: funktioniert, auch offline** (getestet am 15.12.2026, Abschnitt 10).

### Was die Content-Security-Policy dazu sagt

Keine Änderung nötig. Die Website lädt nichts und schickt nichts für die Spracherkennung; `connect-src` bleibt wie es ist. Die Frage zum Mikrofon stellt der Browser selbst. Ein `Permissions-Policy`-Header lässt sich auf GitHub Pages nicht setzen und wird auch nicht gebraucht (Standard: eigene Seite darf fragen).

## 4. Ablauf für die Kundin / den Kunden

1. Chat öffnen. Neben „Senden“ erscheint ein Mikrofon-Knopf („Frage einsprechen“), falls der Browser es kann.
2. Klick auf den Knopf. **Fehlt das Sprachpaket noch** (`"downloadable"`), erscheint zuerst ein Hinweis im Chat (Abschnitt 6, „Sprachpaket“) mit den Knöpfen „Sprachpaket laden“ und „Abbrechen“. Erst nach Klick auf „Sprachpaket laden“ ruft die Seite `SpeechRecognition.install(...)` auf; der Browser lädt das Paket von seinem Hersteller. Während des Ladens: „Sprachpaket wird geladen …“. Danach startet die Aufnahme nicht von selbst; die Person klickt erneut auf das Mikrofon. „Abbrechen“ lädt nichts, Tippen geht weiter.
3. Beim ersten Start fragt der **Browser** nach dem Mikrofon. Lehnt die Person ab, kommt eine deutsche Meldung, und Tippen geht weiter.
4. Während der Aufnahme: Knopf zeigt „Aufnahme beenden“ (`aria-pressed="true"`), sichtbarer roter Punkt, Ansage per `announce()` „Aufnahme läuft. Sprich jetzt deine Frage.“
5. Der erkannte Text erscheint im Eingabefeld (Zwischenergebnisse dürfen mitlaufen). Zeichenzähler läuft mit.
6. Aufnahme endet bei einer Sprechpause, beim zweiten Klick, mit Escape, beim Schließen des Chats, beim Wechsel des Tabs oder an der 500-Zeichen-Grenze.
7. **Nichts wird automatisch abgeschickt.** Die Person liest den Text, korrigiert ihn bei Bedarf und klickt „Senden“. Dann gilt alles aus `chatbotregeln.md` und `datenschutz.html` Abschnitt 8 unverändert.

Warum nicht automatisch senden? Erkennung macht Fehler, und die Person soll sehen, was genau an die KI geht (auch um versehentlich gesagte persönliche Daten zu löschen).

## 5. Die 500-Zeichen-Grenze

- Steht schon Text im Feld, wird der gesprochene Text mit einem Leerzeichen angehängt (nicht ersetzt).
- Beim Einsetzen: `(bisheriger Text + " " + gesprochener Text).slice(0, CHAT_MAX)`.
- Wird die Grenze erreicht: Aufnahme sofort stoppen (`recognition.stop()`), Meldung im Feld `chatErr`: „Höchstens 500 Zeichen. Die Aufnahme wurde beendet.“
- `chatSubmit()` prüft wie bisher noch einmal (`text.length > CHAT_MAX`); die Funktion `chat` prüft serverseitig ohnehin. Es gibt also drei Sicherungen, keine neue Regel.

## 6. Datenschutz

### Was passiert mit welchen Daten?

| Daten | Wo | Wie lange | Geht an |
|---|---|---|---|
| Ton vom Mikrofon | nur im Browser / Betriebssystem, Erkennung auf dem Gerät | nur während der Aufnahme | **niemanden** (nicht an uns, nicht an Supabase, nicht an Anthropic, wegen `processLocally` auch nicht an den Browser-Hersteller) |
| Erkannter Text | nur im Eingabefeld der offenen Seite | bis „Senden“ oder Schließen der Seite | erst beim Klick auf „Senden“ als normale Chatfrage (Abschnitt 8) |
| Sprachpaket für Deutsch | wird nur nach Hinweis und Klick vom **Browser beim Browser-Hersteller** (bei Chrome: Google, bei Edge: Microsoft) geladen und vom Browser verwaltet (bei Chrome unter `chrome://components`) | Sache des Browsers | Der Download ist eine Verbindung zwischen Browser und Hersteller, nicht zu uns. Wie bei Browser-Updates sieht der Hersteller dabei technische Daten wie die IP-Adresse. Ton oder Text werden nicht übertragen. |

Kein neuer Browser-Speicher (`localStorage`/`sessionStorage`), kein Statistik-Ereignis, keine neue Tabelle, keine neue Spalte. Abschnitt 4 der Datenschutzerklärung bleibt unverändert.

### Nötige Ergänzung in `datenschutz.html` Abschnitt 8

Neuer Absatz nach „Wann:“ (Vorschlag, Wortlaut beim Bau prüfen):

> **Spracheingabe:** Wenn dein Browser es auf deinem Gerät kann, zeigt der Chat einen Mikrofon-Knopf. Nur wenn du ihn anklickst, fragt dein Browser nach dem Mikrofon. Die Sprache wird **nur auf deinem Gerät** in Text umgewandelt; der Ton geht weder an uns noch an Supabase oder Anthropic und wird nicht gespeichert. Der erkannte Text erscheint im Eingabefeld und wird erst gesendet, wenn du auf „Senden“ klickst; dann gilt alles in diesem Abschnitt wie für eine getippte Frage. Kann dein Browser die Sprache nicht auf dem Gerät erkennen, bieten wir die Spracheingabe nicht an. Die Mikrofon-Erlaubnis verwaltest du in den Einstellungen deines Browsers.
>
> **Sprachpaket:** Für die Erkennung auf dem Gerät braucht dein Browser ein deutsches Sprachpaket. Fehlt es, fragen wir dich vorher im Chat. Nur wenn du auf „Sprachpaket laden“ klickst, lädt **dein Browser** das Paket einmalig vom **Hersteller deines Browsers** (zum Beispiel bei Google Chrome von Google, bei Microsoft Edge von Microsoft) und verwaltet es selbst. Diese Verbindung besteht zwischen deinem Browser und seinem Hersteller, nicht zu uns; dabei erhält der Hersteller wie bei einem Browser-Update technische Daten wie deine IP-Adresse, nach seinen eigenen Datenschutzbestimmungen. Ton, Text oder Angaben aus unserem Shop gehen dabei nicht mit. Wir erfahren nur, ob das Laden geklappt hat. Entfernen kannst du das Paket über die Einstellungen deines Browsers.

Außerdem: Abschnitt 2 („Bereitstellung“) erwähnt den Chat; dort genügt der Verweis auf Abschnitt 8. Am Ende „Stand: TT.MM.JJJJ“ auf den Tag des Einbaus setzen (Regel aus CLAUDE.md „Technik“).

Rechtsgrundlage: Es werden keine neuen Daten an uns übertragen. Die Verarbeitung auf dem Gerät startet nur auf ausdrücklichen Klick; der gesendete Text fällt unter die bestehende Rechtsgrundlage des Chats (Art. 6 Abs. 1 lit. f DSGVO). Kein Eintrag im Cookie-Banner nötig, weil nichts im Browser gespeichert und nichts für Statistik genutzt wird. *Für einen echten Einsatz von einer Fachperson bestätigen lassen.*

### Nötige Hinweise im Chat

- Der bestehende Hinweis „Du chattest mit einer KI …“ bleibt und gilt auch für gesprochenen Text.
- **Neu, nur sichtbar wenn der Mikrofon-Knopf da ist**, ein kurzer Satz unter dem Eingabefeld (Klasse `note`), z. B.:
  „Spracheingabe: Die Erkennung läuft nur auf deinem Gerät, kein Ton wird gesendet. Prüf den Text vor dem Senden.“ mit Link auf `datenschutz.html#chat`.
- Tooltip / `aria-label` am Knopf: „Frage einsprechen (Erkennung auf deinem Gerät)“.
- **Hinweis vor dem Download** (Variante B), erscheint nur nach Klick aufs Mikrofon, wenn das Paket fehlt:
  „Für die Spracheingabe braucht dein Browser einmalig ein deutsches Sprachpaket. Er lädt es vom Hersteller deines Browsers (bei Chrome von Google, bei Edge von Microsoft), das kann etwas dauern. Danach läuft die Erkennung auf deinem Gerät, kein Ton wird gesendet.“ Knöpfe: „Sprachpaket laden“ und „Abbrechen“. Nichts ist vorausgewählt, kein automatischer Start.
- Kein Hinweis, wenn der Knopf fehlt (sonst Verwirrung).

## 7. Barrierefreiheit und Bedienung

- Echter `<button type="button">` mit Symbol und unsichtbarem Text (`.sr`), `aria-pressed` für den Zustand.
- Zustände per `announce()`: „Aufnahme läuft“, „Aufnahme beendet, Text steht im Eingabefeld“, Fehlermeldungen.
- Nach dem Ende Fokus ins Eingabefeld, Cursor ans Textende.
- Sichtbarer Fokusrahmen, Mindestgröße 44 × 44 px, passt bei 320 px Breite neben Zähler und „Senden“.
- Hell- und Dunkelmodus.
- Während eine Antwort lädt (`chatBusy`) und während das Kontaktformular offen ist, ist der Knopf gesperrt.

## 8. Fehlermeldungen (deutsch, am Fehlercode erkannt)

| `error` der API | Meldung |
|---|---|
| `not-allowed`, `service-not-allowed` | „Kein Zugriff auf das Mikrofon. Du kannst es in den Browser-Einstellungen erlauben oder deine Frage tippen.“ |
| `audio-capture` | „Kein Mikrofon gefunden. Bitte tipp deine Frage.“ |
| `no-speech` | „Wir haben nichts gehört. Versuch es noch einmal oder tipp deine Frage.“ |
| `language-not-supported` | Knopf ausblenden, „Spracheingabe ist auf diesem Gerät gerade nicht möglich. Bitte tipp deine Frage.“ |
| `network` (sollte bei `processLocally` nicht vorkommen) | Knopf ausblenden, gleiche Meldung wie oben |
| `aborted` | keine Meldung (selbst beendet) |
| alles andere | „Die Spracheingabe hat nicht geklappt. Bitte tipp deine Frage.“ |

Meldungen erscheinen in `chatErr` (`role="alert"`), nicht als Chatnachricht.

## 9. Geänderte Dateien

Umgesetzt am 15.12.2026 auf `develop` in drei Commits: `171fb13` (Plan), `01d8f2f` (Bau), `4eaf4cf` (Testergebnisse, Browser-Hersteller, `?v=1.13`). Insgesamt 38 Dateien.

| Datei | Änderung | Zeilen (+/−) |
|---|---|---|
| `js/app.js`, `buildShell` | Symbol `i-mic`; Sprachpaket-Hinweis `chatPack` mit „Sprachpaket laden“ / „Abbrechen“; Mikrofon-Knopf `chatMic` neben „Senden“; Hinweiszeile `chatVoice` unter dem Eingabefeld (alle zuerst `hidden`) | zusammen 118 / 9 |
| `js/app.js`, Abschnitt „Chat“ | Neuer Unterabschnitt „Spracheingabe“: `voiceSupported`, `voiceAvail`, `voiceCheck`, `voiceSet`, `voiceSync`, `voiceStart`, `voiceStop`, `voiceClick`, `voiceInstall`, Fehlertexte `VOICE_ERR`. Eingebunden in `chatOpen` (prüfen beim Öffnen, stoppen beim Schließen), `chatSubmit` (stoppen vor dem Senden, sperren während der Antwort), Kontaktformular (sperren), Escape, Tippen und Tab-Wechsel (stoppen) | (in der Zeile oben enthalten) |
| `css/style.css` | Knopf `.chatmic` (44 px, Aufnahme-Anzeige `.rec`, ohne Blinken bei `prefers-reduced-motion`), `.chatacts`, `.chatpack`, `.chatvoice` | 17 / 0 |
| `datenschutz.html` | Abschnitt 8: neuer Unterabschnitt „Spracheingabe im Chat“ (`#sprache`) mit Wann, Was passiert, Sprachpaket (Browser-Hersteller, z. B. Google oder Microsoft), Rechtsgrundlage; Überschrift und Inhaltsverzeichnis ergänzt; „Stand: 15.12.2026“ | 13 / 7 |
| `chatbotregeln.md` | Neuer Abschnitt 9 „Spracheingabe im Chat (V1.6, Tag 57)“ | 19 / 0 |
| `CLAUDE.md` | Regel „Spracheingabe“ im Abschnitt „Chatbot“; Versionsnummer `aktuell ?v=1.13` | 3 / 2 |
| `sitemap.xml` | `lastmod` von `datenschutz.html` auf 2026-12-15 | 1 / 1 |
| alle 32 HTML-Seiten (auch `produkte/`) | Versionsnummer `?v=1.11` → `?v=1.12` → `?v=1.13` (je 4 Stellen) | je 4 / 4 |
| `docs/sprachfunktion.md` | dieser Plan (neu) | neu |
| `supabase/functions/chat/index.ts`, SQL, Content-Security-Policy | **keine Änderung**, kein Deploy, kein Secret | – |

Zum Vergleich: Geschätzt waren 60–80 Zeilen JavaScript und 20–30 Zeilen CSS. Tatsächlich sind es 118 neue Zeilen in `js/app.js` (davon einige HTML-Bausteine in `buildShell`) und 17 Zeilen CSS.

## 10. Tests

### Testplan

1. Chrome ≥ 139 am Computer, Deutsch verfügbar: Knopf sichtbar, Frage einsprechen, Text erscheint, erst „Senden“ schickt.
2. **Netzwerk-Prüfung (wichtigster Test):** In den Entwicklertools „Netzwerk“ während der Aufnahme: keine Anfrage der Seite. Zusätzlich offline (Netzwerk aus) einsprechen: Erkennung muss trotzdem funktionieren. Funktioniert sie offline nicht, ist sie nicht lokal → Knopf darf nicht erscheinen.
3. Beim Senden: Anfrage an `/functions/v1/chat` enthält nur Text, wie bei getippter Frage.
4. Firefox und Safari: Knopf unsichtbar, Chat funktioniert normal.
5. Mikrofon verweigert, kein Mikrofon, nichts gesagt: richtige deutsche Meldungen.
6. Langer Text: stoppt bei 500 Zeichen, Meldung sichtbar, Zähler korrekt; mit vorhandenem Text im Feld.
7. Chat schließen, Tab wechseln, Escape während der Aufnahme: Aufnahme endet, Mikrofon-Anzeige des Browsers verschwindet.
8. Während Antwort lädt / Kontaktformular offen: Knopf gesperrt.
9. Cookie-Banner offen, Verwaltung: Chat-Knopf und damit Mikrofon unsichtbar.
10. Screenreader (NVDA): Knopf-Name, Zustand, Ansagen. Tastatur allein bedienbar.
11. 320 px Breite, Dunkelmodus.
12. Browser-Speicher (Anwendung → Lokaler Speicher / Sitzungsspeicher): kein neuer Eintrag.
13. Keine Statistik-Ereignisse durch Spracheingabe.
14. Sprachpaket fehlt (`"downloadable"`): Klick aufs Mikrofon zeigt nur den Hinweis, nichts wird geladen. „Abbrechen“: nichts geladen. „Sprachpaket laden“: `install()` läuft, danach Mikrofon nutzbar. Fehlschlag: deutsche Meldung, Tippen geht weiter.

### Ergebnisse auf echtem Gerät

Getestet am 15.12.2026 in **Microsoft Edge 159 (Chromium) unter Windows** vom Auftraggeber.

| Test | Ergebnis |
|---|---|
| Online (Testplan 1) | Frage eingesprochen, Text erscheint im Eingabefeld. Bestanden |
| Offline, WLAN aus (Testplan 2) | Frage eingesprochen, Text erscheint trotzdem. Das beweist, dass die Erkennung auf dem Gerät läuft. Bestanden |
| Dunkelmodus (Testplan 11) | Knopf und Hinweis gut lesbar. Bestanden |
| Grenze der Erkennung | Kleine Erkennungsfehler sind möglich (z. B. „einen Kundenkonto“). Deshalb wird nie automatisch gesendet; der Kunde prüft den Text vor dem Senden (Hinweis unter dem Eingabefeld) |

Noch offen auf echtem Gerät: Netzwerk-Mitschnitt in den Entwicklertools (Testplan 2, erster Teil), Inhalt der Anfrage beim Senden (3), Screenreader NVDA (10), Google Chrome.

### Ergebnisse mit nachgebauter Sprach-API (Bau, 15.12.2026)

Im Browser-Fenster der Claude-App (Chromium, meldet für Deutsch `"unavailable"`): Knopf und Hinweis unsichtbar (Testplan 4 sinngemäß). Mit nachgebauter API geprüft und bestanden: Sprachpaket-Hinweis, „Abbrechen“ lädt nichts, `install()` erst nach „Sprachpaket laden“ (14); Text ins Feld ohne Senden, `processLocally` war `true` (1); 500-Zeichen-Grenze, auch mit vorhandenem Text (6); Meldungen für Mikrofon verweigert und nichts gehört (5); Escape beendet nur die Aufnahme (7); ignoriert der Browser `processLocally`, verschwindet der Knopf; kein neuer Browser-Speicher (12); 320 px Breite (11).

## 11. Offene Entscheidungen für den Auftraggeber

**E1 – Sprachpaket laden?** Auf vielen Geräten antwortet `available()` zunächst `"downloadable"`: Die Erkennung ginge, aber das deutsche Sprachpaket fehlt.

- **Variante A (streng):** Knopf nur bei `"available"`. Wir lösen keinen Download aus. Folge: Der Knopf erscheint nur bei Personen, die das Paket schon haben, also anfangs selten.
- **Variante B:** Knopf auch bei `"downloadable"`. Beim ersten Klick erklärt ein Hinweis: „Dein Browser lädt dafür einmalig ein Sprachpaket (einige MB) von seinem Hersteller. Danach läuft die Erkennung ohne Internet auf deinem Gerät.“ Erst nach „Laden“ ruft die Seite `install()` auf. Der Download kommt vom Browser-Hersteller (z. B. Google bei Chrome, Microsoft bei Edge), enthält keine Daten der Person; Ton wird auch hier nicht gesendet. Braucht einen Satz mehr in der Datenschutzerklärung.

**Entschieden am 15.12.2026: Variante B.** Der Download startet nur nach dem Hinweis und einem Klick auf „Sprachpaket laden“. Er wird in der Datenschutzerklärung (Abschnitt 8, „Sprachpaket“), in diesem Plan und in `chatbotregeln.md` genannt. Bewertung „kein neuer Dienst“: Die Website bindet keinen Dienst ein und sendet nichts; den Download führt der Browser mit seinem Hersteller aus.

**E2 – Zwischenergebnisse anzeigen?** Empfehlung: ja (`interimResults = true`), damit man sieht, dass etwas passiert. Endgültig eingesetzt wird nur der fertige Text.

## 12. Risiken

- API ist experimentell; Namen und Verhalten können sich ändern. Deshalb nur einschalten, wenn alle Prüfungen in Abschnitt 3 bestehen, und bei jedem Fehler den Knopf ausblenden statt ohne `processLocally` weiterzumachen.
- Erkennungsfehler: durch „nicht automatisch senden“ abgefangen.
- Persönliche Daten werden leichter ausgesprochen als getippt: Der Text ist vor dem Senden sichtbar und änderbar; die Funktion `chat` ersetzt E-Mail und Telefon wie bisher.
- Unterschiedliches Verhalten je Browser: Testplan Punkt 1, 2 und 4 auf echten Geräten.

## 13. Begründung der Lösung

Geprüft wurden fünf Wege, aus gesprochener Sprache Text zu machen. Maßstab sind die Bedingungen aus Abschnitt 2: kostenlos, kein neuer Dienst, kein Schlüssel, kein Audio an andere.

| Möglichkeit | Kosten / Schlüssel | Wohin geht der Ton? | Ergebnis |
|---|---|---|---|
| **Web Speech API mit `processLocally`** (gewählt) | kostenlos, kein Schlüssel | nirgendwohin, Erkennung auf dem Gerät | erfüllt alle Bedingungen |
| Web Speech API ohne `processLocally` | kostenlos, kein Schlüssel | an den Browser-Hersteller (Chrome: Google, Edge: Microsoft) | ausgeschlossen: Ton verlässt das Gerät, wir hätten keinen Einfluss darauf |
| Spracherkennung in der Cloud (Sprachdienst eines Anbieters) | kostenpflichtig, Schlüssel nötig | an den Anbieter | ausgeschlossen: neuer Dienst, Schlüssel, Kosten, neuer Empfänger von Personendaten (Vertrag zur Auftragsverarbeitung, Datenschutzerklärung) |
| Ton an unsere Funktion `chat` und weiter an einen KI-Dienst | Kosten je Aufnahme, Schlüssel liegt schon in der Funktion | an Supabase und an den KI-Anbieter | ausgeschlossen: Bedingung „kein Audio an Supabase oder Claude“; Ton müsste gespeichert oder weitergeleitet werden |
| Eigenes Spracherkennungs-Modell als Bibliothek im Browser | kostenlos | nirgendwohin | nicht gewählt: großes Modell müsste von unserer Seite geladen werden (lange Ladezeit, viel Speicher, auf Smartphones langsam), neue Bibliothek in `js/vendor/` mit Lizenz- und Prüfsummenpflege, deutlich mehr Aufwand |

**Warum die gewählte Lösung trotz Nachteilen?**

- Sie ist die einzige, die alle Bedingungen erfüllt und trotzdem wenig Code braucht (Abschnitt 9). Die Funktion `chat`, die Datenbank und die Content-Security-Policy bleiben unverändert.
- Nachteil: Sie geht nur in Browsern, die Erkennung auf dem Gerät anbieten (getestet: Edge 159; erwartet: Chrome ab 139). Alle anderen sehen keinen Knopf und tippen wie bisher. Der Chat funktioniert also überall, die Sprache ist nur ein Zusatz.
- Nachteil: Die API ist experimentell. Deshalb wird sie nur genutzt, wenn alle Prüfungen bestehen, und nie ohne `processLocally` (Abschnitt 3, Abschnitt 12).

**Weitere Entscheidungen und ihr Grund**

- **Nicht automatisch senden:** Erkennung macht Fehler (Test: „einen Kundenkonto“), und die Person soll sehen, was an die KI geht, auch um versehentlich gesagte persönliche Daten zu löschen.
- **Sprachpaket nur nach Hinweis und Klick (Variante B):** Ohne Download erschiene der Knopf anfangs fast nie (Variante A). Mit dem Hinweis entscheidet die Person selbst, ob ihr Browser das Paket bei seinem Hersteller lädt; die Website selbst sendet dabei nichts.
- **Knopf unsichtbar statt Fehlermeldung, wenn es nicht geht:** Kein Hinweis „Dein Browser kann das nicht“, der nur verwirrt; Tippen bleibt der normale Weg.
- **500-Zeichen-Grenze schon beim Einsprechen:** Dieselbe Regel wie beim Tippen, damit kein Text entsteht, der beim Senden abgelehnt würde.

## 14. Kosten

| Posten | Kosten |
|---|---|
| Spracherkennung | **keine**: Sie läuft im Browser auf dem Gerät der Kundin oder des Kunden. Kein Vertrag, kein Schlüssel, keine Abrechnung |
| Sprachpaket | **keine für uns**: Der Browser lädt es kostenlos von seinem Hersteller. Für die Person entsteht nur der einmalige Download über ihre Internetverbindung |
| Supabase | **keine zusätzlichen**: Für die Spracheingabe gibt es keine Anfrage an Supabase. Erst „Senden“ ruft wie bisher die Funktion `chat` auf |
| Claude (Anthropic) | **gleich wie bei getippten Fragen**: An Claude geht nur der fertige Text. Eine gesprochene Frage kostet so viele Tokens wie dieselbe getippte Frage. Die 500-Zeichen-Grenze begrenzt auch hier die Länge. Die Kosten erscheinen wie bisher im Reiter „Chatbot“ der Verwaltung (`chat_kosten()`), nicht getrennt nach getippt oder gesprochen |
| Möglicher Mehrverbrauch | Wenn Sprechen bequemer ist, stellen Kunden vielleicht mehr oder längere Fragen. Das ist nicht gemessen. Prüfen lässt es sich nur über die Gesamtzahlen im Reiter „Chatbot“ (Antworten, Kosten je Gespräch) vor und nach dem Livegang |
| Entwicklung und Pflege | einmaliger Aufwand für Bau und Tests (Abschnitt 9 und 10); laufend: bei neuen Browser-Versionen prüfen, ob die experimentelle API noch gleich funktioniert |

## Quellen

- MDN: [SpeechRecognition.processLocally](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally), [available()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/available_static), [install()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/install_static), [Using the Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)
- caniuse: [install() mit processLocally](https://caniuse.com/mdn-api_speechrecognition_install_static_options_parameter_options_processlocally_parameter)
- Chromium: [Intent to Ship: On-device Web Speech API](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM/m/cz7ZnL59AAAJ)
