# Datenmodell AIMN Tool Store

Version V4.4 · Stand: 14.12.2026 · Vorlage für die Datenbank (PostgreSQL / Supabase, umgesetzt in `supabase/schema.sql`, `supabase/seed.sql`, `supabase/bestellung.sql` (V3.5, Bonus), `supabase/statistik.sql` (V3.6, Tag 49) , `supabase/abtest.sql` (V3.10, Tag 51) , `supabase/chat.sql` (V4.0, Tag 53) , `supabase/anfragen.sql` (V4.1, Tag 53 Teil B), `supabase/chatkosten.sql` (V4.2, Tag 53 Teil C; V4.3 Spalte `art` für Antwortvorschläge) und `supabase/cms.sql` (V4.4, Tag 56, Mini-CMS)) · **Alle Daten sind erfunden** (Demo-Shop, keine echten Personen, keine echten Zahlungen).

> **Regel:** Änderungen am Datenmodell kommen **zuerst in diese Datei**, danach erst in die Datenbank und in den Code (siehe `CLAUDE.md`).

## 1. Was im Shop steht und was die Datenbank speichert

Quellen: `js/app.js` (24 Produkte, Filter, Warenkorb, Gutschein `DEMO10`, Bundles), die Produktseiten `produkte/<id>.html` (Technische Daten, Einrichtung, Rechte, Produktbild), die Warenkorbseite `warenkorb.html` und das Kassenformular (Vorname, Nachname, E-Mail, Firma, Straße, PLZ, Ort).

| Gehört in die Datenbank | Bleibt bewusst draußen |
|---|---|
| Produkte samt Anbieter, Merkmalen, Umgebungen, technischen Daten, Produktbild, Bundle-Inhalten | **Warenkorb**, **Merkliste** und **Gutschein-Merker**: nur im Browser (`localStorage`: `aimn-cart`, `aimn-fav`, `aimn-coupon`; `aimn-coupon` enthält nur den Demo-Code und wird mit dem leeren Warenkorb gelöscht) |
| Kundenprofile (Name, Rechnungsadresse) | **Passwörter** und **E-Mail**: beim Login-Dienst (nur als Hashwert) |
| Bestellungen mit Positionen, Gutscheinen, Summen, Rechnungsadresse und Zahlungsart (V3.5, auch als Gast) | **Zahlungsdaten**: im Kurs wird nicht bezahlt (Karten-Eingabe ist nur Simulation, Kartendaten werden nie gesendet) |
| Gutscheine | **Entscheidung zur Statistik** (`aimn-consent`, ohne Kennung) und **Sitzungsnummer** (`aimn-sid`, nur nach Einwilligung, Sitzungsspeicher) und **A/B-Test-Variante** (`aimn-ab`, V3.10, nur nach Einwilligung und nur während des Tests): im Browser |
| Ereignisse für die Statistik (V3.6, Tabelle `events`, nur nach Einwilligung, ohne Personenbezug, 30 Tage) | |
| Chat-Protokoll (V4.0, Tabelle `chat_log`, nur über die Funktion `chat`, E-Mail und Telefon ersetzt, 30 Tage) | **Chatverlauf und Gesprächs-ID**: nur im Arbeitsspeicher der offenen Seite, nie im Browser gespeichert |
| Kontaktanfragen aus dem Chat (V4.1, Tabelle `anfragen`, Name, E-Mail, Anliegen; nur über die Funktion `chat`, nur Admins lesen, gelöscht 90 Tage nach „erledigt“) | **Kontaktformular**: Eingaben nie im Browser gespeichert; Name und E-Mail nie an Anthropic, das Anliegen nur, wenn der Admin „Antwort vorschlagen“ klickt (V4.3) |
| Inhalte der Website (V4.4, Mini-CMS): FAQ, Aktionsbanner, Seitentexte wie „Über uns“, jeweils mit Status Entwurf/veröffentlicht; dazu der Änderungsverlauf (wer, wann, was) | **Entwürfe**: nie bei Besuchern, Kunden oder im Chat; **Inhalte nie als HTML** (nur Text) |
| | Hell-/Dunkelmodus, Einwilligung: im Browser |
| | **Anmeldung (Sitzung)**: im Browser (`localStorage`, Schlüssel `sb-<projekt>-auth-token`, von supabase-js angelegt); entsteht erst beim Anmelden, wird beim Abmelden gelöscht; technisch nötig |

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
    profiles |o--o{ orders : "gibt auf (Gast: kein Profil)"
    coupons |o--o{ orders : "wird eingelöst in"
    orders ||--|{ order_items : "enthält"
    products ||--o{ order_items : "wird verkauft als"
    auth_users ||--|| profiles : "hat Profil"
    profiles |o--o{ cms_verlauf : "ändert (Admin)"

    auth_users {
        uuid id PK
    }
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
        text billing_first_name
        text billing_last_name
        text billing_email
        text billing_company
        text billing_street
        text billing_postal_code
        text billing_city
        text payment_method
    }
    events {
        bigint id PK
        timestamptz created_at
        uuid session_id
        text event_name
        text page_path
        text item_id
        integer quantity
        integer value_cents
        text transaction_id
        boolean coupon_used
        text experiment
        text variant
    }
    chat_log {
        bigint id PK
        timestamptz created_at
        uuid conversation_id
        text status
        text question
        text answer
        text aktion
        text art
        text model
        integer input_tokens
        integer output_tokens
        numeric cost_usd
        integer duration_ms
    }
    anfragen {
        bigint id PK
        timestamptz created_at
        uuid conversation_id
        text name
        text email
        text anliegen
        timestamptz datenschutz_gelesen_at
        text status
        timestamptz erledigt_at
    }
    order_items {
        bigint id PK
        bigint order_id FK
        text product_id FK
        integer quantity
        integer unit_price_cents
        text price_model
    }
    faq {
        bigint id PK
        text frage
        text antwort
        integer sort_order
        text status
        timestamptz created_at
        timestamptz updated_at
    }
    aktionsbanner {
        bigint id PK
        text text
        text link
        timestamptz sichtbar_von
        timestamptz sichtbar_bis
        text status
        timestamptz created_at
        timestamptz updated_at
    }
    seitentexte {
        bigint id PK
        text seite UK
        text ueberschrift
        text text
        text status
        timestamptz created_at
        timestamptz updated_at
    }
    cms_verlauf {
        bigint id PK
        timestamptz geaendert_at
        uuid geaendert_von FK
        text tabelle
        bigint datensatz_id
        text aktion
        jsonb vorher
        jsonb nachher
    }
```

`faq`, `aktionsbanner` und `seitentexte` haben bewusst **keine Linie** zu `cms_verlauf`: Der Verlauf verweist nur lose über `tabelle` + `datensatz_id` auf den Inhalt (kein Fremdschlüssel), damit er auch nach dem Löschen eines Inhalts erhalten bleibt.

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
| profiles – orders | Ein Kunde gibt keine oder viele Bestellungen auf. | Jede Bestellung gehört zu keinem (Gast) oder genau einem Kunden (V3.5). |
| coupons – orders | Ein Gutschein wird in keiner oder vielen Bestellungen eingelöst. | Eine Bestellung hat keinen oder genau einen Gutschein. |
| orders – order_items | Eine Bestellung hat eine oder viele Positionen. | Jede Position gehört zu genau einer Bestellung. |
| products – order_items | Ein Produkt steckt in keiner oder vielen Positionen. | Jede Position nennt genau ein Produkt. (Bestellung und Produkt: n : m, aufgelöst) |

| auth_users – profiles | Jedes Login-Konto hat genau ein Profil. | Jedes Profil gehört zu genau einem Login-Konto (dieselbe ID). |
| profiles – cms_verlauf | Ein Admin hat keine oder viele Änderungen gemacht. | Jede Änderung stammt von keinem (Änderung im Supabase-Dashboard oder Konto gelöscht) oder genau einem Profil (V4.4). |

`auth_users` steht für die Tabelle `auth.users` des Login-Dienstes von Supabase. Sie wird nicht von uns angelegt; dort liegen E-Mail und Passwort (nur als Hashwert). Wir speichern nur die Verbindung über die ID.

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

`sample_output` übernimmt die Beispielausgabe aus `app.js` (Liste `X`). Bei Bundles fehlt `sample_output`, weil ihr Inhalt in `bundle_items` steht (nicht doppelt speichern).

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

Beide Spalten verweisen auf dieselbe Tabelle `products` (Bundles sind selbst Produkte). Der Satz „muss `type = bundle` sein“ lässt sich nicht mit einer einfachen Prüfregel ausdrücken, weil er eine andere Tabelle befragt. Er wird darum mit einem **Trigger** geprüft (eine kleine Funktion, die vor jedem Einfügen und Ändern läuft und den Vorgang bei einem Verstoß abbricht).

### 3.7 `profiles` (Kundenprofile)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | uuid | **Primärschlüssel** und **Fremdschlüssel** → `auth.users.id` (1 : 1); wird mitgelöscht, wenn das Login-Konto gelöscht wird | `3f8c2b1e-7a4d-4c9e-9b2f-5d6e8a1c0f47` |
| first_name | text | optional; 1 bis 40 Zeichen, keine Steuerzeichen (Tab, Zeilenumbruch); aus den Registrierungsangaben | `Mia` |
| last_name | text | optional; 1 bis 40 Zeichen, keine Steuerzeichen; aus den Registrierungsangaben | `Beispiel` |
| company | text | optional; beim Registrieren leer, in „Mein Konto“ nachgetragen | `Beispiel GmbH` |
| street | text | optional; beim Registrieren leer, in „Mein Konto“ nachgetragen | `Musterweg 1` |
| postal_code | text | optional; **wenn eingetragen**, genau fünf Ziffern | `01099` |
| city | text | optional; beim Registrieren leer, in „Mein Konto“ nachgetragen | `Dresden` |
| role | text | Pflicht; nur `kunde` oder `admin`; Standard `kunde`; wird **nur im SQL Editor** vergeben, nie über die Website | `kunde` |
| created_at | timestamptz | Standard: jetzt | `2026-11-28 09:15+01` |

**Wie ein Profil entsteht:** Bei der Registrierung legt Supabase eine Zeile in `auth.users` an. Ein Trigger (`on_auth_user_created`) legt sofort das passende Profil mit derselben ID an. Vor- und Nachname kommen aus den Registrierungsangaben (Felder `first_name` und `last_name`). Der Trigger bereinigt sie: Tabs, Zeilenumbrüche und mehrfache Leerzeichen werden zu einem Leerzeichen, Leerraum am Rand fällt weg. Fehlt ein Name (oder bleibt nach dem Bereinigen nichts übrig), bleibt das Feld leer; zu lange Namen werden auf 40 Zeichen gekürzt. So scheitert keine Registrierung am Trigger.

**Anzeige im Shop (umgesetzt in V3.3, Seite `konto.html`):** Name, Firma und Adresse stammen von den Kunden selbst. Im Frontend werden sie darum nur als Text eingesetzt (`textContent`, Formularfeld-`value` oder `esc()` aus `js/app.js`), nie ungeprüft als HTML (Schutz vor eingeschleustem Code, „Cross-Site-Scripting“). Die Adresse (Firma, Straße, PLZ, Ort) ist zunächst leer und wird in „Mein Konto“ nachgetragen. Die **E-Mail** zeigt „Mein Konto“ aus der Anmeldung (Sitzung des Login-Dienstes), nicht aus `profiles`.

**Eingaben in „Mein Konto“:** Die Website prüft vorab dieselben Grenzen wie die Datenbank (Namen 1–40 Zeichen ohne Steuerzeichen, Firma und Straße höchstens 100, Ort höchstens 60, PLZ genau 5 Ziffern oder leer). Leere Felder werden als `null` gespeichert, weil die Prüfregeln sonst mindestens 1 Zeichen verlangen. Nach dem Speichern prüft die Website, ob **genau eine Zeile** geändert wurde; sonst meldet sie, dass nichts gespeichert wurde.

**Warum optional?** Vorher waren Name und Adresse Pflicht. Beim Registrieren gibt es aber noch keine Adresse, und ein Pflichtfeld würde die Registrierung blockieren. Ob für eine Bestellung eine vollständige Adresse nötig ist, prüft später die Bestellfunktion (siehe offene Fragen).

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
| customer_id | uuid | **optional (V3.5)**; Fremdschlüssel → profiles.id, Löschen verhindert; leer bei Gastbestellung | `7b1d…` (Jonas Muster) |
| coupon_code | text | optional; Fremdschlüssel → coupons.code, beim Löschen leeren | `DEMO10` |
| status | text | Pflicht; nur `eingegangen`, `bereitgestellt`, `storniert`; Standard `eingegangen` | `eingegangen` |
| subtotal_cents | integer | Pflicht, mindestens 0; Zwischensumme zum Bestellzeitpunkt | `1800` |
| discount_cents | integer | Pflicht, mindestens 0, Standard 0; Rabatt zum Bestellzeitpunkt | `180` |
| total_cents | integer | Pflicht; Prüfregel: Zwischensumme minus Rabatt | `1620` |
| vat_rate_percent | integer | Pflicht, Standard 19; Steuersatz zum Bestellzeitpunkt | `19` |
| vat_cents | integer | Pflicht, mindestens 0; enthaltene MwSt zum Bestellzeitpunkt | `259` |
| created_at | timestamptz | Standard: jetzt | `2026-11-29 14:30+01` |
| billing_first_name, billing_last_name | text | Pflicht für neue Bestellungen (V3.5); 2 bis 40 Zeichen, keine Steuerzeichen | `Max`, `Muster` |
| billing_email | text | Pflicht; gültige Form, höchstens 254 Zeichen, klein geschrieben | `max@beispiel.de` |
| billing_company | text | optional; höchstens 60 Zeichen | `Beispiel GmbH` |
| billing_street | text | Pflicht; 3 bis 60 Zeichen | `Musterweg 1` |
| billing_postal_code | text | Pflicht; genau 5 Ziffern | `01099` |
| billing_city | text | Pflicht; 2 bis 40 Zeichen | `Dresden` |
| payment_method | text | Pflicht; nur `rechnung`, `karte`, `wallet`, `frei` (bei 0 €) – **nie** Kartendaten | `rechnung` |

**Rechnungsadresse als Beleg (V3.5, offene Frage 2 gelöst):** Name, E-Mail und Adresse stehen in der Bestellung selbst, so wie zum Bestellzeitpunkt eingegeben. Zieht ein Kunde um, bleiben alte Bestellungen richtig. Gäste haben kein Profil; ihre Angaben gibt es nur in der Bestellung. Die Prüfregeln gelten für alle neuen Bestellungen (`not valid`: ältere Zeilen würden nicht nachträglich geprüft; es gab keine).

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

### 3.11 `events` (Ereignisse für die Statistik, V3.6, Tag 49)

Grundlage: `implementierungsplan.md`. Gespeichert wird **nur nach Einwilligung** im Banner. Kein Bezug zu `profiles` oder Bestellungen per Fremdschlüssel: Statistik bleibt von Konten getrennt.

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| created_at | timestamptz | setzt **immer** der Server (Trigger), nie der Browser | `2026-12-04 10:00+01` |
| session_id | uuid | Pflicht; zufällige Sitzungsnummer, neu nach 30 Minuten ohne Aktivität | `3c1e…` |
| event_name | text | Pflicht; nur `page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout` (V3.7, Bonus), `purchase` | `add_to_cart` |
| page_path | text | Pflicht; nur der Pfad (beginnt mit `/`), ohne `?…` und `#…`, höchstens 200 Zeichen | `/produkte/inbox.html` |
| item_id | text | optional; Produkt-ID (klein, Ziffern, Bindestrich), kein Fremdschlüssel | `inbox` |
| quantity | integer | optional; 0 bis 100 (Plätze bzw. Positionen) | `2` |
| value_cents | integer | optional; 0 bis 10.000.000 | `1200` |
| transaction_id | text | optional; Bestellnummer (Großbuchstaben, Ziffern, Bindestrich) | `AIMN-1007` |
| coupon_used | boolean | optional; nur bei `purchase` | `true` |
| experiment | text | optional (V3.10, Tag 51); Name des A/B-Tests (klein, Ziffern, Bindestrich, höchstens 40 Zeichen); nur zusammen mit `variant` | `lieferhinweis-1` |
| variant | text | optional (V3.10, Tag 51); nur `A` oder `B`; nur zusammen mit `experiment` | `B` |

**Nie gespeichert:** Name, E-Mail, Konto-ID, Eingaben, Suchbegriffe, IP-Adresse, Gerätemerkmale. **Speicherdauer:** 30 Tage (täglicher Löschauftrag mit `pg_cron`, zusätzlich Knopf in der Verwaltung). **Schutz:** höchstens 60 Ereignisse je Sitzung und Minute.

### 3.12 `chat_log` (Chat-Protokoll, V4.0, Tag 53)

Grundlage: `chatbotregeln.md`, umgesetzt in `supabase/chat.sql`. Ein Eintrag je Antwort der Supabase-Funktion `chat`. Kein Fremdschlüssel zu Konten oder Bestellungen: Der Chat kennt niemanden.

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| created_at | timestamptz | setzt der Server | `2026-12-09 14:00+01` |
| conversation_id | uuid | Pflicht; zufällige Gesprächs-ID, nur im Arbeitsspeicher des Browsers | `9a2f…` |
| status | text | Pflicht; nur `ok`, `gekuerzt` (Antwort an der Längengrenze), `abgelehnt` (Claude lehnt ab), `zu_lang` (Frage über 500 Zeichen), `fehler` | `ok` |
| question | text | optional; letzte Frage, höchstens 500 Zeichen, **E-Mail und Telefon ersetzt** (`[E-Mail]`, `[Telefon]`) | `Gibt es Versandkosten?` |
| answer | text | optional; Antwort, höchstens 2000 Zeichen, E-Mail und Telefon ersetzt | `Nein, die Lieferung ist digital …` |
| model | text | Modell-ID | `claude-haiku-5-5` |
| input_tokens, output_tokens | integer | ab 0 | `1850`, `62` |
| cost_usd | numeric(12,8) | Kosten in US-Dollar (Haiku 5.5: 0,10 $ je 1 Mio. Eingabe-, 0,50 $ je 1 Mio. Ausgabe-Tokens) | `0.00021600` |
| duration_ms | integer | Antwortzeit der Funktion in Millisekunden | `1430` |
| aktion | text | Pflicht (V4.1, `anfragen.sql`); nur `keine` oder `kontaktformular`; Standard `keine`. Daran prüft die Funktion, ob das Kontaktformular angeboten wurde | `kontaktformular` |
| art | text | Pflicht (V4.3, `chatkosten.sql`); nur `chat` (Antwort im Chatfenster) oder `vorschlag` (Antwortvorschlag in der Verwaltung); Standard `chat`. Bei `vorschlag` sind `question` und `answer` leer, `conversation_id` ist eine eigene zufällige Nummer je Vorschlag | `vorschlag` |

**Nie gespeichert:** Name, Konto-ID, IP-Adresse, Gerätemerkmale. **Speicherdauer:** 30 Tage (täglicher `pg_cron`-Auftrag `aimn-chat-30-tage`, Funktion `purge_old_chat_log()`). **Lesen:** Fragen und Antworten nur im Supabase-Dashboard (Rolle `postgres`). Seit V4.2 (`chatkosten.sql`) liest der Admin in der Verwaltung (Reiter „Chatbot“) **nur die Zahlenspalten** (alle außer `question` und `answer`, Spaltenrecht plus RLS mit `is_admin()`), ausgewertet von `chat_kosten()`: Kosten, Kosten je Gespräch, Tokens und Fehler für heute und den laufenden Monat (deutsche Zeit). **Schutz:** höchstens 30 Antworten je Minute und 1000 je Tag für den ganzen Shop.

### 3.13 `anfragen` (Kontaktanfragen aus dem Chat, V4.1, Tag 53 Teil B)

Grundlage: `chatbotregeln.md` (Abschnitt 5), umgesetzt in `supabase/anfragen.sql`. Ein Eintrag je abgeschicktem Kontaktformular. Kein Fremdschlüssel zu Konten oder Bestellungen; `conversation_id` verweist lose auf `chat_log` (kein Fremdschlüssel, weil `chat_log` nach 30 Tagen gelöscht wird).

| Spalte | Datentyp | Regel | Beispiel (erfunden) |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| created_at | timestamptz | setzt der Server | `2026-12-10 15:20+01` |
| conversation_id | uuid | optional; Gesprächsnummer aus dem Chat | `9a2f…` |
| name | text | Pflicht, 1 bis 100 Zeichen | `Mia Muster` |
| email | text | Pflicht, gültiges Format, höchstens 254 Zeichen | `mia.muster@beispiel.example` |
| anliegen | text | Pflicht, 1 bis 1000 Zeichen | `Meine Bestellung ist nicht angekommen.` |
| datenschutz_gelesen_at | timestamptz | Pflicht; Zeitpunkt des Häkchens „Datenschutzhinweise gelesen“ (keine Einwilligung) | `2026-12-10 15:20+01` |
| status | text | Pflicht; nur `offen`, `in_bearbeitung`, `erledigt`; Standard `offen` | `offen` |
| erledigt_at | timestamptz | setzt die Datenbank (Trigger), sobald der Status `erledigt` wird; leer bei allen anderen Status | – |

**Nie gespeichert:** IP-Adresse, Konto-ID, Gerätemerkmale. **Name und E-Mail nie an Anthropic;** `anliegen` nur, wenn ein Admin „Antwort vorschlagen“ klickt, mit ersetzten E-Mail-Adressen und Telefonnummern, und nur für Anfragen ab dem Stichtag (V4.3, `chatbotregeln.md` Abschnitt 7). **Speicherdauer:** bis zur Erledigung, danach 90 Tage (täglicher `pg_cron`-Auftrag `aimn-anfragen-90-tage`, Funktion `purge_erledigte_anfragen()`). **Schutz:** nur nach einem Formular-Angebot im selben Gespräch (letzte Stunde), höchstens 2 je Gespräch und 20 je Stunde für den ganzen Shop.

### 3.14 `faq` (Häufige Fragen, V4.4, Tag 56)

Umgesetzt in `supabase/cms.sql`. Angezeigt auf `faq.html` und als Wissen für den Chat-Assistenten (nur veröffentlichte).

| Spalte | Datentyp | Regel | Beispiel (erfunden) |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| frage | text | Pflicht, 1 bis 200 Zeichen | `Gibt es Versandkosten?` |
| antwort | text | Pflicht, 1 bis 2000 Zeichen; Zeilenumbrüche erlaubt, **kein HTML** (wird nur als Text angezeigt) | `Nein. Alle Werkzeuge werden digital geliefert.` |
| sort_order | integer | Pflicht, 0 bis 9999, Standard 100; kleinere Zahl steht weiter oben | `10` |
| status | text | Pflicht; nur `entwurf` oder `veroeffentlicht`; Standard `entwurf` | `veroeffentlicht` |
| created_at | timestamptz | setzt die Datenbank, nicht änderbar | `2026-12-14 10:00+01` |
| updated_at | timestamptz | setzt die Datenbank (Trigger) bei jeder Änderung | `2026-12-14 10:05+01` |

### 3.15 `aktionsbanner` (Hinweisleiste oben auf jeder Seite, V4.4)

Umgesetzt in `supabase/cms.sql`. Sichtbar ist **höchstens ein** Banner: der veröffentlichte, gerade gültige mit dem spätesten `sichtbar_von`. Nicht in der Verwaltung.

| Spalte | Datentyp | Regel | Beispiel (erfunden) |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| text | text | Pflicht, 1 bis 160 Zeichen, eine Zeile, ohne `<` und `>` (Prüfregel, kein HTML) | `Neu im Store: Sammlungen nach Aufgabe.` |
| link | text | optional; **nur interne Ziele**: `#abschnitt` oder `seite.html` / `ordner/seite.html` mit optionalem `#abschnitt` (Kleinbuchstaben, Ziffern, `-`, `_`, `/`). Keine Adressen mit `http`, `javascript:` oder `..` (Prüfregel) | `index.html#sammlungen` |
| sichtbar_von | timestamptz | Pflicht | `2026-12-15 00:00+01` |
| sichtbar_bis | timestamptz | Pflicht, später als `sichtbar_von` | `2027-01-15 00:00+01` |
| status | text | wie bei `faq` | `veroeffentlicht` |
| created_at, updated_at | timestamptz | wie bei `faq` | – |

**Inhaltsregel** (nicht technisch prüfbar, steht als Hinweis in der Verwaltung): nur wahre Angaben, keine Dringlichkeit, kein Zeitdruck, keine Knappheit, keine Bewertungen (siehe `CLAUDE.md`).

### 3.16 `seitentexte` (Texte ganzer Seiten, V4.4)

Umgesetzt in `supabase/cms.sql`. Je Seite eine Zeile; die Seite braucht eine eigene HTML-Datei mit `data-seite="<seite>"` (bisher nur `ueber-uns.html`).

| Spalte | Datentyp | Regel | Beispiel (erfunden) |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| seite | text | Pflicht, **eindeutig**, nur `a-z`, `0-9`, `-`, höchstens 40 Zeichen | `ueber-uns` |
| ueberschrift | text | Pflicht, 1 bis 120 Zeichen | `Über uns` |
| text | text | Pflicht, 1 bis 5000 Zeichen; Absätze durch Leerzeilen, kein HTML | `Der AIMN Tool Store ist ein Übungsprojekt …` |
| status | text | wie bei `faq` | `entwurf` |
| created_at, updated_at | timestamptz | wie bei `faq` | – |

### 3.17 `cms_verlauf` (wer hat wann was geändert, V4.4)

Umgesetzt in `supabase/cms.sql`. Eine Zeile je Anlegen, Ändern oder Löschen in `faq`, `aktionsbanner` oder `seitentexte`. **Nur ein Trigger der Datenbank schreibt** (`cms_verlauf_schreiben()`, `security definer`); niemand hat ein Schreibrecht, auch der Admin nicht. Darum kann der Browser weder „wer“ noch „wann“ fälschen.

| Spalte | Datentyp | Regel | Beispiel (erfunden) |
|---|---|---|---|
| id | bigint | **Primärschlüssel**, fortlaufend | `1` |
| geaendert_at | timestamptz | setzt die Datenbank | `2026-12-14 10:05+01` |
| geaendert_von | uuid | **Fremdschlüssel** → `profiles.id`, aus `auth.uid()`; leer bei Änderungen im Supabase-Dashboard; wird beim Löschen des Kontos geleert | `3f1c…` |
| tabelle | text | Pflicht; nur `faq`, `aktionsbanner`, `seitentexte` | `faq` |
| datensatz_id | bigint | Pflicht; ID der geänderten Zeile (kein Fremdschlüssel, damit der Verlauf nach dem Löschen bleibt) | `1` |
| aktion | text | Pflicht; nur `angelegt`, `geaendert`, `geloescht` | `geaendert` |
| vorher | jsonb | ganze Zeile vor der Änderung (leer bei `angelegt`) | `{"frage": "…", "status": "entwurf", …}` |
| nachher | jsonb | ganze Zeile nach der Änderung (leer bei `geloescht`) | `{"frage": "…", "status": "veroeffentlicht", …}` |

**Personenbezug:** nur die Konto-ID des Admins (Beschäftigtendaten, keine Besucher). Die Inhaltstabellen selbst enthalten **keine** Konto-ID, weil Besucher veröffentlichte Zeilen ganz lesen dürfen. **Lesen:** nur Admins (RLS mit `is_admin()`). **Speicherdauer:** 12 Monate (täglicher `pg_cron`-Auftrag `aimn-cms-verlauf-12-monate`, Funktion `purge_old_cms_verlauf()`).

## 4. Schlüssel und Beziehungen auf einen Blick

| Verweisende Tabelle (Fremdschlüssel) | → Tabelle | Art | Beim Löschen des Elternteils |
|---|---|---|---|
| products.vendor_id | vendors | 1 : n | verhindert |
| product_features.product_id | products | 1 : n | mitgelöscht |
| product_environments.product_id | products | n : m (mit environments) | mitgelöscht |
| product_environments.environment_id | environments | n : m (mit products) | verhindert |
| bundle_items.bundle_id | products | n : m (Bundle ↔ Produkt) | mitgelöscht |
| bundle_items.product_id | products | n : m | verhindert |
| orders.customer_id | profiles | 1 : n (optional, Gast = leer) | verhindert |
| orders.coupon_code | coupons | 1 : n (optional) | Feld wird geleert |
| order_items.order_id | orders | 1 : n | mitgelöscht |
| order_items.product_id | products | 1 : n | verhindert |
| profiles.id | Login-Dienst (`auth.users.id`) | 1 : 1 | mitgelöscht |
| cms_verlauf.geaendert_von | profiles | 1 : n (optional) | Feld wird geleert |

Die Kaskade läuft nur in **eine** Richtung: von Eltern zu Kindern, nie zurück. Kunden und Produkte mit Bestellungen lassen sich nicht löschen; Produkte nimmt man mit `active = false` aus dem Shop. Folge für Login-Konten: Wer Bestellungen hat, kann sein Konto nicht löschen, weil das Profil mitgelöscht würde und die Bestellungen das verhindern (siehe offene Fragen).

## 5. Prüfung der Normalformen (vier Prüffragen)

| Prüffrage | Ergebnis | Maßnahme |
|---|---|---|
| 1. Steht in einer Zelle mehr als ein Wert? | Im Code: `env` (Liste), `feat` (Liste), Bundle-Inhalt (Liste), Name + Adresse zusammengesetzt | Eigene Tabellen `product_environments`, `product_features`, `bundle_items`; Name und Adresse in einzelne Spalten. Ausnahme: technische Daten in `products.details` (werden nur angezeigt, nicht gefiltert oder verknüpft) |
| 2. Steht dieselbe Angabe in mehreren Zeilen? | Anbietername bei jedem Produkt | Tabelle `vendors` |
| 3. Hängt eine Spalte nur an einem Teil des Schlüssels? | Nein: in `order_items` hängen Menge, Preis und Preismodell an Bestellung **und** Produkt | – |
| 4. Hängt eine Spalte an einer anderen Spalte statt am Schlüssel? | Gesamtsumme und MwSt wären ausrechenbar | Bewusst gespeichert (Beleg), durch Prüfregel `total = subtotal − discount` abgesichert |

**Bewusste Ausnahmen (Denormalisierung):** `order_items.unit_price_cents`, `order_items.price_model` und die Summen in `orders` halten fest, was **beim Kauf** galt. `products.details` (jsonb) bündelt Beispielausgaben und technische Daten der Produktseite (Einrichtungszeit, Einrichtungsschritte, Berechtigungen, Sprache), weil sie nur angezeigt werden.

## 6. Rollen-Matrix: Wer darf was?

Umgesetzt in `supabase/schema.sql`. Der Datenbank-Schlüssel (anon key) steht öffentlich im Code, **geschützt wird nur durch Regeln in der Datenbank**. Dafür gibt es zwei Stufen:

1. **Rechte (`grant`):** Welche Rolle darf eine Tabelle überhaupt lesen oder ändern? Neue Supabase-Projekte geben nichts automatisch frei, darum werden alle Rechte ausdrücklich vergeben. Fehlt ein Recht, kommt die Fehlermeldung `permission denied` (Fehlercode 42501).
2. **Zeilenregeln (Row Level Security, RLS):** Welche **Zeilen** darf die Rolle sehen oder ändern? RLS ist auf **allen** Tabellen eingeschaltet. Passt keine Zeile zur Regel, kommen 0 Zeilen zurück (kein Fehler).

Rollen bei Supabase: `anon` = Besucher ohne Login, `authenticated` = angemeldet (Kunde oder Admin). Ob jemand Admin ist, prüft die Funktion `is_admin()`: Sie schaut in `profiles.role` nach. Sie läuft mit festem `search_path` (damit niemand eine gleichnamige Tabelle unterschieben kann) und darf von `anon` und `authenticated` aufgerufen werden, weil die Regeln sie auch für Besucher prüfen (für Besucher ergibt sie immer „nein“).

| Tabelle | Besucher ohne Login | Kunde | Admin |
|---|---|---|---|
| products | aktive lesen | aktive lesen | alle lesen, anlegen, ändern (nicht löschen, sondern `active = false`) |
| vendors, environments | lesen, wenn zu einem aktiven Produkt gehörig | ebenso | alle lesen, anlegen, ändern |
| product_features, product_environments, bundle_items | lesen (zu aktiven Produkten) | ebenso | alle lesen, anlegen, ändern, löschen (Listen pflegen) |
| coupons | – | – | lesen, anlegen, ändern |
| profiles | – | eigenes lesen; ändern nur Name, Firma, Adresse, **nie die Rolle** | alle lesen |
| Konten (V3.9, Login-Dienst) | – | eigenes Passwort neu setzen (Link per E-Mail) | über `admin_list_users()` Anmelde-E-Mail, Registrierung, letzte Anmeldung sehen; Passwort-Link anstoßen; Kundenkonto über `admin_delete_user()` löschen. **Passwörter nie lesbar** (nur Hashwert). Admin-Konten und eigenes Konto geschützt. |
| orders | **nur über `place_order()`** anlegen (Gast), nicht lesen | eigene lesen; anlegen nur über `place_order()` | alle lesen inkl. Positionen und Rechnungsdaten („Details“), **nur Status** ändern; **bestellt nicht selbst** (V3.8) |
| order_items | – (entstehen nur in `place_order()`) | Positionen eigener Bestellungen lesen | alle lesen |
| events (V3.6) | nur **eintragen** (erlaubte Spalten), nicht lesen | nur **eintragen**, nicht lesen | lesen, löschen; **wird selbst nicht gezählt** (Eintragen abgelehnt) |
| chat_log (V4.0, V4.2) | – (schreibt nur die Funktion `chat` als `service_role`) | – (RLS: keine Zeile) | nur die **Zahlenspalten** lesen, ohne Fragen und Antworten (Reiter „Chatbot“, `chat_kosten()`); Texte nur im Supabase-Dashboard |
| anfragen (V4.1) | – (Kontaktformular geht an die Funktion `chat`, die als `service_role` einträgt) | – (RLS: keine Zeile) | lesen, **nur Status** ändern, löschen (Verwaltung, Abschnitt „Anfragen aus dem Chat“) |
| faq, seitentexte (V4.4) | nur `veroeffentlicht` lesen | ebenso | alle lesen (auch Entwürfe), anlegen, ändern, veröffentlichen, löschen (Reiter „Inhalte“) |
| aktionsbanner (V4.4) | nur `veroeffentlicht` **und** `sichtbar_von` ≤ jetzt < `sichtbar_bis` lesen | ebenso | wie `faq` |
| cms_verlauf (V4.4) | – | – (RLS: keine Zeile) | nur lesen; schreiben nur der Trigger, niemand ändert oder löscht (außer der 12-Monats-Auftrag) |

- **Rolle vergeben:** nur im Supabase SQL Editor, z. B. `update public.profiles set role = 'admin' where id = '<uuid>';` Über die Website ist das unmöglich, weil Angemeldete kein Änderungsrecht auf die Spalte `role` haben.
- **Profile anlegen:** nur der Trigger bei der Registrierung, niemand über die Website.
- **Gutscheine:** sieht nur der Admin. `DEMO10` prüft beim Bestellen die Server-Funktion `place_order()` (V3.5).
- **Bestellungen anlegen** geht nur über die Funktion `place_order()` (V3.5, Abschnitt 6.3). Direktes `insert` auf `orders`/`order_items` hat niemand.
- **Anonyme Anmeldung** (Supabase: Authentication > Sign In / Providers > User Signups) bleibt **ausgeschaltet**. Sonst bekämen anonyme Konten die Rolle `authenticated` und ein leeres Profil (ohne zusätzliche Rechte, aber unnötige Datensätze).

### 6.1 Sicherheitsprüfung vor dem ersten Lauf (02.12.2026)

`schema.sql` und `seed.sql` wurden aus Angreifersicht durchgesehen (noch nicht in Supabase ausgeführt). Ergebnis: Besucher kommen nicht an Profile, Bestellungen oder Gutscheine (Fehler 42501); Kunden können sich nicht zum Admin machen und keine fremden Profile oder Preise ändern; Trigger-Funktionen sind über die API nicht aufrufbar; die Registrierung scheitert nicht an Namen; beide Dateien löschen keine Daten.

**Bewusste Entscheidung – nicht behoben:**

| Befund | Warum nicht behoben |
|---|---|
| `create table if not exists` übernimmt eine schon vorhandene Tabelle ohne unsere Prüfregeln; ältere Regeln (Policies) mit anderen Namen blieben aktiv und würden mit unseren ODER-verknüpft. | Das Supabase-Projekt ist **neu und leer**; es gibt keine alten Tabellen oder Regeln. Wird das SQL später in einem Projekt mit Vorlagen-Tabellen (z. B. `profiles` aus einer Supabase-Vorlage) ausgeführt, muss dieser Punkt neu bewertet werden. |
| `schema.sql` hat kein ausdrückliches `begin; … commit;`. | Der Supabase SQL Editor führt die Datei in **einem Durchgang** aus; bricht etwas ab, bleibt alles wie vorher. |

**Behoben:** Namen mit Tabs oder Zeilenumbrüchen werden beim Registrieren bereinigt und durch eine Prüfregel verhindert; im Seed-Kopf steht, dass der Seed nur zum Erstbefüllen gedacht ist (er würde vom Admin gelöschte Merkmale, Zuordnungen und Bundle-Inhalte wieder anlegen und bricht bei Konflikten mit vom Admin vergebenen Werten ab, ohne etwas zu ändern).

### 6.2 Admin-Seite `admin.html` (V3.4)

Die Seite nutzt **nur die vorhandenen Rechte und Regeln** aus Abschnitt 6; Tabellen, Spalten und SQL bleiben unverändert.

| Bereich | Was die Seite zeigt | Was sie ändert |
|---|---|---|
| Produkte | **alle** Zeilen aus `products` (auch inaktive), Reihenfolge `sort_order`: Name, ID, Preis (`price_cents` in Euro, „Kostenlos“ bzw. „/ Monat“ bei Abo) | nur `active` (Schalter „im Shop“); kein Anlegen, kein Löschen, keine Preisänderung |
| Kundenkonten | **alle** Zeilen aus `profiles`: Vorname, Nachname, Ort, Rolle | nichts (nur lesen); die Rolle ist über die Website ohnehin nicht änderbar (kein Grant auf `role`) |

- **Admin-Prüfung über die Datenbank:** Die Seite ruft zuerst `is_admin()` auf (prüft `profiles.role` der angemeldeten Person). Nur bei `true` lädt sie Produkte und Profile. Ohne Anmeldung, für Kunden und bei Fehlern zeigt sie nur „Kein Zugriff“ und lädt keine Admin-Daten.
- **Der eigentliche Schutz ist RLS**, nicht die Seite: Selbst mit verändertem JavaScript bekommt ein Kunde nur aktive Produkte und sein eigenes Profil und kann `active` nicht ändern (0 Zeilen). `noindex` hält die Seite nur aus Suchmaschinen heraus und ist **kein** Zugriffsschutz; die Seite steht nicht im Menü.
- **Speichern prüfen:** Nach dem Umschalten muss **genau eine Zeile** zurückkommen; sonst wird der Schalter zurückgesetzt und eine deutsche Fehlermeldung angezeigt.
- **Anzeige:** Alle Werte aus der Datenbank werden nur als Text eingesetzt (`textContent`), nie als HTML. Die E-Mail wird nicht angezeigt (sie liegt im Login-Dienst, nicht in `profiles`).
- **Folge im Shop:** Ein Produkt mit `active = false` verschwindet aus Katalog und Suche; seine Produktseite zeigt „derzeit nicht erhältlich“.
- Der öffentliche Katalog (nur aktive Produkte) wird wie auf jeder Seite für den Warenkorb im Kopf geladen; das sind dieselben Daten, die jeder Besucher sieht.

### 6.3 Bestellung auch als Gast (V3.5, Bonus)

Umgesetzt in `supabase/bestellung.sql`; Website: Abschnitt „Bestellung speichern“ in `js/app.js`.

| Frage aus der Aufgabe | Antwort |
|---|---|
| Was ändert sich im Datenmodell? | `orders.customer_id` wird optional (Gast). Neue Spalten `billing_*` und `payment_method` halten Rechnungsadresse und Zahlungsart wie auf einem Beleg fest (Abschnitt 3.9). |
| Was ändert sich bei den Rechten? | Besucher und Kunden bekommen **kein** `insert` auf `orders`/`order_items`. Sie dürfen nur die Funktion `place_order()` ausführen (`security definer`, fester `search_path`). Lesen bleibt: Kunden eigene, Admin alle, Gäste keine. |
| Woher kommen Preise und Summen? | Nur aus der Datenbank: Die Funktion liest `price_cents` und `price_model` aus `products` (nur aktive), prüft den Gutschein in `coupons`, rechnet Rabatt (kaufmännisch gerundet), Gesamt und enthaltene MwSt. (19 %) in Cent, genau wie die Website. Der Browser schickt nur Produkt-ID und Menge; ein mitgeschickter Preis wird ignoriert. |
| Schutz vor Missbrauch? | Feste Grenzen für alle Eingaben (1–24 Positionen, Menge 1–10, keine doppelten IDs, Adresse wie in der Kasse, Eingaben höchstens 4 KB). Höchstens 20 Bestellungen pro Minute insgesamt und 3 pro E-Mail in 10 Minuten. Fehler kommen als feste Codes (`AIMN_…`), die Website übersetzt sie ins Deutsche und verrät nichts Internes. Kartendaten werden nie gesendet. |
| Angemeldet bestellen? | Dann setzt die Funktion `customer_id = auth.uid()`; die Bestellung erscheint unter „Mein Konto“. |
| Darf der Admin bestellen? | **Nein (V3.8).** Der Admin verwaltet nur. Die Website sperrt „Zur Kasse“ für den Admin, und `place_order()` lehnt ihn zusätzlich ab (`AIMN_ADMIN_NO_ORDER`, Test B11). In der Verwaltung zeigt „Details“ je Bestellung Käufer, E-Mail, Adresse, Positionen, Zahlungsart und Summen. |

Getestet am 04.12.2026 in einer PostgreSQL-16-Testdatenbank mit nachgebautem Supabase-Login (Gast, Kunde, Admin, 15 Angriffs- und Rechentests) und mit `supabase/tests_bestellung_statistik.sql` (B1–B10).

### 6.5 Kontoverwaltung für den Admin (V3.9)

Umgesetzt in `supabase/kontoverwaltung.sql`; Website: Karte „Kundenkonten“ in `admin.html`, Formular „Neues Passwort“ in `konto.html`.

| Frage | Antwort |
|---|---|
| Was sieht der Admin? | Name, Anmelde-E-Mail, Registrierung, letzte Anmeldung, Rolle, Anzahl Bestellungen. Die Funktion `admin_list_users()` (`security definer`, fester `search_path`) liest `auth.users` nur, wenn der Aufrufer Admin ist; sonst `AIMN_NOT_ADMIN`. Besucher dürfen sie gar nicht aufrufen. |
| Und Passwörter? | **Nie.** Der Login-Dienst speichert nur einen Hashwert (Einweg-Fingerabdruck). Niemand kann ein Passwort lesen, auch der Admin nicht (Art. 32 DSGVO). |
| Passwort vergessen? | Der Admin stößt „Passwort-Link senden“ an (`resetPasswordForEmail`). Die Person öffnet den Link, landet auf `konto.html` und setzt selbst ein neues Passwort. Rückleitung nur auf erlaubte Adressen (Supabase: Redirect URLs). Ohne eigenen E-Mail-Server stellt Supabase nur wenige E-Mails pro Stunde zu, nur an Adressen aus dem Supabase-Team. |
| Konto löschen? | `admin_delete_user(id)`: nur Admin, nicht das eigene Konto, keine Admin-Konten. Profil wird mitgelöscht (`on delete cascade`). Bestellungen bleiben als Beleg (Aufbewahrungspflicht § 147 AO, § 257 HGB), `customer_id` wird geleert. Auf der Website erst nach zweitem Klick. |
| Getestet | K1–K6 in `tests_bestellung_statistik.sql` (Gast/Kunde abgewiesen, Admin sieht E-Mails, Admin kann sich nicht selbst löschen, Löschen eines Kunden klappt und wird zurückgerollt). |

### 6.4 Statistik (V3.6, Tag 49)

Umgesetzt in `supabase/statistik.sql`; Website: Abschnitt „Statistik“ in `js/app.js`, Banner aus `buildShell`, Reiter „Statistik“ in `admin.html`, Datenschutzseite `datenschutz.html`. Plan: `implementierungsplan.md`.

- **Zwei Schlösser:** `grant insert (Spaltenliste)` für `anon` und `authenticated`; `select` und `delete` nur für `authenticated`, und RLS lässt dabei nur den Admin durch. Eintragen erlaubt RLS allen **außer dem Admin**.
- **Auswertung:** `analytics_summary(p_days)` rechnet Sitzungen, Quoten, Trichter, Top-Produkte und Sitzungen pro Tag in der Datenbank (`security invoker`, also mit RLS; für Nicht-Admins Fehler `AIMN_NOT_ADMIN`). Einzelereignisse verlassen die Datenbank dafür nicht.
- **Löschen:** `purge_old_events()` (älter als 30 Tage; täglicher `pg_cron`-Auftrag `aimn-events-30-tage`) und `clear_events()` (Testdaten), beide nur für den Admin.
- **Einwilligung:** Die Datenbank kann sie nicht sehen; die Website sendet nur nach „Annehmen“ (gilt 12 Monate). Vorher wird auch keine Sitzungsnummer gespeichert.

### 6.6 A/B-Test (V3.10, Tag 51)

Umgesetzt in `supabase/abtest.sql` (nach `statistik.sql` ausführen); Website: Abschnitt „A/B-Test“ in `js/app.js`, Karte „A/B-Test“ im Reiter „Statistik“ von `admin.html`. Konzept: `ab-test-konzept.md`.

- **Spalten:** `experiment` und `variant` in `events` (Abschnitt 3.11). Beide leer oder beide gefüllt; `variant` nur `A` oder `B`. Keine neue Tabelle, keine Personendaten.
- **Rechte:** `anon` und `authenticated` dürfen die zwei Spalten mit eintragen; Lesen weiter nur der Admin (RLS aus `statistik.sql`). Weil `statistik.sql` die Rechte neu setzt, nach jeder erneuten Ausführung auch `abtest.sql` ausführen.
- **Auswertung:** `ab_test_summary(p_experiment)` (`security invoker`, nur Admin, sonst `AIMN_NOT_ADMIN`): je Variante Sitzungen, Produktseiten-Sitzungen (`view_item`), davon mit `add_to_cart` (Hauptkennzahl) und mit `purchase` (Leitplanke); dazu Datenqualität: Sitzungen mit beiden Varianten (werden nicht mitgezählt), Ereignisse ohne Variante im Testzeitraum, doppelte Ereignisse.
- **Speicherdauer:** wie alle Ereignisse 30 Tage. Darum direkt nach Testende auswerten.

### 6.7 Mini-CMS (V4.4, Tag 56)

Umgesetzt in `supabase/cms.sql` (nach allen anderen Dateien; braucht nur `is_admin()` aus `schema.sql`), Tests in `supabase/tests_cms.sql`; Website: Abschnitt „Inhalte“ in `js/app.js`, Reiter „Inhalte“ in `admin.html`, Seiten `faq.html` und `ueber-uns.html`, Aktionsbanner aus `buildShell`; Chat: Funktion `chat` (`chatbotregeln.md` V1.5).

| Frage | Antwort |
|---|---|
| Wer darf ändern? | Nur Admins: `grant insert/update` nur auf die Inhaltsspalten (nie `id`, `created_at`, `updated_at`) und RLS mit `is_admin()` für Anlegen, Ändern, Löschen. Ein Kunde mit verändertem JavaScript bekommt `permission denied` oder 0 Zeilen. |
| Wie bleiben Entwürfe geheim? | RLS beim Lesen: Besucher und Kunden sehen nur `status = 'veroeffentlicht'` (Banner zusätzlich nur im Zeitraum). Das prüft die Datenbank, nicht die Website. |
| Wie kommt der Chat an die FAQ? | Die Funktion `chat` liest `frage` und `antwort` mit dem **Publishable Key** (Rolle `anon`, also nur Veröffentlichtes), höchstens 30 Einträge und 8000 Zeichen, neu geladen höchstens alle 5 Minuten. Kein Secret Key dafür. |
| Schutz vor XSS? | Die Datenbank speichert Text, wie er eingegeben wurde. Die Website setzt ihn nur mit `textContent` ein (Zeilenumbrüche per CSS), nie als HTML. Banner-Links prüft die Datenbank (Prüfregel) **und** der Browser (gleiches Muster) vor dem Setzen. |
| Wer, wann, was? | `cms_verlauf` (Abschnitt 3.17), geschrieben vom Trigger; die Verwaltung zeigt die letzten 20 Änderungen mit Name des Admins (aus `profiles`). `updated_at` setzt ein zweiter Trigger. |
| Statistik? | Keine neuen Ereignisse. `faq.html` und `ueber-uns.html` zählen nur das vorhandene `page_view` (nach Einwilligung). |

## 7. Beispieldaten (erfunden, Summen geprüft)

**Was im Seed steht (`supabase/seed.sql`):** nur Katalogdaten – 9 Anbieter, 4 Umgebungen, 24 Produkte, 72 Merkmale, 32 Umgebungs-Zuordnungen, 6 Bundle-Zeilen und der Gutschein `DEMO10`. **Keine Personen und keine Bestellungen.** Die folgenden Personen und Bestellungen sind ein **Testplan** zum Nachrechnen und zum Ausprobieren der Rechte.

**Testpersonen** (erfunden; Konten legst du selbst über die Registrierung an):

| Person | Rolle | E-Mail (im Login-Dienst) | Adresse |
|---|---|---|---|
| Mia Beispiel | kunde | `deinname+mia@deine-domain.de` | Musterweg 1, 01099 Dresden |
| Jonas Muster | kunde | `deinname+jonas@deine-domain.de` | Beispielstraße 7, 80331 München |
| Admin Beispiel | admin (im SQL Editor gesetzt) | `deinname+admin@deine-domain.de` | Musterweg 2, 01099 Dresden |

**Test-E-Mails:** Nicht `example.org` oder `example.com` verwenden – Supabase lehnt diese Adressen bei der Registrierung ab. Stattdessen das eigene Postfach mit **Plus-Adresse** nutzen (`deinname+mia@…` landet im eigenen Postfach, viele Anbieter unterstützen das). So kommen Bestätigungsmails an, und es werden keine fremden Postfächer angeschrieben. Die echte Adresse gehört **nicht** in diese Datei und nicht ins Repository, darum steht hier nur der Platzhalter.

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
- [x] `profiles.id` mit `auth.users.id` verbunden; Name und Adresse optional, PLZ nur geprüft, wenn eingetragen
- [x] RLS auf allen Tabellen eingeschaltet, Rechte ausdrücklich mit `grant` vergeben (im SQL geschrieben)
- [x] Admin-Prüfung `is_admin()` mit festem `search_path`; Trigger-Funktionen über die API nicht aufrufbar
- [x] SQL darf mehrfach laufen, löscht keine Daten; Seed legt nur fehlende Zeilen an
- [x] Seed ohne Personen und ohne Bestellungen
- [x] Sicherheitsprüfung aus Angreifersicht (Abschnitt 6.1), Entscheidungen festgehalten
- [x] Anonyme Anmeldung im Supabase-Projekt ausgeschaltet (geprüft am 02.12.2026 unter Authentication > Sign In / Providers > User Signups)
- [x] Registrieren, Anmelden und „Mein Konto“ in der Website gebaut (`konto.html`, V3.3; Registrierungsangaben `first_name`, `last_name`)
- [x] Admin-Seite `admin.html` gebaut (V3.4, Abschnitt 6.2): Produkte ein-/ausschalten, Kundenkonten lesen
- [x] Admin-Seite getestet (04.12.2026): ohne Anmeldung und als Kunde „Kein Zugriff“ ohne Admin-Daten, RLS blockiert auch direkte Abfragen; als Admin 24 Produkte und alle Konten, Schalter aus/ein gespeichert, Fehlerfall „keine Zeile geändert“ gemeldet
- [x] `schema.sql` und `seed.sql` im Supabase SQL Editor ausgeführt, zweiter Lauf ohne Fehler (04.12.2026: Rechte, Regeln, Trigger und Daten danach unverändert, Seed fügt nichts doppelt ein; Funktionstexte entsprechen jetzt genau `schema.sql`)
- [x] Registrierung getestet: Profil entsteht (mit Namen, ohne Namen, mit zu langem Namen) – 04.12.2026 über `konto.html`: mit Namen Konto und Profil mit richtigen Namen (Rolle `kunde`); ohne Namen und über 40 Zeichen lehnt das Formular ab, keine Anfrage an Supabase; Datenbank-Seite (leer, zu lang, Steuerzeichen) mit `tests.sql` E1–E3 geprüft. Hinweise: Feld kürzt beim Tippen ohne Meldung auf 40 Zeichen; „Confirm email“ ist in Supabase aus (Konten sofort bestätigt)
- [x] Rechte getestet mit `supabase/tests.sql` (04.12.2026, SQL Editor): A1–A6, B1–B11, C1–C6, D1–D3, E1–E3 alle wie erwartet; Kontrollabfrage danach: nichts dauerhaft geändert
- [x] V3.5/V3.6 lokal geprüft (04.12.2026, PostgreSQL 16 mit nachgebautem Supabase-Login): `bestellung.sql` und `statistik.sql` je zweimal ohne Fehler; `tests_bestellung_statistik.sql` 20 von 20 „ja“
- [x] Website im Testbrowser geprüft (04.12.2026, Supabase simuliert): Banner, Ablehnen/Erlauben gleichwertig, vor dem Ja nichts gespeichert, alle sechs Ereignisse, Widerruf, Gastbestellung ohne Preise aus dem Browser, Verwaltung mit Bestellungen und Statistik, Admin nicht gezählt, 320 px, keine Konsolenfehler
- [x] `bestellung.sql`, `statistik.sql` und `tests_bestellung_statistik.sql` im Supabase SQL Editor ausgeführt (04.12.2026, Tests 20/20; Korrektur: DELETE braucht in Supabase ein WHERE)
- [x] Gastbestellung und Bestellung mit Konto gegen die echte Datenbank getestet (04.12.2026: AIMN-1008/1009 als Gast, AIMN-1010 mit Konto; „Meine Bestellungen“ zeigt nur eigene)
- [x] Statistik-Tests T1–T9 aus `implementierungsplan.md` mit echter Datenbank; Testdaten vor dem Livegang gelöscht (04.12.2026; danach Besuche aus der Kursgruppe)
- [x] V3.7 (Bonus `begin_checkout`) in Supabase eingespielt; `tests_bestellung_statistik.sql` 20/20 in Supabase, 21/21 lokal (04.12.2026)
- [x] V3.10 (A/B-Test) `abtest.sql` im Supabase SQL Editor ausgeführt (07.12.2026): Kontrolle true/true/false/false; als `anon` Variante B eintragen erlaubt, Variante C und Testname ohne Variante abgelehnt (23514), `ab_test_summary` abgelehnt (42501); als Admin liefert `ab_test_summary` ohne Fehler; keine Testzeilen übrig (alle Tests mit `rollback`)
- [ ] V4.4 (Mini-CMS) `cms.sql` im Supabase SQL Editor ausgeführt, zweiter Lauf ohne Fehler, Kontrollabfrage wie erwartet
- [ ] V4.4 `tests_cms.sql` im SQL Editor: alle Zeilen „ja“
- [ ] V4.4 Funktion `chat` neu deployed; Chat beantwortet eine Frage aus einer veröffentlichten FAQ, kennt einen Entwurf nicht
- [x] Supabase Security Advisor (04.12.2026): 0 Fehler. Warnungen bewusst so: `place_order`, `is_admin`, `clear_events`, `purge_old_events` sind absichtlich aufrufbar und prüfen selbst, wer sie nutzt; `rls_auto_enable` stammt von Supabase. „Leaked Password Protection“ gibt es erst im kostenpflichtigen Plan.

## 9. Offene Fragen

1. ~~**Gastbestellung:** Der Shop sagt „Kein Konto nötig“. Das Modell verlangt aber ein Profil (`customer_id` ist Pflicht). Soll die Bestellung künftig ein Konto voraussetzen oder Gastkäufe erlauben?~~ **Erledigt (V3.5):** Gäste bestellen über `place_order()`, `customer_id` bleibt leer.
2. ~~**Rechnungsadresse:** Sie steht im Profil. Zieht ein Kunde um, ändert sich auch die Adresse alter Bestellungen. Soll die Adresse wie ein Beleg **in der Bestellung** festgehalten werden?~~ **Erledigt (V3.5):** Adresse steht als Beleg in der Bestellung (`billing_*`).
3. ~~**Bewertungen:** `rating_avg` und `review_count` sind Demo-Werte. Gibt es später echte Bewertungen, braucht es eine Tabelle `reviews` und die beiden Spalten werden berechnet.~~ **Erledigt (V3.1):** Felder entfernt, keine Bewertungen im Shop.
4. **Abo-Verlängerung:** Abos „fielen monatlich an“, das ist nur simuliert. Ein echtes Abo bräuchte z. B. `subscriptions` mit Laufzeit und Kündigung.
5. ~~**Bundles prüfen:** Dass `bundle_id` ein Produkt vom Typ `bundle` ist, braucht eine Sonderregel (Trigger).~~ **Erledigt (V3.2):** Trigger auf `bundle_items`. Offen bleibt: Ändert der Admin später den Typ eines Bundles in etwas anderes, prüft das niemand (zweiter Trigger auf `products` oder Regel „Typ nicht ändern“?).
6. **Einsatzbereiche:** Bleiben die 7 Bereiche als Textliste mit Prüfregel, oder bekommen sie eine eigene Tabelle `areas`?
7. **Gutschein-Regeln:** Gültigkeitszeitraum und Höchstzahl der Einlösungen fehlen noch.
8. **Plätze:** Gilt `quantity` bei Abos pro Monat, und was bei Einmalkauf (Lizenzen)?
9. ~~**Ereignisse (Tracking):** wird am Donnerstag ergänzt.~~ **Erledigt (V3.6):** Tabelle `events`, Abschnitt 3.11 und 6.4. ~~Login/Rollen~~ **erledigt (V3.2)**, siehe Abschnitt 3.7 und 6.
10. ~~**Bestellung anlegen (Bonus):** Kunden dürfen heute keine Bestellungen anlegen. Geplant ist eine Server-Funktion, die Preise und Preismodell aus `products` übernimmt (nie aus dem Browser), `DEMO10` prüft, die Summen in Cent berechnet und Bestellung samt Positionen in einem Schritt speichert. Muss dafür die Adresse vollständig sein?~~ **Erledigt (V3.5):** `place_order()`, Abschnitt 6.3. Die Adresse muss für die Bestellung vollständig sein (wie in der Kasse).
11. **Konto löschen (DSGVO):** Hat ein Kunde Bestellungen, kann sein Login-Konto nicht gelöscht werden (Profil wird mitgelöscht, Bestellungen verhindern das). Lösung später: Profil anonymisieren statt löschen, Bestellungen wegen Aufbewahrungspflicht behalten?
12. **Entschieden am 11.12.2026: Die E-Mail-Bestätigung bleibt aus** („Confirm email“ in Supabase aus, Konten sofort nutzbar). Grund: Demo-Shop, der eingebaute Maildienst schafft nur 2 Mails pro Stunde. Folge: E-Mail-Adressen werden nicht geprüft, und am Ergebnis der Registrierung ist erkennbar, ob es eine Adresse schon gibt; akzeptiert. `konto.html` und `datenschutz.html` nennen keine Bestätigungsmail mehr. Ursprüngliche Frage: ~~**E-Mail-Bestätigung im Testprojekt:** Bleibt sie eingeschaltet (Bestätigungsmail an die Plus-Adresse) oder wird sie im Testprojekt ausgeschaltet? Der eingebaute Maildienst von Supabase verschickt nur wenige Mails pro Stunde. Die Website kann beides: Ohne Sitzung nach der Registrierung bittet sie um Bestätigung per Mail. Der Bestätigungslink führt nur dann auf `konto.html`, wenn deren Adresse in Supabase unter Authentication > URL Configuration als Redirect URL eingetragen ist.~~
13. **Bildnachweis:** `img/BILDLISTE.md` und `bildnachweis.html` fehlen noch im Projekt; die Alternativtexte in `image_alt` wurden deshalb nur mit den Produktseiten abgeglichen.
14. **„Zuletzt angesehen“ (`aimn-recent`):** wird beim Aufruf einer Produktseite im Browser gespeichert, ohne dass jemand etwas anklickt, und nie gesendet. Reicht das als „unbedingt erforderlich“, oder sollte es nur nach Einwilligung oder per Schalter gespeichert werden?
15. **Grenzen gegen Fluten:** 20 Bestellungen pro Minute, 3 pro E-Mail in 10 Minuten und 60 Ereignisse je Sitzung und Minute sind Schätzwerte für den Demo-Shop. Für einen echten Shop zusätzlich CAPTCHA oder Grenze je IP über eine Edge Function?
16. **Gefälschte Ereignisse:** Weil der Schlüssel öffentlich ist, kann jemand erfundene Ereignisse senden und die Statistik verfälschen. Für den Demo-Shop akzeptiert und in der Verwaltung als Hinweis genannt.
