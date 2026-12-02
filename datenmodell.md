# Datenmodell AIMN Tool Store

Version V3.1 · Stand: 02.12.2026 · Entwurf für die Datenbank (PostgreSQL / Supabase) · **Alle Daten sind erfunden** (Demo-Shop, keine echten Personen, keine echten Zahlungen).

> **Regel:** Änderungen am Datenmodell kommen **zuerst in diese Datei**, danach erst in die Datenbank und in den Code (siehe `CLAUDE.md`).

## 1. Was im Shop steht und was die Datenbank speichert

Quellen: `js/app.js` (24 Produkte, Filter, Warenkorb, Gutschein `DEMO10`, Bundles), die Produktseiten `produkte/<id>.html` (Technische Daten, Einrichtung, Rechte, Produktbild), die Warenkorbseite `warenkorb.html` und das Kassenformular (Vorname, Nachname, E-Mail, Firma, Straße, PLZ, Ort).

| Gehört in die Datenbank | Bleibt bewusst draußen |
|---|---|
| Produkte samt Anbieter, Merkmalen, Umgebungen, technischen Daten, Produktbild, Bundle-Inhalten | **Warenkorb**, **Merkliste** und **Gutschein-Merker**: nur im Browser (`localStorage`: `aimn-cart`, `aimn-fav`, `aimn-coupon`; `aimn-coupon` enthält nur den Demo-Code und wird mit dem leeren Warenkorb gelöscht) |
| Kundenprofile (Name, Rechnungsadresse) | **Passwörter** und **E-Mail**: beim Login-Dienst (nur als Hashwert) |
| Bestellungen mit Positionen, Gutscheinen, Summen | **Zahlungsdaten**: im Kurs wird nicht bezahlt (Karten-Eingabe ist nur Simulation) |
| Gutscheine | **Ereignisse / Statistik** (Tracking): kommen am Donnerstag |
| | Hell-/Dunkelmodus, Einwilligung: im Browser |

Unterschied zum Kursbeispiel „Nordlicht Outdoor“: Unser Shop liefert **digital**. Darum gibt es **keine Versandkosten**. Dafür gibt es **Mehrwertsteuer (19 %)**, **Gutscheine** und **Preismodelle** (kostenlos, Einmalkauf, Abo). „Menge“ bedeutet hier **Plätze** (1 bis 10).

## 2. ER-Diagramm (Krähenfuß-Notation)

```mermaid
erDiagram
    vendors ||--o{ products : "bietet an"
    products ||--o{ product_features : "hat Merkmale"
    products ||--o{ product_environments : "läuft in"
    environments ||--o{ product_environments : "gilt für"
    products ||--o{ bundle_items : "ist Bundle"
    products ||--o{ bundle_items : "steckt in Bundle"
    profiles ||--o{ orders : "gibt auf"
    coupons |o--o{ orders : "wird eingelöst in"
    orders ||--|{ order_items : "enthält"
    products ||--o{ order_items : "wird verkauft als"

    vendors {
        text id PK
        text name
    }
    environments {
        text id PK
        text name
    }
    products {
        text id PK
        text name
        text type
        text area
        text vendor_id FK
        integer price_cents
        text price_model
        text access_level
        text description
        jsonb details
        text image_path
        text image_alt
        integer sort_order
        boolean active
        timestamptz created_at
    }
    product_features {
        bigint id PK
        text product_id FK
        integer position
        text feature
    }
    product_environments {
        text product_id PK, FK
        text environment_id PK, FK
    }
    bundle_items {
        text bundle_id PK, FK
        text product_id PK, FK
    }
    profiles {
        uuid id PK
        text first_name
        text last_name
        text company
        text street
        text postal_code
        text city
        text role
        timestamptz created_at
    }
    coupons {
        text code PK
        integer percent_off
        boolean active
    }
    orders {
        bigint id PK
        uuid customer_id FK
        text coupon_code FK
        text status
        integer subtotal_cents
        integer discount_cents
        integer total_cents
        integer vat_rate_percent
        integer vat_cents
        timestamptz created_at
    }
    order_items {
        bigint id PK
        bigint order_id FK
        text product_id FK
        integer quantity
        integer unit_price_cents
        text price_model
    }
```

**Linienenden lesen** (am Kasten steht das Höchstens, davor das Mindestens):

| Zeichen | Bedeutung |
|---|---|
| `\|\|` | genau eins |
| `o\|` | keins oder eins |
| `}\|` | eins oder viele |
| `}o` | keins oder viele |

**Jede Linie in beide Richtungen gelesen:**

| Linie | Von links nach rechts | Von rechts nach links |
|---|---|---|
| vendors – products | Ein Anbieter hat keine oder viele Produkte. | Jedes Produkt hat genau einen Anbieter. |
| products – product_features | Ein Produkt hat keine oder viele Merkmale. | Jedes Merkmal gehört zu genau einem Produkt. |
| products – product_environments – environments | Ein Produkt läuft in keiner oder mehreren Umgebungen. | Eine Umgebung gilt für keine oder viele Produkte. (n : m, aufgelöst) |
| products – bundle_items (2 Linien) | Ein Bundle enthält keine oder viele Produkte; ein Produkt steckt in keinem oder vielen Bundles. | Jede Zeile nennt genau ein Bundle und genau ein enthaltenes Produkt. (n : m auf sich selbst) |
| profiles – orders | Ein Kunde gibt keine oder viele Bestellungen auf. | Jede Bestellung gehört zu genau einem Kunden. |
| coupons – orders | Ein Gutschein wird in keiner oder vielen Bestellungen eingelöst. | Eine Bestellung hat keinen oder genau einen Gutschein. |
| orders – order_items | Eine Bestellung hat eine oder viele Positionen. | Jede Position gehört zu genau einer Bestellung. |
| products – order_items | Ein Produkt steckt in keiner oder vielen Positionen. | Jede Position nennt genau ein Produkt. (Bestellung und Produkt: n : m, aufgelöst) |

Die Verbindung zum Login-Dienst (`auth.users`, 1 : 1 zu `profiles` über dieselbe ID) gehört zum morgigen Thema und steht deshalb nicht im Diagramm.

## 3. Tabellen

Namen: klein, ohne Leerzeichen und Umlaute, Wörter mit Unterstrich. Geld in Cent als `integer`, Zeit als `timestamptz`, Postleitzahl als `text`.

### 3.1 `vendors` (Anbieter)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | text | **Primärschlüssel**; klein, Ziffern, Bindestriche | `klarwerk` |
| name | text | Pflichtfeld, eindeutig | `Klarwerk` |

Warum eigene Tabelle? Der Anbietername stünde sonst bei jedem Produkt (z. B. 4-mal „Rankwerk“). Eine Namensänderung wäre sonst eine Änderung an vielen Zeilen.

### 3.2 `environments` (Läuft mit)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | text | **Primärschlüssel** | `no-code` |
| name | text | Pflichtfeld, eindeutig | `No-Code` |

Feste Werte laut Shop: `no-code`, `browser`, `python`, `docker`.

### 3.3 `products` (Produkte)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | text | **Primärschlüssel**; die Produkt-ID aus `app.js` | `inbox` |
| name | text | Pflichtfeld | `Postfach-Sortier-Agent` |
| type | text | Pflicht; nur `agent`, `flow`, `prompt`, `kit`, `bundle` | `agent` |
| area | text | Pflicht; nur die 7 Einsatzbereiche (Marketing, Vertrieb, Entwicklung, Büro & Produktivität, Kundenservice, Recherche, Governance) | `Büro & Produktivität` |
| vendor_id | text | Pflicht; **Fremdschlüssel** → vendors.id, Löschen verhindert | `klarwerk` |
| price_cents | integer | Pflicht, mindestens 0; Preis **pro Platz** (bei Abo pro Monat) | `600` |
| price_model | text | Pflicht; nur `frei`, `einmal`, `abo`; `frei` genau dann, wenn Preis 0 | `abo` |
| access_level | text | Pflicht; nur `niedrig`, `mittel`, `hoch` (Zugriffsbedarf) | `mittel` |
| description | text | Pflichtfeld | `Sortiert eingehende Mails …` |
| details | jsonb | Standard: leer; Beispielausgaben und technische Daten der Produktseite: Einrichtungszeit, Einrichtungsschritte, Berechtigungen, Sprache (Aufbau siehe unten) | `{"sample_output": ["38 neue E-Mails seit gestern", …], "setup_minutes": 15, …}` |
| image_path | text | Pflicht; Pfad unter `img/`, Muster `img/produkt-<id>.svg` | `img/produkt-inbox.svg` |
| image_alt | text | Pflicht; muss mit dem `alt` der Produktseite und `img/BILDLISTE.md` übereinstimmen | `Symbolbild: KI-Agent „Postfach-Sortier-Agent“ (Illustration, kein Produktfoto)` |
| sort_order | integer | Pflicht, mindestens 0, eindeutig; Reihenfolge im Katalog wie in `app.js` | `1` |
| active | boolean | Standard: wahr; statt Löschen auf falsch setzen | `true` |
| created_at | timestamptz | Standard: jetzt | `2026-11-25 14:00+01` |

Warum Cent? 6 € werden als `600` gespeichert; mit ganzen Zahlen entstehen keine Rundungsfehler. Angezeigt wird weiter deutsch (`6,00 €`).

**Aufbau von `details`** (Beispiel `inbox`, Werte von `produkte/inbox.html`):

```json
{
  "sample_output": ["38 neue E-Mails seit gestern", "Antworten (7): Entwürfe liegen bereit", "…"],
  "setup_minutes": 15,
  "setup_steps": ["Zugang anlegen", "Quellen verbinden", "Probelauf"],
  "permissions": {
    "reads": "Postfach, Dokumente oder Tickets nach Freigabe",
    "writes": "Entwürfe, keine endgültigen Aktionen",
    "sends": "nur nach deiner Bestätigung",
    "stores": "Verlauf 30 Tage"
  },
  "languages": ["Deutsch"]
}
```

**Bewusst nicht vorhanden:** Bewertungen, Sterne, Bewertungszahlen und Marken wie „Neu“ oder „Bestseller“. Laut `CLAUDE.md` gibt es keine erfundenen Bewertungen und keine manipulativen Verkaufsmethoden (in V3.1 entfernt).

### 3.4 `product_features` (Merkmale eines Produkts)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| product_id | text | Pflicht; **Fremdschlüssel** → products.id, wird **mitgelöscht** | `inbox` |
| position | integer | Pflicht, mindestens 1; Reihenfolge; (product_id, position) eindeutig | `1` |
| feature | text | Pflichtfeld | `Entwürfe statt automatischer Versand` |

Warum eigene Tabelle? Im Code ist `feat` eine Liste mit drei Einträgen. Eine Zelle darf aber nur **einen** Wert enthalten (1. Normalform).

### 3.5 `product_environments` (Zwischentabelle Produkte ↔ Umgebungen)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| product_id | text | **Primärschlüssel (Teil 1)**; Fremdschlüssel → products.id, wird mitgelöscht | `review` |
| environment_id | text | **Primärschlüssel (Teil 2)**; Fremdschlüssel → environments.id, Löschen verhindert | `docker` |

Warum? `env` ist im Code eine Liste (`["Docker","Python"]`). Ein Produkt läuft in mehreren Umgebungen, eine Umgebung gilt für viele Produkte: **n : m**, gelöst mit einer Zwischentabelle.

### 3.6 `bundle_items` (Was ein Bundle enthält)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| bundle_id | text | **Primärschlüssel (Teil 1)**; Fremdschlüssel → products.id, wird mitgelöscht; Produkt muss `type = bundle` sein | `starter` |
| product_id | text | **Primärschlüssel (Teil 2)**; Fremdschlüssel → products.id, Löschen verhindert; darf nicht gleich `bundle_id` sein | `policy` |

Beide Spalten verweisen auf dieselbe Tabelle `products` (Bundles sind selbst Produkte). Der Satz „muss `type = bundle` sein“ lässt sich nicht mit einer einfachen Prüfregel ausdrücken (siehe offene Fragen).

### 3.7 `profiles` (Kundenprofile)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | uuid | **Primärschlüssel** = ID aus dem Login-Dienst | `3f8c2b1e-7a4d-4c9e-9b2f-5d6e8a1c0f47` |
| first_name | text | Pflicht; 2 bis 40 Zeichen | `Mia` |
| last_name | text | Pflicht; 2 bis 40 Zeichen | `Beispiel` |
| company | text | optional (leer erlaubt) | `Beispiel GmbH` |
| street | text | Pflichtfeld | `Musterweg 1` |
| postal_code | text | Pflicht; Prüfregel: genau fünf Ziffern | `01099` |
| city | text | Pflichtfeld | `Dresden` |
| role | text | Pflicht; nur `kunde` oder `admin`; Standard `kunde`; Rolle ändert nur der Admin | `kunde` |
| created_at | timestamptz | Standard: jetzt | `2026-11-28 09:15+01` |

**Nicht** hier: E-Mail und Passwort (Login-Dienst, Passwort nur als Hashwert). **Nicht** gespeichert: Geburtsdatum, Telefon (Datenminimierung, Art. 5 Abs. 1 lit. c DSGVO).

### 3.8 `coupons` (Gutscheine)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| code | text | **Primärschlüssel**; Großbuchstaben und Ziffern | `DEMO10` |
| percent_off | integer | Pflicht; 1 bis 100 | `10` |
| active | boolean | Standard: wahr | `true` |

### 3.9 `orders` (Bestellungen)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend ab 1001 | `1002` |
| customer_id | uuid | Pflicht; **Fremdschlüssel** → profiles.id, Löschen verhindert | `7b1d…` (Jonas Muster) |
| coupon_code | text | optional; Fremdschlüssel → coupons.code, beim Löschen leeren | `DEMO10` |
| status | text | Pflicht; nur `eingegangen`, `bereitgestellt`, `storniert`; Standard `eingegangen` | `eingegangen` |
| subtotal_cents | integer | Pflicht, mindestens 0; Zwischensumme zum Bestellzeitpunkt | `1800` |
| discount_cents | integer | Pflicht, mindestens 0, Standard 0; Rabatt zum Bestellzeitpunkt | `180` |
| total_cents | integer | Pflicht; Prüfregel: Zwischensumme minus Rabatt | `1620` |
| vat_rate_percent | integer | Pflicht, Standard 19; Steuersatz zum Bestellzeitpunkt | `19` |
| vat_cents | integer | Pflicht, mindestens 0; enthaltene MwSt zum Bestellzeitpunkt | `259` |
| created_at | timestamptz | Standard: jetzt | `2026-11-29 14:30+01` |

Warum die Summen speichern, obwohl man sie ausrechnen könnte? Die Bestellung ist wie ein **Beleg**: Ändern sich später Preise, Gutschein oder Steuersatz, bleibt die alte Bestellung richtig (bewusste Ausnahme von der Normalisierung, „Denormalisierung“ mit Grund).

### 3.10 `order_items` (Bestellpositionen)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `3` |
| order_id | bigint | Pflicht; **Fremdschlüssel** → orders.id, wird **mitgelöscht** | `1002` |
| product_id | text | Pflicht; **Fremdschlüssel** → products.id, Löschen **verhindert** | `inbox` |
| quantity | integer | Pflicht; 1 bis 10 (Plätze) | `3` |
| unit_price_cents | integer | Pflicht, mindestens 0; **Preis zum Kaufzeitpunkt**, kommt aus `products`, nicht aus dem Browser | `600` |
| price_model | text | Pflicht; `frei`, `einmal` oder `abo` zum Kaufzeitpunkt | `abo` |

Regel: (order_id, product_id) ist eindeutig, jedes Produkt steht je Bestellung einmal (Menge steht in `quantity`).

## 4. Schlüssel und Beziehungen auf einen Blick

| Verweisende Tabelle (Fremdschlüssel) | → Tabelle | Art | Beim Löschen des Elternteils |
|---|---|---|---|
| products.vendor_id | vendors | 1 : n | verhindert |
| product_features.product_id | products | 1 : n | mitgelöscht |
| product_environments.product_id | products | n : m (mit environments) | mitgelöscht |
| product_environments.environment_id | environments | n : m (mit products) | verhindert |
| bundle_items.bundle_id | products | n : m (Bundle ↔ Produkt) | mitgelöscht |
| bundle_items.product_id | products | n : m | verhindert |
| orders.customer_id | profiles | 1 : n | verhindert |
| orders.coupon_code | coupons | 1 : n (optional) | Feld wird geleert |
| order_items.order_id | orders | 1 : n | mitgelöscht |
| order_items.product_id | products | 1 : n | verhindert |
| profiles.id | Login-Dienst (`auth.users.id`) | 1 : 1 | wird morgen festgelegt |

Die Kaskade läuft nur in **eine** Richtung: von Eltern zu Kindern, nie zurück. Kunden und Produkte mit Bestellungen lassen sich nicht löschen; Produkte nimmt man mit `active = false` aus dem Shop.

## 5. Prüfung der Normalformen (vier Prüffragen)

| Prüffrage | Ergebnis | Maßnahme |
|---|---|---|
| 1. Steht in einer Zelle mehr als ein Wert? | Im Code: `env` (Liste), `feat` (Liste), Bundle-Inhalt (Liste), Name + Adresse zusammengesetzt | Eigene Tabellen `product_environments`, `product_features`, `bundle_items`; Name und Adresse in einzelne Spalten. Ausnahme: technische Daten in `products.details` (werden nur angezeigt, nicht gefiltert oder verknüpft) |
| 2. Steht dieselbe Angabe in mehreren Zeilen? | Anbietername bei jedem Produkt | Tabelle `vendors` |
| 3. Hängt eine Spalte nur an einem Teil des Schlüssels? | Nein: in `order_items` hängen Menge, Preis und Preismodell an Bestellung **und** Produkt | – |
| 4. Hängt eine Spalte an einer anderen Spalte statt am Schlüssel? | Gesamtsumme und MwSt wären ausrechenbar | Bewusst gespeichert (Beleg), durch Prüfregel `total = subtotal − discount` abgesichert |

**Bewusste Ausnahmen (Denormalisierung):** `order_items.unit_price_cents`, `order_items.price_model` und die Summen in `orders` halten fest, was **beim Kauf** galt. `products.details` (jsonb) bündelt Beispielausgaben und technische Daten der Produktseite (Einrichtungszeit, Einrichtungsschritte, Berechtigungen, Sprache), weil sie nur angezeigt werden.

## 6. Rollen-Matrix: Wer darf was?

Gilt als Vorgabe für die Zugriffsregeln (Row Level Security) ab morgen. Der Datenbank-Schlüssel steht öffentlich im Code, **geschützt wird nur durch Regeln in der Datenbank**.

| Tabelle | Besucher ohne Login | Kunde | Admin |
|---|---|---|---|
| products | aktive lesen | aktive lesen | alle lesen, anlegen, ändern |
| vendors, environments, product_features, product_environments, bundle_items | lesen (zu aktiven Produkten) | lesen | lesen, anlegen, ändern |
| coupons | – (Prüfung nur über den Server) | – | lesen, anlegen, ändern |
| profiles | – | eigenes lesen und ändern, **ohne Rolle** | alle lesen |
| orders | – | eigene lesen und anlegen | alle lesen, Status ändern |
| order_items | – | eigene lesen, mit der Bestellung anlegen | alle lesen |

## 7. Beispieldaten (erfunden, Summen geprüft)

**Personen** (nur Beispiele, E-Mail bei `example.org`):

| Person | Rolle | E-Mail (im Login-Dienst) | Adresse |
|---|---|---|---|
| Mia Beispiel | kunde | mia@example.org | Musterweg 1, 01099 Dresden |
| Jonas Muster | kunde | jonas@example.org | Beispielstraße 7, 80331 München |
| Admin Beispiel | admin | admin@example.org | Musterweg 2, 01099 Dresden |

**Bestellungen** (Preise aus `app.js`, 19 % MwSt enthalten, keine Versandkosten):

| Bestellung | Kunde | Position | Menge | Einzelpreis | Zeilensumme |
|---|---|---|---|---|---|
| 1001 | Mia | Code-Review-Agent (`review`, einmal) | 1 | 1900 | 1900 |
| 1001 | Mia | Prompt-Paket KI-Manager (`pmanager`, einmal) | 1 | 1400 | 1400 |
| 1002 | Jonas | Postfach-Sortier-Agent (`inbox`, abo) | 3 | 600 | 1800 |
| 1003 | Mia | Bundle KI-Manager Starter (`starter`, einmal) | 1 | 9900 | 9900 |
| 1003 | Mia | Meeting-Protokoll-Agent (`meeting`, frei) | 1 | 0 | 0 |

| Bestellung | Zwischensumme | Gutschein | Rabatt | Gesamt | davon MwSt (19 %) | Rechnung |
|---|---|---|---|---|---|---|
| 1001 | 3300 (33,00 €) | – | 0 | 3300 (33,00 €) | 527 (5,27 €) | 1900 + 1400 = 3300 |
| 1002 | 1800 (18,00 €) | DEMO10 | 180 (1,80 €) | 1620 (16,20 €) | 259 (2,59 €) | 1800 − 10 % = 1620 |
| 1003 | 9900 (99,00 €) | – | 0 | 9900 (99,00 €) | 1581 (15,81 €) | 9900 + 0 = 9900 |

MwSt-Rechnung: Gesamt − Gesamt ÷ 1,19, auf ganze Cent gerundet (3300 → 526,89 → **527**; 1620 → 258,66 → **259**; 9900 → 1580,67 → **1581**). Die Summen wurden nachgerechnet.

**Bundle-Inhalte** (aus `app.js`): `starter` enthält `policy`, `risk`, `pmanager`. `office` enthält `inbox`, `rechnung`, `onboard`.

## 8. Prüfliste vor dem Bau in der Datenbank

- [x] Jede Tabelle hat einen Primärschlüssel
- [x] Beziehungen laufen über Fremdschlüssel
- [x] Geld in Cent, Zeit mit Zeitzone, PLZ als Text
- [x] Normalisiert: jede Information an einer Stelle (Ausnahmen begründet)
- [x] Keine Passwörter, kein Geburtsdatum, keine Telefonnummer
- [x] Für jede Tabelle sind die Rechte festgelegt (Abschnitt 6)
- [x] Abgleich mit Code V3.1 (Produkte, IDs, Preise, Felder)
- [x] Keine erfundenen Bewertungen oder Verkaufsmarken
- [ ] Beziehungen und Rechte in der echten Datenbank getestet (folgt morgen)

## 9. Offene Fragen

1. **Gastbestellung:** Der Shop sagt „Kein Konto nötig“. Das Modell verlangt aber ein Profil (`customer_id` ist Pflicht). Soll die Bestellung künftig ein Konto voraussetzen oder Gastkäufe erlauben?
2. **Rechnungsadresse:** Sie steht im Profil. Zieht ein Kunde um, ändert sich auch die Adresse alter Bestellungen. Soll die Adresse wie ein Beleg **in der Bestellung** festgehalten werden?
3. ~~**Bewertungen:** `rating_avg` und `review_count` sind Demo-Werte. Gibt es später echte Bewertungen, braucht es eine Tabelle `reviews` und die beiden Spalten werden berechnet.~~ **Erledigt (V3.1):** Felder entfernt, keine Bewertungen im Shop.
4. **Abo-Verlängerung:** Abos „fielen monatlich an“, das ist nur simuliert. Ein echtes Abo bräuchte z. B. `subscriptions` mit Laufzeit und Kündigung.
5. **Bundles prüfen:** Dass `bundle_id` ein Produkt vom Typ `bundle` ist, braucht eine Sonderregel (Trigger). Alternativ eine eigene Tabelle `bundles`.
6. **Einsatzbereiche:** Bleiben die 7 Bereiche als Textliste mit Prüfregel, oder bekommen sie eine eigene Tabelle `areas`?
7. **Gutschein-Regeln:** Gültigkeitszeitraum und Höchstzahl der Einlösungen fehlen noch.
8. **Plätze:** Gilt `quantity` bei Abos pro Monat, und was bei Einmalkauf (Lizenzen)?
9. **Ereignisse (Tracking)** und **Login/Rollen:** werden morgen und am Donnerstag ergänzt (eigene Tabelle `events` ohne Kundenbezug, Löschung nach 30 Tagen).
