# AIMN Tool Store – Projektregeln

## Projekt
- Moderner, professioneller, benutzerfreundlicher Demo-Shop mit HTML, CSS und JavaScript.
- Struktur: `index.html` (Startseite, nur HTML), `warenkorb.html` (eigenständige Warenkorbseite; nutzt dieselbe Funktion `renderCart()` wie das Warenkorb-Fenster, nie doppelt entwickeln), `produkte/<id>.html` (eine echte Seite je Produkt), `css/style.css`, `js/app.js`, `js/theme-init.js` (Hell-/Dunkelmodus, läuft vor dem Rendern), `fonts/` (lokale Schriften), `img/` (Logo, Favicon, Produktbilder).
- Alle Seiten nutzen dieselben Dateien `css/style.css` und `js/app.js`. Header, Navigation, Footer und Fenster (Warenkorb, Merkliste, Kasse) kommen aus `js/app.js` (Funktion `buildShell`) und sind deshalb auf jeder Seite gleich. Änderungen daran nur dort vornehmen.
- Pfade sind relativ: Seiten in `produkte/` verwenden `../css/…`, `../js/…`, `../img/…`, `../index.html`. Auf jeder Seite steht `data-base` am `<body>` ("" auf der Startseite, "../" in `produkte/`).
- Neue Produkte: Eintrag im Katalog `P` in `js/app.js` (Preise, Texte, Filterdaten) **und** eine Seite `produkte/<id>.html` mit denselben Daten im HTML sowie ein Bild `img/produkt-<id>.svg`. Die Daten auf Seite und im Katalog müssen übereinstimmen.
- Alle Schaltflächen und Funktionen müssen tatsächlich funktionieren.

## Inhalte und Daten
- Nur fiktive Produkte und Kundendaten, keine echten personenbezogenen Daten.
- Keine erfundenen Kundenbewertungen, Sterne, Bewertungszahlen, Nutzungszahlen oder Rezensionen und keine manipulativen Verkaufsmethoden (z. B. „Bestseller“-Marken, Zeitdruck, Knappheit).
- Jedes Bild braucht einen aussagekräftigen Alternativtext (`alt`); rein dekorative Bilder haben `alt=""`. Produktbilder sind als „Symbolbild, kein Produktfoto“ gekennzeichnet. Das AIMN-Favicon (`img/favicon.png`) wird auf jeder Seite per `<link rel="icon">` eingebunden.
- Bestellungen und Zahlungen werden nur simuliert, es gibt keine echten Zahlungen.
- Geldbeträge werden immer in ganzen Cent gerechnet (`p.cents`, Rabatt und MwSt. in Cent gerundet) und erst zur Anzeige mit `fmt()` deutsch formatiert (z. B. `1.197,00 €`). Nie mit Euro-Kommazahlen rechnen.
- Warenkorb im LocalStorage (`aimn-cart`): nur Produkt-ID und Menge (1 bis 10), keine personenbezogenen Daten, kein Schreiben beim bloßen Seitenaufruf. Der Eintrag entsteht beim ersten Hinzufügen und wird gelöscht, wenn der Warenkorb leer ist (auch nach der Demo-Bestellung). Kasseneingaben werden nie gespeichert. Zusätzlich darf `aimn-coupon` den festen Demo-Code `DEMO10` speichern (damit Fenster und Seite synchron sind); der Eintrag wird mit dem leeren Warenkorb gelöscht.
- Preise transparent zeigen: Einzelpreis je Platz, Menge, Zeilensumme, Gesamtsumme, enthaltene MwSt.; Abo-Preise als „pro Monat“.
- Statusmeldungen (Hinzufügen, Menge, Entfernen, Grenzen, Bestellung) müssen sichtbar sein und per Screenreader angesagt werden (`role="status"` bzw. `announce()`).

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
