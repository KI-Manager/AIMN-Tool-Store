# AIMN Tool Store – Projektregeln

## Projekt
- Moderner, professioneller, benutzerfreundlicher Demo-Shop mit HTML, CSS und JavaScript.
- Struktur: `index.html` (nur HTML), `css/style.css`, `js/app.js`, `js/theme-init.js` (Hell-/Dunkelmodus, läuft vor dem Rendern), `fonts/` (lokale Schriften).
- Alle Schaltflächen und Funktionen müssen tatsächlich funktionieren.

## Inhalte und Daten
- Nur fiktive Produkte und Kundendaten, keine echten personenbezogenen Daten.
- Bestellungen und Zahlungen werden nur simuliert, es gibt keine echten Zahlungen.

## Technik
- Datenschutz, Sicherheit und responsive Darstellung (Computer, Tablet, Smartphone) beachten.
- Keine externen Server oder CDNs. Schriften liegen lokal in `fonts/`.
- API-Schlüssel und Passwörter nie in den Code, sondern in eine `.env`-Datei (die in `.gitignore` stehen muss).

## Qualität
- Code systematisch auf Fehler prüfen und Funktionen testen.
- Getestete und ungeprüfte Funktionen klar unterscheiden.
- Erkannte Fehler vor der Fertigstellung beheben.

## Zusammenarbeit
- Technische Entscheidungen auf Deutsch und verständlich erklären; der Auftraggeber ist kein Programmierer.
- Nichts veröffentlichen ohne ausdrückliche Freigabe.
- Git: keine Commits und keine Änderungen an Git ohne Freigabe (nur lesende Befehle wie `git status`, `git diff`).
