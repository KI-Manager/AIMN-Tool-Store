# Fremdbibliotheken (lokal, feste Version)

Hier liegen Bibliotheken anderer Anbieter. Sie werden **nicht** von einem CDN geladen,
sondern liegen als Datei im Projekt. Nicht von Hand ändern; für ein Update neue Version
laden, Prüfsumme prüfen und diese Datei anpassen.

## supabase-js 2.119.0

| Angabe | Wert |
|---|---|
| Datei im Projekt | `js/vendor/supabase-2.119.0.js` (aus dem Paket: `dist/umd/supabase.js`) |
| Lizenz | MIT, siehe `js/vendor/supabase-js-LICENSE.txt` (Copyright (c) 2020 Supabase) |
| Quelle | npm-Registry: https://registry.npmjs.org/@supabase/supabase-js/-/supabase-js-2.119.0.tgz |
| Projektseite | https://github.com/supabase/supabase-js |
| Veröffentlicht | 04.11.2026 |
| Abgerufen | 02.12.2026 |
| SHA-512 des Pakets (.tgz) | `sha512-MKP49G6bJbPhvsZDegZ/IXS/ITApPgplDCF5+F65KZ5kIArS5Y90WFxwvWYALx2bsxdrSuHvkCiXHYr3dU8+sw==` (stimmt mit `dist.integrity` der npm-Registry überein) |
| SHA-1 des Pakets (.tgz) | `ac8d844b46fa0b68ae2b0400950b3a2de52b1a62` (stimmt mit `dist.shasum` überein) |
| SHA-256 von `supabase-2.119.0.js` | `a867edbcfb029370aeec7223dd6180b560b621fbe3bc64c6584fb0369d1b7bce` |

Die Datei stellt im Browser die globale Variable `supabase` bereit (`supabase.createClient`).
Sie enthält kein `eval` und kein `new Function` und läuft daher mit der Content-Security-Policy
`script-src 'self'`.

Prüfen, ob die Datei unverändert ist (Git Bash):

```
sha256sum js/vendor/supabase-2.119.0.js
```
