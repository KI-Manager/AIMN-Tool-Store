/* Zugang zur Datenbank (Supabase) für die Website.
   Hier stehen NUR die Project URL und der Publishable Key (beginnt mit "sb_publishable_").
   Beide sind öffentlich: Jeder Besucher kann sie im Browser sehen. Was sie dürfen, regeln
   die Rechte (grant) und Row Level Security in supabase/schema.sql.
   NIE hier eintragen: Secret Key (sb_secret_…) oder Datenbank-Passwort. Die gehören weder in
   die Website noch in eine .env-Datei, noch ins Repository, noch in einen Chat.
   Wird die URL geändert, muss sie auch in der Content-Security-Policy (connect-src) aller Seiten stehen. */
window.AIMN_DB = {
  url: "https://chggwbvdebziwftzsfcl.supabase.co",
  key: "sb_publishable_u3bs_VmkfbGTpTSvd2I7VA_6xoIn8Lr"
};
