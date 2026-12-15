{
const TYPES={agent:"KI-Agenten",flow:"Workflows",prompt:"Prompt-Pakete",kit:"Vorlagen",bundle:"Bundles"};
const TYPE1={agent:"KI-Agent",flow:"Workflow",prompt:"Prompt-Paket",kit:"Vorlage",bundle:"Bundle"};
const AREAS=["Marketing","Vertrieb","Entwicklung","Büro & Produktivität","Kundenservice","Recherche","Governance"];
const ACOL={"Marketing":"#c2571a","Vertrieb":"#1f5fa8","Entwicklung":"#334155","Büro & Produktivität":"#0b6f70","Kundenservice":"#6b46c1","Recherche":"#0f766e","Governance":"#0e1f2c"};
const MODELS={frei:"Kostenlos",einmal:"Einmalkauf",abo:"Abo (monatlich)"};
const ENVS=["No-Code","Browser","Python","Docker"];
const ACC={niedrig:"Niedrig",mittel:"Mittel",hoch:"Hoch"};
/* Katalog: Diese Werte sind der Rückfall. Beim Seitenaufruf überschreibt loadCatalog() sie mit den Daten aus der Datenbank (Supabase, Tabelle products). */
const ALL=[
["meeting","Meeting-Protokoll-Agent","agent","Büro & Produktivität",0,"frei",["Browser","Python"],"mittel","Nordlicht Labs","Macht aus einem Besprechungstranskript strukturierte Notizen, Entscheidungen und Aufgaben mit Verantwortlichen.",["Erkennt Entscheidungen und offene Punkte","Aufgaben mit Fälligkeit und Person","Export als Markdown und Tabelle"]],
["inbox","Postfach-Sortier-Agent","agent","Büro & Produktivität",6,"abo",["Browser"],"mittel","Klarwerk","Sortiert eingehende Mails in Antworten, Ablegen und Delegieren und schreibt Antwortentwürfe.",["Regeln in Alltagssprache","Entwürfe statt automatischer Versand","Tageszusammenfassung"]],
["review","Code-Review-Agent","agent","Entwicklung",19,"einmal",["Docker","Python"],"niedrig","Bitwerft","Prüft Code-Änderungen auf Fehler und riskante Stellen und schreibt konkrete Review-Kommentare.",["Liest nur, schreibt nie in das Repository","Kommentare mit Begründung","Eigene Prüfregeln möglich"]],
["ci","CI-Fehler-Detektiv","agent","Entwicklung",0,"frei",["Docker"],"niedrig","Bitwerft","Liest ein fehlgeschlagenes Build-Protokoll und benennt die wahrscheinliche Ursache mit Lösungsvorschlag.",["Unterstützt gängige Build-Protokolle","Ursache in einem Satz","Vorschlag als Patch-Entwurf"]],
["support","Kundenservice-Agent","agent","Kundenservice",29,"abo",["No-Code","Docker"],"mittel","Servio","Beantwortet Kundenfragen aus deiner Wissensdatenbank und übergibt unklare Fälle an Menschen.",["Antwortet nur aus freigegebenen Quellen","Übergabe mit Zusammenfassung","Wochenbericht zu offenen Themen"]],
["refund","Erstattungs-Prüfer","agent","Kundenservice",49,"einmal",["Python"],"niedrig","Servio","Prüft Erstattungsanfragen gegen deine Richtlinie und bereitet Entscheidungen zur Freigabe vor.",["Keine Auszahlung ohne Freigabe","Begründung je Fall","Prüfprotokoll für die Revision"]],
["seo","Technischer SEO-Audit-Agent","agent","Marketing",35,"einmal",["Docker"],"hoch","Rankwerk","Durchsucht eine Website und erstellt einen priorisierten Bericht mit Belegen für jeden Befund.",["Priorisiert nach Aufwand und Wirkung","Belege mit Fundstelle","Bericht als PDF-Vorlage"]],
["ads","Kampagnen-Analyst","agent","Marketing",15,"abo",["Browser","Python"],"niedrig","Rankwerk","Wertet Kampagnenzahlen aus und schlägt Änderungen an Budget und Geboten vor.",["Nur Lesezugriff auf Berichte","Vorschläge mit erwarteter Wirkung","Wöchentlicher Überblick"]],
["leads","Lead-Recherche-Agent","agent","Vertrieb",24,"abo",["Python","Docker"],"hoch","Pipeline Studio","Baut aus öffentlichen Quellen eine Liste passender Unternehmen nach deinen Zielkunden-Kriterien.",["Nur Firmendaten, keine Privatpersonen","Quellenangabe je Eintrag","Export als CSV"]],
["coldmail","Erstkontakt-Mail-Assistent","agent","Vertrieb",9,"abo",["No-Code"],"mittel","Pipeline Studio","Entwirft persönliche Erstkontakt-Mails aus einer Liste, die du bereitstellst, und plant Nachfassmails.",["Versand nur nach Freigabe","Ton anpassbar","Abmelde-Hinweis automatisch"]],
["markt","Marktbeobachtungs-Agent","agent","Recherche",0,"frei",["Browser"],"mittel","Lumen Research","Beobachtet Nachrichtenquellen zu deinen Stichwörtern und fasst Relevantes regelmäßig zusammen.",["Stichwortlisten je Thema","Zusammenfassung mit Quellen","Tägliche oder wöchentliche Mail"]],
["onboard","Onboarding-Workflow HR","flow","Büro & Produktivität",29,"einmal",["No-Code"],"mittel","Klarwerk","Automatisiert Checklisten, Zugänge und Begrüßungsmails für neue Mitarbeitende.",["Fertige Checkliste in 12 Schritten","Erinnerungen an Verantwortliche","Anpassbar ohne Programmierung"]],
["content","Content-Pipeline Social Media","flow","Marketing",39,"einmal",["No-Code"],"niedrig","Rankwerk","Vom Blogartikel zu fünf Social-Media-Beiträgen mit Freigabeschritt vor der Veröffentlichung.",["Freigabe durch Menschen eingebaut","Redaktionskalender als Tabelle","Varianten je Kanal"]],
["rechnung","Rechnungseingang-Workflow","flow","Büro & Produktivität",12,"abo",["No-Code","Python"],"mittel","Zahlwerk","Liest Rechnungen aus dem Postfach, prüft Pflichtangaben und legt sie zur Freigabe ab.",["Pflichtangaben-Prüfung","Ablage nach Lieferant","Nur Demo-Daten im Lieferumfang"]],
["crm","CRM-Pflege-Workflow","flow","Vertrieb",19,"abo",["No-Code"],"mittel","Pipeline Studio","Hält Kontaktdaten aktuell, findet Dubletten und erinnert an überfällige Nachfassaktionen.",["Dubletten-Vorschläge","Erinnerungen per Mail","Änderungsprotokoll"]],
["ticket","Ticket-Triage-Workflow","flow","Kundenservice",0,"frei",["No-Code"],"niedrig","Servio","Ordnet Support-Tickets nach Thema und Dringlichkeit und leitet sie ans richtige Team.",["Kategorien frei definierbar","Dringlichkeit in drei Stufen","Kein Zugriff auf Kundendaten nötig"]],
["pmanager","Prompt-Paket KI-Manager","prompt","Governance",14,"einmal",["Browser"],"niedrig","AIMN Redaktion","120 erprobte Prompts für Use-Case-Bewertung, Risikoanalyse, Schulungsplanung und Stakeholder-Kommunikation.",["120 Prompts in 8 Kapiteln","Mit Beispielausgaben","Deutsch und Englisch"]],
["pmarketing","Prompt-Paket Marketing","prompt","Marketing",9,"einmal",["Browser"],"niedrig","Rankwerk","Prompts für Zielgruppen, Kampagnenideen, Texte und Auswertungen mit Platzhaltern zum Ausfüllen.",["80 Prompts","Tonalitäts-Bausteine","Prüfliste gegen Übertreibungen"]],
["pdev","Prompt-Paket Entwicklung","prompt","Entwicklung",0,"frei",["Browser"],"niedrig","Bitwerft","Prompts für Code-Erklärungen, Tests, Fehlersuche und Dokumentation.",["60 Prompts","Für Einsteiger erklärt","Mit Gegenprüf-Prompts"]],
["policy","KI-Richtlinie Vorlage","kit","Governance",59,"einmal",["Browser"],"niedrig","AIMN Redaktion","Anpassbare Vorlage für eine unternehmensweite KI-Nutzungsrichtlinie mit Erläuterungen je Abschnitt.",["Vorlage mit 14 Abschnitten","Erläuterungen für die Abstimmung","Checkliste zur Einführung"]],
["risk","Risiko-Register für KI-Projekte","kit","Governance",45,"einmal",["Browser"],"niedrig","Lumen Research","Tabellenvorlage zur Bewertung von KI-Anwendungsfällen nach Risiko, Nutzen und Datenlage.",["Bewertungsmatrix","Beispiele für 10 Anwendungsfälle","Ampel-Übersicht für die Leitung"]],
["roi","ROI-Rechner KI-Einführung","kit","Recherche",0,"frei",["Browser"],"niedrig","Zahlwerk","Rechenvorlage für Zeitersparnis, Kosten und Amortisation eines KI-Projekts.",["Szenarien vorsichtig, mittel, optimistisch","Annahmen sichtbar","Grafik für Präsentationen"]],
["starter","Bundle: KI-Manager Starter","bundle","Governance",99,"einmal",["Browser","No-Code"],"niedrig","AIMN Redaktion","KI-Richtlinie, Risiko-Register und Prompt-Paket KI-Manager zusammen zum Vorteilspreis.",["Enthält 3 Produkte","Sparen gegenüber Einzelkauf","Einführungsfahrplan für 90 Tage"]],
["office","Bundle: Büro-Automatisierung","bundle","Büro & Produktivität",34,"abo",["No-Code","Browser"],"mittel","Klarwerk","Postfach-Agent, Rechnungseingang und Onboarding-Workflow in einem Monatspaket.",["Enthält 3 Produkte","Gemeinsame Einrichtungshilfe","Monatlich kündbar (Demo)"]]
].map((a,i)=>({id:a[0],name:a[1],type:a[2],pv:a[2],area:a[3],cents:a[4]*100,model:a[5],env:a[6],access:a[7],vendor:a[8],desc:a[9],feat:a[10],lang:"Deutsch",order:i,off:false}));
/* byId kennt alle Produkte (auch nicht mehr aktive, z. B. für den Warenkorb); P enthält nur die sichtbaren, sortiert */
const byId=Object.assign(Object.create(null),Object.fromEntries(ALL.map(p=>[p.id,p])));
let P=ALL.slice();

/* Beispielausgaben je Produkt: zeigen, was das Werkzeug tatsächlich liefert */
const X={
meeting:["Transkript Jour fixe, 42 Min.","Entscheidung: Pilot startet am 3. Februar","Aufgabe: Datenschutz-Check, J. Weber, bis 20.01.","Offen: Budget für Schulungen klären"],
inbox:["38 neue E-Mails seit gestern","Antworten (7): Entwürfe liegen bereit","Delegieren (4): an Vertrieb und Buchhaltung","Ablegen (27): Newsletter, Benachrichtigungen"],
review:["Änderung #218, 14 Dateien","Hoch: Datenbankabfrage ohne Parameter in orders.py, Zeile 88","Mittel: Leere Liste wird nicht abgefangen","Hinweis: Funktion doppelt in utils.py"],
ci:["Build #1043 fehlgeschlagen","Ursache: Paketversion von date-utils nicht festgelegt","Betroffen: 3 von 212 Tests","Vorschlag: Version 2.4.1 festschreiben"],
support:["Frage: Wie ändere ich meine Rechnungsadresse?","Antwort aus Hilfeartikel »Konto und Rechnung«","Quelle verlinkt, Ton freundlich","Sicherheit hoch, keine Übergabe nötig"],
refund:["Anfrage #5531 über 89,00 €","Richtlinie »30 Tage« erfüllt","Empfehlung: erstatten, Freigabe durch Teamleitung","Begründung im Prüfprotokoll gespeichert"],
seo:["Prüfung von 312 Seiten","Hoch: 41 Seiten ohne Meta-Beschreibung","Mittel: 12 Weiterleitungsketten","Niedrig: 6 Bilder ohne Alternativtext"],
ads:["6 Kampagnen, Kalenderwoche 47","Budget von »Messe« zu »Webinar« verschieben","Gebot für »KI Schulung« senken","Anzeige B pausieren, Klickrate 0,4 %"],
leads:["Zielkunden: Maschinenbau, 50 bis 250 Beschäftigte","128 Unternehmen gefunden","Je Eintrag Branche, Größe und Quelle","Keine Daten zu Privatpersonen"],
coldmail:["Liste mit 40 Kontakten (selbst bereitgestellt)","40 Entwürfe mit je 90 bis 120 Wörtern","Nachfassmail nach 5 Werktagen geplant","Versand wartet auf deine Freigabe"],
markt:["Stichwörter: KI-Verordnung, Agenten","9 relevante Meldungen diese Woche","Top-Thema: neue Leitlinien zur KI-Verordnung","Zusammenfassung mit allen Quellen"],
onboard:["Neue Person im HR-System","Checkliste mit 12 Schritten anlegen","Zugänge bei der IT beantragen","Begrüßungsmail am ersten Tag"],
content:["Blogartikel veröffentlicht","Fünf Beiträge je Kanal entwerfen","Freigabe durch das Team","In den Redaktionskalender eintragen"],
rechnung:["Rechnung kommt im Postfach an","Pflichtangaben prüfen","Nach Lieferant ablegen","Zur Freigabe vorlegen"],
crm:["Jeden Morgen um 7 Uhr","Dubletten suchen","Daten abgleichen","Vertrieb an Nachfassaktion erinnern"],
ticket:["Neues Ticket geht ein","Thema erkennen","Dringlichkeit festlegen","An das passende Team leiten"],
pmanager:["Bewerte den folgenden KI-Anwendungsfall nach Nutzen, Risiko und Datenlage. Gib je Kriterium eine Note von 1 bis 5 und begründe sie in einem Satz: ","{Anwendungsfall}"],
pmarketing:["Beschreibe die Zielgruppe für ","{Produkt}"," in drei Personas mit je einem Problem, einem Ziel und einem Satz, der sie anspricht."],
pdev:["Erkläre diesen Code für Menschen ohne Programmierkenntnisse in höchstens fünf Sätzen und nenne eine mögliche Fehlerquelle: ","{Code}"],
policy:["1. Geltungsbereich","2. Erlaubte und verbotene Nutzung","3. Umgang mit personenbezogenen Daten","4. Freigabe neuer Werkzeuge"],
risk:["Chatbot im Kundenservice","Risiko 3 von 5","Nutzen 4 von 5","Ampel: gelb"],
roi:["Zeitersparnis pro Woche","6 Stunden","Kosten pro Jahr","2.400 €","Amortisation","5 Monate"],
starter:["policy","risk","pmanager"],
office:["inbox","rechnung","onboard"]};

const eur=new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"});
/* Geld: Beträge werden intern in ganzen Cent gerechnet und erst zur Anzeige als Euro formatiert */
const fmt=c=>eur.format(c/100);
const intl=new Intl.NumberFormat("de-DE");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const ico=(n,c="ico")=>`<svg class="${c}"><use href="#${n.startsWith("t-")?n:"i-"+n}"/></svg>`;
const de=n=>String(n).replace(".",",");
const seed=id=>[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%100003,7);
const priceHTML=p=>p.model==="frei"?"Kostenlos":fmt(p.cents)+(p.model==="abo"?" <small>/ Monat</small>":"");
const accHTML=a=>`<span class="acc ${a}">Zugriff ${ACC[a].toLowerCase()}</span>`;
const appIcon=(p,s="")=>`<span class="app ${s}" style="background:${ACOL[p.area]}" aria-hidden="true"><svg><use href="#t-${p.type}"/></svg></span>`;
const bundleSave=p=>{if(p.pv!=="bundle")return 0;const items=X[p.id].map(i=>byId[i]);if(items.some(i=>i.off||i.model!==p.model))return 0;return items.reduce((a,i)=>a+i.cents,0)-p.cents};

/* Vorschau: was das Werkzeug liefert */
function preview(p,view="out"){
  const x=X[p.id];
  if(p.pv==="agent")return `<div class="pv"><div class="in">Eingabe <b>${esc(x[0])}</b></div><ul>${x.slice(1).map(l=>`<li><i></i><span>${esc(l)}</span></li>`).join("")}</ul></div>`;
  if(p.pv==="flow")return `<div class="pv"><div class="in">Ablauf <b>${x.length} Schritte, automatisch</b></div><div class="steps">${x.map((s,i)=>`<div class="st"><span>${i+1}</span>${esc(s)}</div>`).join("")}</div></div>`;
  if(p.pv==="prompt")return `<div class="pv"><div class="in">Beispiel-Prompt <b>1 von ${p.feat[0].match(/\d+/)[0]}</b></div><blockquote>${x.map(s=>s.startsWith("{")?`<mark>${esc(s)}</mark>`:esc(s)).join("")}</blockquote></div>`;
  if(p.pv==="kit"){
    if(p.id==="roi")return `<div class="pv"><div class="in">Szenario <b>mittel</b></div><div class="kv">${[0,2,4].map(i=>`<span>${esc(x[i])}</span><b>${esc(x[i+1])}</b>`).join("")}</div></div>`;
    if(p.id==="risk")return `<div class="pv"><div class="in">Register <b>Beispielzeile 1 von 10</b></div><div class="kv">${[["Anwendungsfall",x[0]],["Risiko",x[1]],["Nutzen",x[2]],["Bewertung",x[3]]].map(([a,b])=>`<span>${a}</span><b>${esc(b)}</b>`).join("")}</div></div>`;
    return `<div class="pv"><div class="in">Inhalt <b>4 von 14 Abschnitten</b></div><div class="doc">${x.map(s=>`<b>${esc(s)}</b><em style="width:${70+seed(s)%30}%"></em>`).join("")}</div></div>`;
  }
  const s=bundleSave(p);
  return `<div class="pv"><div class="in">Enthält <b>3 Werkzeuge</b></div><div class="bun">${x.map(i=>`<div>${appIcon(byId[i],"sm")}<span>${esc(byId[i].name)}</span></div>`).join("")}</div>${s>0?`<span class="save">Du sparst ${fmt(s)} gegenüber dem Einzelkauf</span>`:""}</div>`;
}

/* Gemeinsamer Rahmen: Header, Navigation, Footer, Fenster und Symbole kommen aus dieser einen Stelle auf jede Seite */
const BASE=document.body.dataset.base||"";            /* "" auf der Startseite, "../" auf Produktseiten */
const HOME=!!document.getElementById("homeView");     /* true nur auf der Startseite */
const CARTPAGE=!!document.getElementById("cartPage"); /* true nur auf warenkorb.html */
const H0=HOME?"":BASE+"index.html";                   /* Präfix für Links zu Bereichen der Startseite */
const pageUrl=id=>`${BASE}produkte/${id}.html`;
function buildShell(){
const top=`
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/></symbol>
  <symbol id="i-badge" viewBox="0 0 24 24"><path d="m12 3 2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 21l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1z"/><path d="m9 12 2 2 4-4"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
  <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
  <symbol id="i-undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h0"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></symbol>
  <symbol id="i-monitor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></symbol>
  <symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></symbol>
  <symbol id="t-agent" viewBox="0 0 24 24"><rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4M9 12h0M15 12h0M9.5 15h5"/></symbol>
  <symbol id="t-flow" viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.5 6H12a3 3 0 0 1 3 3v.5M8.5 18H12a3 3 0 0 0 3-3v-.5"/></symbol>
  <symbol id="t-prompt" viewBox="0 0 24 24"><path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/></symbol>
  <symbol id="t-kit" viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></symbol>
  <symbol id="t-bundle" viewBox="0 0 24 24"><path d="m12 3 8 4-8 4-8-4z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/></symbol>
</svg>

<a class="skip" href="#start" id="skip" data-bg>Zum Inhalt springen</a>
<p class="sr" id="live" aria-live="polite" aria-atomic="true"></p>
<div class="util" data-bg><div class="wrap"><span><b>Demo-Shop</b> · Alle Produkte, Anbieter und Preise sind erfunden. Es fließt kein echtes Geld.</span><span>Testgutschein DEMO10 · Testkarte 4242 4242 4242 4242</span></div></div>
<header data-bg>
  <div class="wrap hbar">
    <a class="logo" href="${HOME?"#start":BASE+"index.html"}" id="home" aria-label="AIMN Tool Store, Startseite"><img src="${BASE}img/logo.png" alt="" width="96" height="96"><b>AIMN</b><span>Tool Store</span></a>
    <button class="btn menubtn" id="menuBtn" type="button" aria-expanded="false" aria-controls="mainnav">Menü</button>
    <nav class="mainnav" id="mainnav" aria-label="Hauptnavigation"><a href="${H0}#katalog">Katalog</a><a href="${H0}#sammlungen">Sammlungen</a><a href="${H0}#pruefung">So prüfen wir</a></nav>
    <form class="search" id="sform" role="search">
      <svg class="ico"><use href="#i-search"/></svg>
      <label class="sr" for="q">Produkte suchen</label>
      <input id="q" type="search" placeholder="Werkzeug, Aufgabe oder Anbieter suchen" maxlength="60" autocomplete="off">
      <kbd>Strg K</kbd>
    </form>
    <div class="hact">
      <div class="thm">
        <button class="iconbtn" id="thBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="thMenu" aria-label="Darstellung wählen"><svg class="ico m-sun"><use href="#i-sun"/></svg><svg class="ico m-moon"><use href="#i-moon"/></svg></button>
        <div class="thmenu" id="thMenu" role="menu" aria-label="Darstellung" hidden>
          <p>Darstellung</p>
          <button role="menuitemradio" data-theme-pick="light"><svg class="ico"><use href="#i-sun"/></svg>Hell<small>Standard</small></button>
          <button role="menuitemradio" data-theme-pick="dark"><svg class="ico"><use href="#i-moon"/></svg>Dunkel</button>
          <button role="menuitemradio" data-theme-pick="system"><svg class="ico"><use href="#i-monitor"/></svg>Automatisch<small>wie System</small></button>
        </div>
      </div>
      <button class="iconbtn" id="openFav" aria-label="Merkliste öffnen"><svg class="ico"><use href="#i-heart"/></svg><span class="badge" id="favCnt"></span></button>
      <button class="iconbtn" id="openCart" aria-label="Warenkorb öffnen"><svg class="ico"><use href="#i-bag"/></svg><span class="badge" id="cnt">0</span></button>
      <a class="acct" id="acctLink" href="${BASE}konto.html"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span class="acct-t"><span class="acct-hi" id="acctHi"></span><span class="acct-n" id="acctName">Konto</span><span class="sr" id="acctSr"></span></span></a>
    </div>
  </div>
</header>
<div class="promo" id="promo" data-bg hidden><div class="wrap"><p id="promoText"></p></div></div>
<div class="dbbar" id="dbBar" data-bg hidden><div class="wrap"><svg class="ico" aria-hidden="true"><use href="#i-alert"/></svg><p id="dbMsg" role="status" aria-live="polite"></p><button class="btn" id="dbRetry" type="button">Erneut versuchen</button></div></div>
`;
const bottom=`
<footer data-bg>
  <div class="wrap">
    <div class="fc">
      <div><a class="logo" href="#start" style="color:#fff"><img src="${BASE}img/logo.png" alt="" width="96" height="96"><b>AIMN</b></a><p style="margin-top:12px">AI Manager Network. Ein Übungsprojekt der Weiterbildung KI-Manager, kein echter Shop.</p></div>
      <div><h4>Store</h4><p><a href="${H0}#katalog">Alle Werkzeuge</a></p><p><a href="${H0}#sammlungen">Sammlungen</a></p><p><a href="${H0}#pruefung">So prüfen wir</a></p><p><a href="${BASE}ueber-uns.html">Über uns</a></p></div>
      <div><h4>Hilfe (fiktiv)</h4><p><a href="${BASE}faq.html">Häufige Fragen</a></p><p>Widerruf: 14 Tage bei Einmalkäufen</p><p>Abos monatlich kündbar</p><p>hallo@aimn-demo.example</p></div>
      <div><h4>Datenschutz</h4><p>Warenkorb und Merkliste bleiben in deinem Browser. Produktdaten, Konten und Bestellungen liegen in unserer Datenbank bei Supabase in Frankfurt (EU); Passwörter nur als Hashwert, Kartendaten nie. Statistik nur mit deinem Ja, ohne Namen, 30 Tage. Chat-Fragen beantwortet eine KI von Anthropic (USA); Protokoll ohne E-Mail und Telefon, 30 Tage.</p></div>
      <div><h4>Rechtliches</h4><p><a href="${BASE}impressum.html">Impressum</a></p><p><a href="${BASE}datenschutz.html">Datenschutzerklärung</a></p><p><button class="linkbtn" type="button" data-consent>Datenschutz-Einstellungen</button></p></div>
    </div>
    <div class="bottom"><span>© 2026 AIMN (Demo, kein echter Shop)</span><span>AIMN Tool Store V3.7 · Barrierefreiheit</span></div>
  </div>
</footer>
<div class="ov" id="ov"></div>
<section class="panel drawer" id="cart" role="dialog" aria-modal="true" aria-labelledby="cTitle"><div class="dh"><h2 id="cTitle">Warenkorb</h2><button class="x" data-close aria-label="Schließen"><svg class="ico"><use href="#i-x"/></svg></button></div><p class="cstatus note" id="cStatus" role="status" aria-live="polite"></p><div class="db" id="cBody"></div></section>
<section class="panel drawer" id="favs" role="dialog" aria-modal="true" aria-labelledby="fTitle"><div class="dh"><h2 id="fTitle">Merkliste</h2><button class="x" data-close aria-label="Schließen"><svg class="ico"><use href="#i-x"/></svg></button></div><div class="db" id="fBody"></div></section>
<section class="panel sheet" id="checkout" role="dialog" aria-modal="true" aria-labelledby="kTitle">
  <div class="dh"><a class="logo" href="#start" data-close><img src="${BASE}img/logo.png" alt="" width="96" height="96"><b>AIMN</b></a><h2 id="kTitle" style="font-size:17px;display:flex;gap:8px;align-items:center;color:var(--ink2)"><svg class="ico"><use href="#i-lock"/></svg>Demo-Kasse</h2><button class="x" data-close aria-label="Kasse schließen"><svg class="ico"><use href="#i-x"/></svg></button></div>
  <div class="db" style="padding:0"><div class="kwrap" id="kBody"></div></div>
</section>
<section class="consent" id="consent" aria-labelledby="consentH" hidden>
  <h2 id="consentH">Statistik erlauben?</h2>
  <div class="ctext">
  <p>Wir möchten zählen, wie unser Shop genutzt wird (Seitenaufrufe, angesehene Werkzeuge, Warenkorb, Bestellungen), um ihn zu verbessern. Dafür merkt sich dein Browser eine zufällige Sitzungsnummer, bis du den Tab schließt. Die Ereignisse speichern wir ohne Namen, E-Mail oder Konto in unserer Datenbank bei Supabase (Frankfurt, EU) und löschen sie nach 30 Tagen. Während eines Tests sehen manche Besucher eine leicht andere Fassung einer Seite; welche, merkt sich dein Browser, bis du widerrufst oder der Test endet. Sehen kann sie nur die Shop-Verwaltung. Ohne dein Ja wird nichts gezählt; der Shop funktioniert genauso. Deine Wahl kannst du jederzeit unter „Datenschutz-Einstellungen“ im Fuß jeder Seite ändern. <a href="${BASE}datenschutz.html#statistik">Mehr in der Datenschutzerklärung</a></p>
  <p class="note" id="consentNow"></p>
  </div>
  <div class="cbtns"><button class="btn" id="consentNo" type="button">Ablehnen</button><button class="btn" id="consentYes" type="button">Annehmen</button></div>
</section>
<div class="toast" id="toast" role="status" aria-live="polite"><span id="toastMsg"></span><button id="toastAct" hidden>Rückgängig</button></div>
<button class="chatbtn" id="chatBtn" type="button" aria-expanded="false" aria-controls="chat" hidden><svg class="ico" aria-hidden="true"><use href="#i-chat"/></svg><span>Fragen?</span><span class="sr"> Chat mit dem KI-Assistenten öffnen</span></button>
<section class="chat" id="chat" role="dialog" aria-modal="false" aria-labelledby="chatH" hidden>
  <div class="chathd"><h2 id="chatH" tabindex="-1">Shop-Assistent <small>KI</small></h2><button class="x" id="chatX" type="button" aria-label="Chat schließen"><svg class="ico"><use href="#i-x"/></svg></button></div>
  <div class="chatbody" id="chatBody">
  <div class="chatlog" id="chatLog" role="log" aria-live="polite" aria-relevant="additions">
    <p class="chatnote"><b>Du chattest mit einer KI.</b> Bitte gib im Chat keine persönlichen Daten ein (Name, E-Mail, Telefon, Adresse, Bestellnummer). Deine Fragen und die Antworten gehen an Anthropic (USA) und werden 30 Tage gespeichert; E-Mail-Adressen und Telefonnummern ersetzen wir vorher. <a href="${BASE}datenschutz.html#chat">Mehr im Datenschutz</a></p>
    <p class="msg bot">Hallo! Ich bin der KI-Assistent des AIMN Tool Store. Ich helfe dir, das passende Werkzeug zu finden, und beantworte Fragen zu Preisen, Lieferung und Bezahlung. Bei Bestellungen, Reklamationen oder wenn du mit einem Menschen sprechen möchtest, zeige ich dir ein Kontaktformular für unser Team.</p>
    <div class="chatquick" id="chatQuick"><button class="btn" type="button" data-ask>Welche Werkzeuge sind kostenlos?</button><button class="btn" type="button" data-ask>Gibt es Versandkosten?</button><button class="btn" type="button" data-ask>Wie kann ich bezahlen?</button></div>
  </div>
  <form class="chatcontact" id="chatContact" novalidate hidden aria-labelledby="cfH">
    <h3 id="cfH" tabindex="-1">Anfrage an unser Team</h3>
    <p class="note">Deine Angaben gehen an unser Team. Für einen Antwortentwurf kann das Team nur den Text deines Anliegens an die KI geben, nie Name oder E-Mail. Alle Felder sind Pflicht.</p>
    <div class="cfrow"><label for="cfName">Name</label><input id="cfName" type="text" autocomplete="name" maxlength="100" aria-describedby="cfNameErr" aria-required="true"><span class="err" id="cfNameErr"></span></div>
    <div class="cfrow"><label for="cfMail">E-Mail</label><input id="cfMail" type="email" autocomplete="email" maxlength="254" aria-describedby="cfMailErr" aria-required="true"><span class="err" id="cfMailErr"></span></div>
    <div class="cfrow"><label for="cfText">Anliegen</label><textarea id="cfText" rows="4" maxlength="1000" aria-describedby="cfCount cfTextErr" aria-required="true"></textarea><span class="note" id="cfCount">0 / 1000 Zeichen</span><span class="err" id="cfTextErr"></span></div>
    <div class="cfhp" aria-hidden="true"><label for="cfWeb">Website (bitte leer lassen)</label><input id="cfWeb" type="text" tabindex="-1" autocomplete="off"></div>
    <div class="cfrow"><label class="cfcheck"><input type="checkbox" id="cfOk" aria-labelledby="cfOkTxt" aria-describedby="cfOkErr" aria-required="true"><span id="cfOkTxt">Ich habe die <a href="${BASE}datenschutz.html#anfrage" target="_blank" rel="noopener">Datenschutzhinweise<span class="sr"> (öffnet neuen Tab)</span></a> gelesen.</span></label><span class="err" id="cfOkErr"></span></div>
    <span class="err" id="cfErr" role="alert"></span>
    <div class="cfbtns"><button class="btn buy" id="cfSend" type="submit">Anfrage senden</button><button class="btn" id="cfCancel" type="button">Abbrechen</button></div>
  </form>
  </div>
  <form class="chatform" id="chatForm" novalidate>
    <div class="chatpack" id="chatPack" role="group" aria-labelledby="chatPackT" hidden>
      <p id="chatPackT">Für die Spracheingabe braucht dein Browser einmalig ein deutsches Sprachpaket. Er lädt es vom Hersteller deines Browsers (bei Chrome von Google, bei Edge von Microsoft), das kann etwas dauern. Danach läuft die Erkennung auf deinem Gerät, kein Ton wird gesendet. <a href="${BASE}datenschutz.html#sprache">Mehr im Datenschutz</a></p>
      <div class="cfbtns"><button class="btn buy" id="chatPackGo" type="button">Sprachpaket laden</button><button class="btn" id="chatPackNo" type="button">Abbrechen</button></div>
    </div>
    <label class="sr" for="chatIn">Deine Frage zum Shop</label>
    <textarea id="chatIn" rows="2" placeholder="Deine Frage zum Shop" aria-describedby="chatCount chatErr" autocomplete="off"></textarea>
    <div class="chatbar"><span class="note" id="chatCount">0 / 500 Zeichen</span><span class="chatacts"><button class="chatmic" id="chatMic" type="button" aria-pressed="false" title="Frage einsprechen (Erkennung auf deinem Gerät)" hidden><svg class="ico" aria-hidden="true"><use href="#i-mic"/></svg><span class="sr">Frage einsprechen (Erkennung auf deinem Gerät)</span></button><button class="btn buy" id="chatSend" type="submit">Senden</button></span></div>
    <span class="err" id="chatErr" role="alert"></span>
    <p class="note chatvoice" id="chatVoice" hidden>Spracheingabe: Die Erkennung läuft nur auf deinem Gerät, kein Ton wird gesendet. Prüf den Text vor dem Senden. <a href="${BASE}datenschutz.html#sprache">Mehr</a></p>
  </form>
</section>
`;
document.body.insertAdjacentHTML("afterbegin",top);
document.body.insertAdjacentHTML("beforeend",bottom);
}
buildShell();

/* Zustand */
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},remove(k){try{localStorage.removeItem(k)}catch(e){}}};
/* Warenkorb im LocalStorage: nur Produkt-ID und Menge (1 bis 10), keine personenbezogenen Daten.
   Es wird erst beim Hinzufügen eines Artikels geschrieben und gelöscht, sobald der Warenkorb leer ist. */
let cart={},favs=[],recent=[],coupon=null;
/* Stand der Datenbank: "laden", "ok" (Preise aus der Datenbank) oder "fehler" (Rückfallwerte, Kaufen gesperrt) */
let dbState="laden";
function loadState(){
  cart=store.get("aimn-cart",{});if(!cart||typeof cart!=="object"||Array.isArray(cart))cart={};
  for(const k of Object.keys(cart)){if(!byId[k]||!(cart[k]>=1))delete cart[k];else cart[k]=Math.min(10,Math.floor(cart[k]))}
  /* Gutschein: nur der feste Demo-Code, nur solange der Warenkorb nicht leer ist */
  coupon=Object.keys(cart).length&&store.get("aimn-coupon",null)==="DEMO10"?"DEMO10":null;
  const ids=k=>{const l=store.get(k,[]);return (Array.isArray(l)?l:[]).filter(id=>typeof id==="string"&&byId[id])};
  favs=ids("aimn-fav");recent=ids("aimn-recent");
}
loadState();
const S={q:"",type:"alle",areas:new Set(),models:new Set(),envs:new Set(),acc:new Set(),max:250,sort:"order"};

/* Startseite */
const POP=["Protokoll","Richtlinie","Kundenservice","Rechnungen","Kostenlos"];
HOME&&$("popular").insertAdjacentHTML("beforeend",POP.map(w=>`<button type="button" data-pop="${w}">${w}</button>`).join(""));
/* Kaufen nur, wenn die Preise aus der Datenbank geladen sind und das Produkt aktiv ist */
const canBuy=id=>dbState==="ok"&&!!byId[id]&&!byId[id].off;
const dis=id=>canBuy(id)?"":" disabled";
function renderFeature(){const p=byId.meeting.off?P[0]:byId.meeting;$("feature").hidden=!p;if(!p)return;$("feature").innerHTML=`<div class="fh">${appIcon(p)}<div><b>${esc(p.name)}</b><small>Auswahl der Redaktion · ${esc(p.vendor)}</small></div><a class="btn" href="${pageUrl(p.id)}">Ansehen</a></div>${preview(p)}<div class="ff"><span class="meta">${accHTML(p.access)}</span><span class="price">${priceHTML(p)}</span><button class="add ${cart[p.id]?"in":""}" data-add="${p.id}"${dis(p.id)}>${cart[p.id]?"Im Warenkorb":"In den Warenkorb"}</button></div>`}
const COLL=[
 {k:"sicher",t:"Sicher starten",d:"Werkzeuge, die nur mit Daten arbeiten, die du ausdrücklich übergibst.",f:{acc:"niedrig"}},
 {k:"frei",t:"Kostenlos ausprobieren",d:"Ohne Kosten testen, ideal für einen ersten Pilot.",f:{models:"frei"}},
 {k:"gov",t:"Richtlinien und Governance",d:"Vorlagen und Prompts für eine geordnete KI-Einführung.",f:{areas:"Governance"}},
 {k:"buero",t:"Büro entlasten",d:"Postfach, Rechnungen, Protokolle und Onboarding automatisieren.",f:{areas:"Büro & Produktivität"}}];
function renderRecent(){const l=recent.filter(id=>!byId[id].off);$("recentSec").hidden=!l.length;$("recent").innerHTML=l.map(id=>{const p=byId[id];return `<a href="${pageUrl(id)}">${appIcon(p,"sm")}<span><b style="display:block;font-size:15px">${esc(p.name)}</b><span class="note">${priceHTML(p)}</span></span></a>`}).join("")}

/* Filter */
function renderCats(){const c=t=>t==="alle"?P.length:P.filter(p=>p.type===t).length;$("cats").innerHTML=["alle",...Object.keys(TYPES)].map(t=>`<button data-type="${t}" aria-pressed="${S.type===t}">${t==="alle"?"Alle":TYPES[t]}<span class="n">${c(t)}</span></button>`).join("")}
const box=(name,val,label,n)=>`<label><input type="checkbox" data-f="${name}" value="${esc(val)}"> ${esc(label)} <span class="n">${n}</span></label>`;
/* Startseite: Zahlen, Sammlungen und Filter aus dem aktuellen Katalog P (nach dem Laden der Datenbank erneut aufgerufen) */
function renderHome(){
  $("proof").innerHTML=[["badge",`${P.length} geprüfte Werkzeuge`],["shield","Rechte vor dem Kauf sichtbar"],["undo","14 Tage Widerruf (fiktiv)"]].map(([i,t])=>`<span>${ico(i)}${t}</span>`).join("");
  $("colls").innerHTML=COLL.map(c=>{const [k,v]=Object.entries(c.f)[0];const items=P.filter(p=>k==="acc"?p.access===v:k==="models"?p.model===v:p.area===v);return `<button class="coll" data-coll="${c.k}"><h3>${c.t}</h3><p>${c.d}</p><span class="stack">${items.slice(0,4).map(p=>appIcon(p,"sm")).join("")}<small>${items.length} ${items.length===1?"Werkzeug":"Werkzeuge"}</small></span></button>`}).join("");
  $("fArea").innerHTML=AREAS.map(a=>box("areas",a,a,P.filter(p=>p.area===a).length)).join("");
  $("fModel").innerHTML=Object.keys(MODELS).map(m=>box("models",m,MODELS[m],P.filter(p=>p.model===m).length)).join("");
  $("fEnv").innerHTML=ENVS.map(e=>box("envs",e,e,P.filter(p=>p.env.includes(e)).length)).join("");
  $("fAccess").innerHTML=Object.keys(ACC).map(a=>box("acc",a,ACC[a],P.filter(p=>p.access===a).length)).join("");
  syncFilterInputs();renderFeature();
}
function syncFilterInputs(){document.querySelectorAll("#filters input[data-f]").forEach(c=>c.checked=S[c.dataset.f].has(c.value));$("maxp").value=S.max;$("q").value=S.q}

/* Katalog */
function filtered(){
  const q=S.q.trim().toLowerCase();
  const r=P.filter(p=>(S.type==="alle"||p.type===S.type)&&(!S.areas.size||S.areas.has(p.area))&&(!S.models.size||S.models.has(p.model))&&(!S.envs.size||p.env.some(e=>S.envs.has(e)))&&(!S.acc.size||S.acc.has(p.access))&&p.cents<=S.max*100
    &&(!q||[p.name,p.desc,p.vendor,p.area,TYPES[p.type],MODELS[p.model],...p.feat,...(p.pv==="bundle"?[]:X[p.id])].join(" ").toLowerCase().includes(q)));
  const f={order:(a,b)=>a.order-b.order,asc:(a,b)=>a.cents-b.cents||a.order-b.order,desc:(a,b)=>b.cents-a.cents||a.order-b.order}[S.sort];
  return r.sort(f);
}
const cardHTML=p=>`<article class="card">
  <a class="thumb" href="${pageUrl(p.id)}" aria-label="Details zu ${esc(p.name)}" tabindex="-1">${preview(p)}</a>
  <div class="ch">${appIcon(p)}<div><h3><a href="${pageUrl(p.id)}">${esc(p.name)}</a></h3><span class="by">${esc(p.vendor)}${ico("badge")}</span></div><button class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="${esc(p.name)} merken">${ico("heart")}</button></div>
  <p>${esc(p.desc)}</p>
  <div class="meta">${accHTML(p.access)}</div>
  <div class="buyrow"><span class="price">${priceHTML(p)}</span><button class="add ${cart[p.id]?"in":""}" data-add="${p.id}"${dis(p.id)} aria-label="${esc(p.name)} in den Warenkorb legen${cart[p.id]?", bereits "+cart[p.id]+" im Warenkorb":""}">${cart[p.id]?`${ico("check")} Im Warenkorb`:"In den Warenkorb"}</button></div>
</article>`;
let lastSig=null,liveT;
function announce(m){clearTimeout(liveT);liveT=setTimeout(()=>{$("live").textContent="";setTimeout(()=>$("live").textContent=m,30)},350)}
const motion=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
function render(){
  renderCats();
  const r=filtered();
  $("rtitle").textContent=(S.type==="alle"?"Alle Werkzeuge":TYPES[S.type])+" ("+r.length+")";
  const sig=JSON.stringify([S.q,S.type,[...S.areas],[...S.models],[...S.envs],[...S.acc],S.max,S.sort]);if(lastSig!==null&&sig!==lastSig)announce(r.length?`${r.length} ${r.length===1?"Werkzeug":"Werkzeuge"} gefunden`:"Keine Treffer");lastSig=sig;
  $("maxv").textContent=S.max>=250?"beliebig":fmt(S.max*100);
  const chips=[];
  if(S.q)chips.push(["q","",`Suche: „${S.q}“`]);
  for(const k of ["areas","models","envs","acc"])for(const v of S[k])chips.push([k,v,k==="models"?MODELS[v]:k==="acc"?"Zugriff "+ACC[v].toLowerCase():v]);
  if(S.max<250)chips.push(["max","",`bis ${fmt(S.max*100)}`]);
  $("chips").innerHTML=chips.map(([k,v,l])=>`<button class="chip" data-chip="${k}" data-v="${esc(v)}" aria-label="Filter entfernen: ${esc(l)}">${esc(l)} ×</button>`).join("")+(chips.length>1?`<button class="rm" data-resetall>Alle entfernen</button>`:"");
  $("grid").innerHTML=r.length?r.map(cardHTML).join(""):`<div class="empty"><h3>Keine Treffer</h3><p class="note" id="emptyMsg"></p><button class="btn dark" data-resetall>Filter und Suche zurücksetzen</button></div>`;
  if(!r.length)$("emptyMsg").textContent=S.q?`Für „${S.q}“ gibt es mit diesen Filtern kein Werkzeug. Versuche einen allgemeineren Begriff.`:"Mit diesen Filtern gibt es kein Werkzeug.";
  $("ftoggle").innerHTML=ico("filter")+"Filter"+(chips.length?" ("+chips.length+")":"");
}
function resetAll(){Object.assign(S,{q:"",type:"alle",max:250});["areas","models","envs","acc"].forEach(k=>S[k].clear());$("q2").value="";syncFilterInputs();render()}

/* Produktseiten: Der Inhalt steht im HTML der jeweiligen Seite (produkte/<id>.html). Hier liegt nur die Bedienung. */
const PRODUCT=document.getElementById("product");
let seats=1;
function updateSeats(){
  if(!PRODUCT)return;const p=byId[PRODUCT.dataset.id];
  document.querySelectorAll(".seats button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.seat===seats));
  $("seatN").textContent=seats;$("seatW").textContent=seats>1?"Plätze":"Platz";
  $("seatTot").textContent=fmt(p.cents*seats)+(p.model==="abo"?" / Monat":"");
}
function showView(v){
  document.querySelectorAll("#gmain [data-view]").forEach(d=>{d.hidden=d.dataset.view!==v});
  document.querySelectorAll("[data-gview]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.gview===v));
}
/* Zustand der Schaltflächen auf Produktseiten und in den Karten "Passt dazu" an Warenkorb und Merkliste angleichen */
function syncPage(){
  document.querySelectorAll("#product button.add[data-add]").forEach(b=>{const id=b.dataset.add,p=byId[id],n=cart[id]||0;
    b.classList.toggle("in",!!n);b.innerHTML=n?`${ico("check")} Im Warenkorb`:"In den Warenkorb";b.disabled=!canBuy(id);
    b.setAttribute("aria-label",`${p.name} in den Warenkorb legen${n?", bereits "+n+" im Warenkorb":""}`)});
  document.querySelectorAll("#product button.fav[data-fav]").forEach(b=>b.setAttribute("aria-pressed",favs.includes(b.dataset.fav)));
  if(PRODUCT){const id=PRODUCT.dataset.id,n=cart[id]||0;
    $("dAdd").textContent=n?"Weitere hinzufügen":"In den Warenkorb";$("dAdd").disabled=!canBuy(id);
    const ic=$("inCart");ic.hidden=!n;ic.innerHTML=n?`${ico("check")} Bereits ${n} im Warenkorb · <a href="#" data-cartlink>ansehen</a>`:""}
}
/* Startseite: Sprungziele; alte Adressen (#produkt-ID) führen auf die neuen Produktseiten */
function route(){
  const m=location.hash.match(/^#produkt-([a-z0-9]+)$/);
  if(m&&byId[m[1]]){location.replace(pageUrl(m[1]));return}
  if(!HOME)return;
  renderRecent();
  const t=location.hash.slice(1);const el=t&&document.getElementById(t);if(el&&$("homeView").contains(el))el.scrollIntoView();
}

/* Warenkorb, Merkliste */
/* Zähler im Kopf (mit Text für Screenreader) – schreibt nichts in den Speicher */
function cartCount(){const n=Object.values(cart).reduce((a,b)=>a+b,0);$("cnt").textContent=n;$("cnt").dataset.n=n;
  $("openCart").setAttribute("aria-label",n?`Warenkorb öffnen, ${n} ${n>1?"Plätze":"Platz"} enthalten`:"Warenkorb öffnen")}
function favCount(){const n=favs.filter(id=>!byId[id].off).length;$("favCnt").textContent=n||"";$("favCnt").dataset.n=n;
  $("openFav").setAttribute("aria-label",n?`Merkliste öffnen, ${n} gemerkt`:"Merkliste öffnen")}
/* Speichern: nur bei Änderungen durch Nutzende; ein leerer Warenkorb entfernt den Eintrag ganz */
function save(){const has=Object.keys(cart).length;if(has)store.set("aimn-cart",cart);else{store.remove("aimn-cart");coupon=null}
  if(coupon)store.set("aimn-coupon",coupon);else store.remove("aimn-coupon");cartCount()}
function saveFav(){if(favs.length)store.set("aimn-fav",favs);else store.remove("aimn-fav");favCount()}
/* Rechnung in ganzen Cent: Zeilensumme, 10 % Gutschein (kaufmännisch gerundet), enthaltene MwSt. 19 % */
/* Nicht mehr aktive Produkte (laut Datenbank) zählen nicht mit; sie stehen in "gone" und werden im Warenkorb als nicht erhältlich gezeigt */
function totals(){const all=Object.entries(cart).map(([id,q])=>({p:byId[id],q,line:byId[id].cents*q}));
  const items=all.filter(i=>!i.p.off),gone=all.filter(i=>i.p.off);
  const sub=items.reduce((a,i)=>a+i.line,0);
  const disc=coupon?Math.floor((sub+5)/10):0;
  const total=sub-disc;
  const vat=Math.round(total*19/119);
  return {items,gone,sub,disc,total,vat,abo:items.some(i=>i.p.model==="abo")}}
/* Zur Kasse nur mit Datenbankpreisen und ohne nicht mehr erhältliche Produkte */
/* Der Admin verwaltet und bestellt nicht selbst (prüft auch die Datenbank in place_order) */
let shopAdmin=false;
const canCheckout=t=>dbState==="ok"&&t.items.length>0&&!t.gone.length&&!shopAdmin;
const unitText=p=>fmt(p.cents)+(p.model==="abo"?" pro Monat":"")+" je Platz";
const platz=n=>`${n} ${n>1?"Plätze":"Platz"}`;
/* Statusmeldung im Warenkorb-Fenster: sichtbar und per Screenreader (role="status") */
function cartStatus(m){const els=[$("cStatus"),$("cpStatus")].filter(Boolean);els.forEach(el=>{el.textContent=""});setTimeout(()=>{els.forEach(el=>{el.textContent=m})},30)}
/* Warenkorb zeigen: auf der Warenkorb-Seite ist er schon da, sonst öffnet sich das Fenster */
function showCart(){renderCart();trackCart();if(CARTPAGE){$("dTitle").focus();return}$("cStatus").textContent="";openPanel("cart")}
let undo=null;
function add(id,q=1){if(!canBuy(id)){toast(dbState==="ok"?"Dieses Werkzeug ist derzeit nicht erhältlich.":"Gerade nicht möglich: Die aktuellen Preise sind noch nicht geladen.");return}const cur=cart[id]||0;if(cur+q>10){toast("Höchstens 10 Plätze je Werkzeug");return}cart[id]=cur+q;save();refresh();track("add_to_cart",{item:id,qty:q,value:byId[id].cents*q});toast(`„${byId[id].name}“ liegt im Warenkorb (${platz(cart[id])})`,null,"Ansehen",showCart)}
function setQty(id,q){
  if(q>10){cartStatus("Höchstens 10 Plätze je Werkzeug.");return}
  if(q<1){cartStatus("Mindestens 1 Platz. Zum Entfernen „Entfernen“ wählen.");return}
  const old=cart[id]||0;cart[id]=q;save();refresh();
  if(q!==old){const d=Math.abs(q-old);track(q>old?"add_to_cart":"remove_from_cart",{item:id,qty:d,value:byId[id].cents*d})}
  cartStatus(`Menge geändert: ${byId[id].name}, ${platz(q)}, ${fmt(byId[id].cents*q)}. Gesamtsumme ${fmt(totals().total)}.`)}
function removeItem(id){const q=cart[id]||0;delete cart[id];save();refresh();if(q)track("remove_from_cart",{item:id,qty:q,value:byId[id].cents*q})}
function toggleFav(id){const on=favs.includes(id);favs=on?favs.filter(x=>x!==id):[id,...favs];saveFav();refresh();toast(on?"Von der Merkliste entfernt":"Auf der Merkliste gespeichert, ohne Konto")}
function focusKey(el){if(!el||el===document.body)return null;const scope=el.closest("#product,#grid,#feature,#cBody,#cpBody,#fBody");if(!scope)return el.id?"#"+el.id:null;for(const a of ["fav","add","seat","gview","qty","rm"]){if(el.dataset[a]!==undefined)return `#${scope.id} [data-${a}="${CSS.escape(el.dataset[a])}"]${el.dataset.d?`[data-d="${el.dataset.d}"]`:""}`}return el.id?"#"+el.id:null}
function keepFocus(fn){const k=focusKey(document.activeElement);fn();const lost=!document.activeElement||document.activeElement===document.body||!document.activeElement.isConnected;if(k&&lost){const n=document.querySelector(k);if(n&&n.getClientRects().length)n.focus({preventScroll:true})}}
function refresh(){keepFocus(refreshNow)}
function refreshNow(){if(HOME){render();renderFeature()}syncPage();if(CARTPAGE||$("cart").classList.contains("open"))renderCart();if($("favs").classList.contains("open"))renderFavs()}
function sumTable(t){return `<table class="sum"><tr><td>Zwischensumme</td><td class="price">${fmt(t.sub)}</td></tr>${t.disc?`<tr><td>Gutschein DEMO10 (−10 %)</td><td class="price">−${fmt(t.disc)}</td></tr>`:""}<tr><td>Lieferung</td><td>digital, kostenlos</td></tr><tr class="tot"><td>Gesamtsumme (heute fällig)</td><td class="price">${fmt(t.total)}</td></tr><tr><td class="note">enthält 19 % MwSt.</td><td class="note price">${fmt(t.vat)}</td></tr></table>${t.abo?'<p class="note">Abo-Preise gelten pro Platz und Monat. In der Summe ist der erste Monat enthalten; danach fiele der Abo-Preis monatlich an, hier nur simuliert.</p>':""}`}
/* Eine Funktion für beide Ansichten: Auf warenkorb.html füllt sie die Seite (#cpBody), sonst das Fenster (#cBody).
   So gibt es immer nur eine Ansicht mit diesen Bedienelementen und keine doppelten IDs. */
function renderCart(){
  const t=totals(),box=CARTPAGE?$("cpBody"):$("cBody");
  const more=CARTPAGE?`<a class="btn ghost" href="${BASE}index.html#katalog">Weiter einkaufen</a>`:`<button class="btn ghost" data-close>Weiter einkaufen</button>`;
  /* Platzhalter "Angemeldet als …": den Namen setzt cartWho() danach nur als Text ein */
  const who=`<p class="cartwho" id="cartWho" hidden></p>`;
  if(!t.items.length&&!t.gone.length){box.innerHTML=who+`<div style="padding:32px 0;text-align:center"><p style="font-weight:600;margin:0 0 6px">Dein Warenkorb ist leer.</p><p class="note">Stöbere im Katalog oder starte mit einem kostenlosen Werkzeug.</p><div style="margin-top:8px">${more.replace('btn ghost','btn dark')}</div></div>`;if(whoReady)cartWho();return}
  box.innerHTML=who+t.items.map(({p,q,line})=>`<div class="line">${appIcon(p)}<div><h4><a href="${pageUrl(p.id)}">${esc(p.name)}</a></h4><span class="note">${MODELS[p.model]} · Einzelpreis ${unitText(p)} × ${platz(q)}</span><div class="row"><span class="qty"><button data-qty="${p.id}" data-d="-1"${q<=1?' aria-disabled="true"':""} aria-label="Ein Platz weniger (mindestens 1)">−</button><span>${q}</span><button data-qty="${p.id}" data-d="1"${q>=10?' aria-disabled="true"':""} aria-label="Ein Platz mehr (höchstens 10)">+</button></span><button class="rm" data-rm="${p.id}">Entfernen</button></div></div><b class="price"><span class="sr">Zeilensumme </span>${fmt(line)}</b></div>`).join("")
  +t.gone.map(({p})=>`<div class="line gone">${appIcon(p)}<div><h4>${esc(p.name)}</h4><span class="note">Nicht mehr erhältlich, wird nicht berechnet. Bitte entfernen, um zur Kasse zu gehen.</span><div class="row"><button class="rm" data-rm="${p.id}">Entfernen</button></div></div><span></span></div>`).join("")
  +`<div class="coupon"><label class="sr" for="cpn">Gutscheincode</label><input id="cpn" aria-describedby="cpnErr" placeholder="Gutscheincode" maxlength="20" value="${coupon?"DEMO10":""}" ${coupon?"disabled":""}><button class="btn" id="cpnBtn" type="button">${coupon?"Entfernen":"Einlösen"}</button></div><span class="err" id="cpnErr" aria-live="polite"></span>`
  +sumTable(t)+(dbState!=="ok"?`<p class="note">${dbState==="laden"?"Die aktuellen Preise werden geladen …":"Die Kasse ist gesperrt, bis die aktuellen Preise aus der Datenbank geladen sind."}</p>`:"")
  +(shopAdmin?`<p class="note" role="status">Du bist als <b>Admin</b> angemeldet: Admins verwalten den Shop und bestellen nicht selbst. Zum Testen bitte abmelden oder ein Kundenkonto nutzen (z. B. im InPrivate-Fenster).</p>`:"")+`<button class="btn buy cta" id="toCheckout"${canCheckout(t)?"":" disabled"}>Zur Kasse</button>${more}`+(CARTPAGE?"":`<a class="btn ghost" href="${BASE}warenkorb.html">Warenkorb als eigene Seite öffnen</a>`);
  if(whoReady)cartWho();
}
function renderFavs(){
  const l=favs.filter(id=>!byId[id].off);
  $("fBody").innerHTML=l.length?l.map(id=>{const p=byId[id];return `<div class="line">${appIcon(p)}<div><h4><a href="${pageUrl(id)}">${esc(p.name)}</a></h4><span class="note">${priceHTML(p)}</span><div class="row"><button class="btn" data-add="${id}" style="min-height:40px"${dis(id)}>${cart[id]?"Noch einmal hinzufügen":"In den Warenkorb"}</button><button class="rm" data-fav="${id}">Entfernen</button></div></div><span></span></div>`}).join("")+`<p class="note">Deine Merkliste wird nur in diesem Browser gespeichert. Ein Konto ist nicht nötig.</p>`
  :`<div style="padding:32px 0;text-align:center"><p style="font-weight:600;margin:0 0 6px">Noch nichts gemerkt.</p><p class="note">Tippe auf das Herz bei einem Werkzeug, um es hier zu sammeln.</p></div>`;
}

/* Overlays */
let lastFocus=null;
function setInert(on){document.querySelectorAll("[data-bg]").forEach(el=>{if(on)el.setAttribute("inert","");else el.removeAttribute("inert")})}
function openPanel(id){if(id==="cart")$("cStatus").textContent="";closePanels(true);setInert(true);$("toast").classList.remove("show");lastFocus=document.activeElement;$("ov").classList.add("open");$(id).classList.add("open");document.body.style.overflow="hidden";$(id).querySelector(".x").focus()}
function closePanels(keep){document.querySelectorAll(".panel.open").forEach(p=>p.classList.remove("open"));setInert(false);$("ov").classList.remove("open");document.body.style.overflow="";if(!keep&&lastFocus&&lastFocus.focus&&document.contains(lastFocus))lastFocus.focus()}

/* Kasse */
const K={step:1,data:{},pay:"rechnung"};
const FIELDS=[["first","Vorname","given-name"],["last","Nachname","family-name"],["email","E-Mail","email","full"],["company","Firma (optional)","organization","full"],["street","Straße und Hausnummer","street-address","full"],["zip","PLZ","postal-code"],["city","Ort","address-level2"]];
function validate(d){const e={};const nm=/^[\p{L} .'-]{2,40}$/u;
  if(!nm.test(d.first||""))e.first="Bitte Vornamen angeben (2 bis 40 Buchstaben).";
  if(!nm.test(d.last||""))e.last="Bitte Nachnamen angeben.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email||""))e.email="Bitte eine gültige E-Mail-Adresse angeben, z. B. max@beispiel.de.";
  if((d.company||"").length>60)e.company="Höchstens 60 Zeichen.";
  if(!/^.{3,60}$/.test(d.street||""))e.street="Bitte Straße und Hausnummer angeben.";
  if(!/^\d{5}$/.test(d.zip||""))e.zip="PLZ hat 5 Ziffern.";
  if(!nm.test(d.city||""))e.city="Bitte Ort angeben.";
  return e}
const luhn=n=>{let s=0,alt=false;for(let i=n.length-1;i>=0;i--){let d=+n[i];if(alt){d*=2;if(d>9)d-=9}s+=d;alt=!alt}return s%10===0};
const free=()=>totals().total===0;
function stepsHTML(){return `<ol class="ksteps" aria-label="Fortschritt der Bestellung">${["Kontakt","Zahlung","Prüfen","Fertig"].map((s,i)=>`<li class="${K.step===i+1?"on":K.step>i+1?"past":""}"${K.step===i+1?' aria-current="step"':""}>${i+1}. ${s}${K.step>i+1?'<span class="sr"> (erledigt)</span>':""}</li>`).join("")}</ol>`}
function renderCheckout(){
  const t=totals();
  const side=`<aside><h3>Deine Bestellung</h3>${t.items.map(({p,q,line})=>`<div class="oi">${appIcon(p,"sm")}<span>${q} × ${esc(p.name)} <small class="note">(${unitText(p)})</small></span><b class="price">${fmt(line)}</b></div>`).join("")}${sumTable(t)}</aside>`;
  let main="";
  if(K.step===1){
    main=`<h2 class="kh" tabindex="-1" style="font-size:26px;margin-bottom:6px">Kontakt und Rechnungsadresse</h2><p class="note" style="margin:0 0 16px">Kein Konto nötig. Pflichtfelder sind mit * markiert.</p><div class="alert">${ico("alert")}<span>Bitte nur erfundene Testdaten eingeben, z. B. Max Mustermann. Name, E-Mail und Adresse werden mit der Bestellung in unserer Datenbank gespeichert (<a href="${BASE}datenschutz.html#bestellung">Datenschutz</a>).</span></div><form class="f" id="addr" novalidate>${FIELDS.map(([k,l,ac,full])=>`<div class="${full?"full":""}"><label for="k_${k}">${l}${k==="company"?"":" *"}</label><input id="k_${k}" name="${k}" autocomplete="${ac}" ${k==="email"?'type="email"':k==="zip"?'inputmode="numeric" maxlength="5"':'maxlength="60"'} value="${esc(K.data[k]||"")}" aria-describedby="e_${k}" ${k==="company"?"":'aria-required="true"'}><span class="err" id="e_${k}" aria-live="polite"></span></div>`).join("")}<div class="full"><button class="btn buy cta" type="submit">${free()?"Weiter zur Prüfung":"Weiter zur Zahlung"}</button></div></form>`;
  }else if(K.step===2){
    main=`<h2 class="kh" tabindex="-1" style="font-size:26px;margin-bottom:16px">Zahlungsart</h2><div class="alert">${ico("alert")}<span>Simulation: Es wird keine Zahlung ausgeführt und nichts übertragen.</span></div><form id="payf" novalidate><div class="pay">
    <label><input type="radio" name="pay" value="rechnung" ${K.pay==="rechnung"?"checked":""}><span>Rechnung<small>Zahlbar in 14 Tagen (Demo)</small></span></label>
    <label><input type="radio" name="pay" value="karte" ${K.pay==="karte"?"checked":""}><span>Kreditkarte<small>Nur die Testkarte wird angenommen</small></span></label>
    <label><input type="radio" name="pay" value="wallet" ${K.pay==="wallet"?"checked":""}><span>AIMN Demo-Wallet<small>Fiktives Guthaben</small></span></label></div>
    <div id="cardf" class="f" style="margin-top:16px;${K.pay==="karte"?"":"display:none"}">${K.last4?'<p class="note full" style="margin:0">Kartendaten werden nicht zwischengespeichert. Bitte erneut eingeben.</p>':""}<div class="full"><label for="k_card">Kartennummer *</label><input id="k_card" aria-describedby="e_card" aria-required="true" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="4242 4242 4242 4242"><span class="err" id="e_card"></span></div><div><label for="k_exp">Gültig bis (MM/JJ) *</label><input id="k_exp" aria-describedby="e_exp" aria-required="true" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="12/29"><span class="err" id="e_exp"></span></div><div><label for="k_cvc">Prüfziffer *</label><input id="k_cvc" aria-describedby="e_cvc" aria-required="true" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="123"><span class="err" id="e_cvc"></span></div></div>
    <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap"><button type="button" class="btn" id="back" style="flex:1">Zurück</button><button class="btn buy" type="submit" style="flex:2;min-height:50px">Weiter zur Prüfung</button></div></form>`;
  }else if(K.step===3){
    const d=K.data;
    main=`<h2 class="kh" tabindex="-1" style="font-size:26px">Bestellung prüfen</h2><div class="rev"><h3>Rechnungsadresse <button class="rm" data-goto="1">Ändern</button></h3><p>${esc(d.first)} ${esc(d.last)}${d.company?"<br>"+esc(d.company):""}<br>${esc(d.street)}<br>${esc(d.zip)} ${esc(d.city)}<br>${esc(d.email)}</p>
    <h3>Zahlung ${free()?"":'<button class="rm" data-goto="2">Ändern</button>'}</h3><p>${free()?"Keine Zahlung nötig, alles kostenlos":K.pay==="karte"?"Testkarte, endet auf "+esc(K.last4):K.pay==="wallet"?"AIMN Demo-Wallet":"Rechnung"}</p></div>
    <label class="check"><input type="checkbox" id="agb" aria-describedby="e_agb" aria-required="true"> Ich habe die fiktiven AGB, die Widerrufsbelehrung und die Datenschutzhinweise gelesen. Mir ist klar, dass dies eine Demo ist.</label><span class="err" id="e_agb"></span>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn" id="back" style="flex:1">Zurück</button><button class="btn buy" id="place" style="flex:2;min-height:52px;font-size:17px">${free()?"Jetzt kostenlos bestellen":"Zahlungspflichtig bestellen"} (Demo)</button></div>`;
  }else{
    $("kBody").innerHTML=stepsHTML()+`<div class="done"><span class="ok">${ico("check")}</span><h2 class="kh" tabindex="-1">Danke, ${esc(K.data.first)}. Deine Demo-Bestellung ist eingegangen.</h2><p>Bestellnummer <b class="num">${K.order}</b> · Gesamt <b class="price">${fmt(K.paid)}</b></p><p class="note">Deine Bestellung ist als Beleg in unserer Datenbank gespeichert${K.mine?" und erscheint unter „Mein Konto“":""}. Es wurde keine echte Zahlung ausgelöst und keine E-Mail versendet.</p><button class="btn dark" id="again" style="margin-top:12px">Weiter einkaufen</button></div>`;
    return;
  }
  $("kBody").innerHTML=stepsHTML()+`<div class="co"><div>${main}</div>${side}</div>`;
}
function focusStep(){const h=document.querySelector("#kBody .kh");if(h)h.focus()}
function startCheckout(){if(!canCheckout(totals()))return;if(authUser&&typeof authUser.email==="string"&&!K.data.email)K.data.email=authUser.email;K.step=1;renderCheckout();openPanel("checkout");const t=totals();track("begin_checkout",{qty:t.items.length,value:t.total})}

/* Ereignisse */
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");if(!t)return;
  const ds=t.dataset;
  if(ds.add){add(ds.add);return}
  if(ds.fav){toggleFav(ds.fav);return}
  if(ds.seat){seats=+ds.seat;updateSeats();return}
  if(ds.gview){showView(ds.gview);return}
  if(ds.type){S.type=ds.type;render();if(t.tagName==="A"){e.preventDefault();location.hash="katalog";route()}return}
  if(ds.pop){S.q=ds.pop==="Kostenlos"?"":ds.pop;if(ds.pop==="Kostenlos"){S.models.add("frei")}syncFilterInputs();render();$("katalog").scrollIntoView({behavior:motion()});return}
  if(ds.coll){resetAll();const c=COLL.find(x=>x.k===ds.coll);const [k,v]=Object.entries(c.f)[0];S[k].add(v);syncFilterInputs();render();$("katalog").scrollIntoView({behavior:motion()});return}
  if(ds.chip){const k=ds.chip,v=ds.v;if(k==="q")S.q="";else if(k==="max")S.max=250;else S[k].delete(v);syncFilterInputs();render();return}
  if(t.hasAttribute("data-consent")){showConsent(true);return}
  if(t.hasAttribute("data-resetall")){resetAll();return}
  if(t.hasAttribute("data-cartlink")){e.preventDefault();showCart();return}
  if(t.hasAttribute("data-close")){if(t.tagName==="A")e.preventDefault();closePanels();return}
  if(ds.qty){setQty(ds.qty,(cart[ds.qty]||0)+ +ds.d);return}
  if(ds.rm){const id=ds.rm,q=cart[id],n=byId[id].name;removeItem(id);toast(`„${n}“ entfernt`,null,"Rückgängig",()=>{cart[id]=q;save();refresh();track("add_to_cart",{item:id,qty:q,value:byId[id].cents*q})});return}
  if(ds.goto){K.step=+ds.goto;renderCheckout();focusStep();return}
  switch(t.id){
    case "home":if(!HOME)break;e.preventDefault();closePanels();resetAll();history.pushState(null,"",location.pathname+location.search);route();window.scrollTo(0,0);break;
    case "openCart":showCart();break;
    case "openFav":renderFavs();openPanel("favs");break;
    case "toCheckout":startCheckout();break;
    case "dAdd":{add(PRODUCT.dataset.id,seats);break}
    case "cpnBtn":{if(coupon){coupon=null;save();renderCart();break}const v=$("cpn").value.trim().toUpperCase();if(v==="DEMO10"){coupon="DEMO10";save();renderCart();toast("Gutschein eingelöst: 10 % Rabatt")}else{$("cpnErr").textContent="Dieser Code ist ungültig. Zum Testen: DEMO10"}break}
    case "reset":resetAll();break;
    case "ftoggle":{const o=$("filters").classList.toggle("show");t.setAttribute("aria-expanded",o);break}
    case "back":K.step=K.step===3&&free()?1:K.step-1;renderCheckout();focusStep();break;
    case "place":{if(!canCheckout(totals())){$("e_agb").textContent="Bestellen ist gerade nicht möglich: Die aktuellen Preise sind nicht geladen.";break}if(!$("agb").checked){$("e_agb").textContent="Bitte bestätige die Hinweise.";$("agb").focus();break}
      t.disabled=true;t.textContent="Bestellung wird gespeichert …";$("e_agb").textContent="";placeOrder();break}
    case "again":closePanels();break;
    case "consentYes":{const was=consent();setConsent(true);hideConsent();abApply();toast("Danke. Die Statistik ist eingeschaltet.");if(was!==true)trackPageStart();break}
    case "consentNo":setConsent(false);hideConsent();abApply();toast("Die Statistik ist ausgeschaltet. Es wird nichts gezählt.");break;
    case "toastAct":if(undo){undo();undo=null}$("toast").classList.remove("show");break;
  }
});
$("ov").addEventListener("click",()=>closePanels());
$("skip").addEventListener("click",e=>{e.preventDefault();($("homeH1")||$("dTitle")).focus()});
/* Menü-Schaltfläche (unter 1020 px) */
function mainMenu(open,focusBtn){$("mainnav").classList.toggle("open",open);$("menuBtn").setAttribute("aria-expanded",open);if(!open&&focusBtn)$("menuBtn").focus()}
$("menuBtn").addEventListener("click",()=>mainMenu(!$("mainnav").classList.contains("open")));
$("mainnav").addEventListener("click",e=>{if(e.target.closest("a"))mainMenu(false)});
if(window.matchMedia)matchMedia("(min-width:1021px)").addEventListener("change",e=>{if(e.matches)mainMenu(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&$("mainnav").classList.contains("open")){mainMenu(false,true);return}
  if(e.key==="Escape"&&!$("thMenu").hidden){thMenu(false);$("thBtn").focus();return}
  if(e.key==="Escape"&&document.querySelector(".panel.open"))closePanels();
  const op=document.querySelector(".panel.open");
  if(e.key==="Tab"&&op){const f=[...op.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,[tabindex]:not([tabindex="-1"])')].filter(x=>x.getClientRects().length);if(!f.length)return;const first=f[0],last=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===first||!op.contains(document.activeElement))){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&(document.activeElement===last||!op.contains(document.activeElement))){e.preventDefault();first.focus()}}
  if(!$("thMenu").hidden&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();const it=[...document.querySelectorAll("[data-theme-pick]")];let i=it.indexOf(document.activeElement);i=(i+(e.key==="ArrowDown"?1:-1)+it.length)%it.length;it[i].focus()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("q").focus();$("q").select()}
});
document.addEventListener("submit",e=>{
  e.preventDefault();const id=e.target.id;
  if(id==="chatForm"){chatSubmit($("chatIn").value);return}
  if(id==="chatContact"){contactSubmit();return}
  if(e.target.dataset.cms){cmsSave(e.target.dataset.cms);return}   /* Verwaltung, Reiter „Inhalte“ */
  if(id==="sform"||id==="hform"){const v=(id==="hform"?$("q2"):$("q")).value.slice(0,60).trim();
    if(!HOME){location.href=`${BASE}index.html?q=${encodeURIComponent(v)}#katalog`;return}
    S.q=v;$("q").value=S.q;render();$("katalog").scrollIntoView({behavior:motion()});return}
  if(id==="addr"){
    const d={};FIELDS.forEach(([k])=>d[k]=$("k_"+k).value.trim());
    const er=validate(d);FIELDS.forEach(([k])=>{$("e_"+k).textContent=er[k]||"";$("k_"+k).setAttribute("aria-invalid",!!er[k])});
    K.data=d;if(Object.keys(er).length){$("k_"+Object.keys(er)[0]).focus();return}
    K.step=free()?3:2;renderCheckout();focusStep();return}
  if(id==="payf"){
    if(K.pay==="karte"){
      const n=$("k_card").value.replace(/\s/g,""),x=$("k_exp").value.trim(),c=$("k_cvc").value.trim();let ok=true;
      const m=x.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);const now=new Date();const future=m&&(2000+ +m[2]>now.getFullYear()||(2000+ +m[2]===now.getFullYear()&&+m[1]>=now.getMonth()+1));
      const set=(k,msg)=>{$("e_"+k).textContent=msg;$("k_"+k).setAttribute("aria-invalid",!!msg);if(msg)ok=false};
      set("card",!/^\d{16}$/.test(n)||!luhn(n)?"Diese Kartennummer ist ungültig.":n!=="4242424242424242"?"Nur die Testkarte 4242 4242 4242 4242 ist erlaubt.":"");
      set("exp",future?"":"Bitte im Format MM/JJ und in der Zukunft.");
      set("cvc",/^\d{3,4}$/.test(c)?"":"3 oder 4 Ziffern.");
      if(!ok)return;K.last4=n.slice(-4);
    }
    K.step=3;renderCheckout();focusStep();return}
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.f){t.checked?S[t.dataset.f].add(t.value):S[t.dataset.f].delete(t.value);render()}
  else if(t.name==="pay"){K.pay=t.value;$("cardf").style.display=K.pay==="karte"?"":"none"}
  else if(t.id==="sort"){S.sort=t.value;render()}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="maxp"){S.max=+t.value;render()}
  if(t.id==="q"&&HOME){S.q=t.value.slice(0,60);render()}
  if(t.id==="k_card"){t.value=t.value.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ")}
  if(t.id==="k_exp"){let v=t.value.replace(/\D/g,"").slice(0,4);if(v.length>2)v=v.slice(0,2)+"/"+v.slice(2);t.value=v}
});
let tt;
function toast(m,_,act,fn){const el=$("toast");$("toastMsg").textContent=m;const b=$("toastAct");b.hidden=!act;if(act)b.textContent=act;undo=fn||null;el.classList.remove("show");void el.offsetWidth;el.classList.add("show");clearTimeout(tt);toastMs=act?8000:3000;tt=setTimeout(()=>el.classList.remove("show"),toastMs)}
let toastMs=3000;
["mouseenter","focusin"].forEach(ev=>$("toast").addEventListener(ev,()=>clearTimeout(tt)));
["mouseleave","focusout"].forEach(ev=>$("toast").addEventListener(ev,()=>{clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("show"),toastMs)}));
HOME&&window.addEventListener("hashchange",route);
/* Darstellung: Hell (Standard), Dunkel, Automatisch */
const mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
function applyTheme(pref,persist){
  if(pref!=="dark"&&pref!=="system")pref="light";
  const dark=pref==="dark"||(pref==="system"&&!!mq&&mq.matches);
  const r=document.documentElement;r.dataset.mode=dark?"dark":"light";r.dataset.pref=pref;
  if(persist){try{localStorage.setItem("aimn-theme",pref)}catch(e){}}
  document.querySelectorAll("[data-theme-pick]").forEach(b=>b.setAttribute("aria-checked",b.dataset.themePick===pref));
  $("thBtn").setAttribute("aria-label",`Darstellung wählen, aktuell ${pref==="system"?"automatisch ("+(dark?"dunkel":"hell")+")":dark?"dunkel":"hell"}`);
}
function thMenu(open){$("thMenu").hidden=!open;$("thBtn").setAttribute("aria-expanded",open);if(open)(document.querySelector('[data-theme-pick][aria-checked="true"]')||document.querySelector("[data-theme-pick]")).focus()}
$("thBtn").addEventListener("click",e=>{e.stopPropagation();thMenu($("thMenu").hidden)});
$("thMenu").addEventListener("click",e=>{const b=e.target.closest("[data-theme-pick]");if(!b)return;e.stopPropagation();applyTheme(b.dataset.themePick,true);thMenu(false);$("thBtn").focus()});
document.addEventListener("click",e=>{if(!$("thMenu").hidden&&!e.target.closest(".thm"))thMenu(false)},true);
if(mq){const h=()=>{if(document.documentElement.dataset.pref==="system")applyTheme("system",false)};mq.addEventListener?mq.addEventListener("change",h):mq.addListener(h)}
window.addEventListener("storage",e=>{if(e.key==="aimn-theme")applyTheme(e.newValue,false);if(e.key===null||e.key==="aimn-cart"||e.key==="aimn-fav"||e.key==="aimn-coupon"){loadState();cartCount();favCount();refreshNow()}});
/* "Zurück"/"Vorwärts" aus dem Browser-Zwischenspeicher: Warenkorb und Merkliste neu aus dem Speicher lesen */
window.addEventListener("pageshow",e=>{if(e.persisted){loadState();cartCount();favCount();refreshNow();if(HOME)renderRecent()}});
applyTheme(document.documentElement.dataset.pref,false);
/* Startseite: Suchbegriff und Produktart aus der Adresse übernehmen (?q=…&typ=…), z. B. von Produktseiten */
if(HOME){const ps=new URLSearchParams(location.search);const q0=(ps.get("q")||"").slice(0,60).trim();
  if(q0){S.q=q0;$("q").value=q0}
  const t0=ps.get("typ");if(t0&&Object.hasOwn(TYPES,t0))S.type=t0}
/* Produktseite: Ansicht merken ("zuletzt angesehen") */
if(PRODUCT&&byId[PRODUCT.dataset.id]){const id=PRODUCT.dataset.id;recent=[id,...recent.filter(x=>x!==id)].slice(0,6);store.set("aimn-recent",recent)}
cartCount();favCount();if(HOME){renderHome();render()}if(CARTPAGE)renderCart();route();syncPage();

/* ===== Datenbank (Supabase): Katalog laden =====
   Werte aus der Datenbank werden geprüft und nur als Text eingesetzt (textContent oder esc()), nie als HTML.
   Ohne Antwort bleiben die Rückfallwerte stehen, "In den Warenkorb" und die Kasse sind dann gesperrt. */
const DB_TIMEOUT=8000;
let db=null;
/* Ein gemeinsamer Client für die ganze Website (später auch für Registrieren und Anmelden) */
function dbClient(){
  if(db)return db;
  const c=window.AIMN_DB||{},url=String(c.url||""),key=String(c.key||"");
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)){console.warn("AIMN: Project URL fehlt oder ist ungültig (js/supabase-config.js).");return null}
  if(!key.startsWith("sb_publishable_")){console.warn("AIMN: Erlaubt ist nur der Publishable Key (sb_publishable_…). Ein Secret Key gehört nie in die Website.");return null}
  if(!window.supabase||typeof window.supabase.createClient!=="function"){console.warn("AIMN: supabase-js wurde nicht geladen.");return null}
  db=window.supabase.createClient(url,key);
  return db;
}
const str=(v,max)=>typeof v==="string"&&v.trim()!==""&&v.length<=max?v.trim():null;
const oneOf=(v,list)=>list.includes(v)?v:null;
ALL.forEach(p=>{p.env0=p.env.slice()});
/* Datenbankzeilen auf den Katalog übertragen. Nur Produkte mit eigener Seite (bekannte ID); ungültige Werte -> Rückfallwert bleibt */
function applyCatalog(rows){
  const seen=new Set();
  for(const r of rows){
    if(!r||typeof r.id!=="string"||!byId[r.id])continue;
    const p=byId[r.id];seen.add(r.id);
    p.name=str(r.name,80)??p.name;
    p.desc=str(r.description,400)??p.desc;
    const model=oneOf(r.price_model,Object.keys(MODELS));
    const cents=Number.isInteger(r.price_cents)&&r.price_cents>=0&&r.price_cents<=1000000?r.price_cents:null;
    if(model&&cents!==null&&(model==="frei")===(cents===0)){p.model=model;p.cents=cents}
    p.type=oneOf(r.type,Object.keys(TYPES))??p.type;
    p.area=oneOf(r.area,AREAS)??p.area;
    p.access=oneOf(r.access_level,Object.keys(ACC))??p.access;
    p.vendor=str(r.vendors&&r.vendors.name,60)??p.vendor;
    if(Array.isArray(r.product_environments)){
      const e=[...new Set(r.product_environments.map(x=>x&&x.environments&&x.environments.name).filter(n=>ENVS.includes(n)))];
      const rank=n=>{const i=p.env0.indexOf(n);return i<0?10+ENVS.indexOf(n):i};
      if(e.length)p.env=e.sort((a,b)=>rank(a)-rank(b));
    }
    const l=r.details&&Array.isArray(r.details.languages)?r.details.languages.map(x=>str(x,30)).filter(Boolean):[];
    if(l.length)p.lang=l.join(", ");
    if(Number.isInteger(r.sort_order)&&r.sort_order>=0)p.order=r.sort_order;
  }
  ALL.forEach(p=>{p.off=!seen.has(p.id)});
  P=ALL.filter(p=>!p.off).sort((a,b)=>a.order-b.order);
}
/* Produktseite: Felder mit data-db="…" aus dem Katalog füllen (nur textContent) */
const RELATED=PRODUCT?[...document.querySelectorAll(".related [data-add]")].map(b=>b.dataset.add):[];
const NOTE={frei:"Keine Kosten, keine Zahlungsdaten nötig",einmal:"einmalig pro Platz, inkl. 19 % MwSt.",abo:"pro Platz und Monat, monatlich kündbar"};
const initials=s=>s.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
/* Seitentitel einer Produktseite, gleiches Muster wie im <title> der HTML-Datei:
   "Name (Art) · AIMN Tool Store (Demo)"; die Art entfällt, wenn sie schon im Namen steht (z. B. „CRM-Pflege-Workflow“) */
const productTitle=(name,art)=>`${name}${art&&!name.toLowerCase().includes(art.toLowerCase())?` (${art})`:""} · AIMN Tool Store (Demo)`;
function applyProduct(){
  const p=byId[PRODUCT.dataset.id];if(!p)return;
  const all=k=>document.querySelectorAll(`#product [data-db="${k}"]`);
  const put=(k,v)=>all(k).forEach(el=>{el.textContent=v});
  put("name",p.name);document.title=productTitle(p.name,TYPE1[p.type]);
  const md=document.querySelector('meta[name="description"]');if(md)md.setAttribute("content",p.desc);
  put("desc",p.desc);put("vendor",p.vendor);put("type1",TYPE1[p.type]);put("vendorini",initials(p.vendor));
  all("typelink").forEach(a=>{a.textContent=TYPES[p.type];a.href=`${BASE}index.html?typ=${p.type}#katalog`});
  all("icon").forEach(el=>{el.style.background=ACOL[p.area];const u=el.querySelector("use");if(u)u.setAttribute("href","#t-"+p.type)});
  all("access").forEach(el=>{el.className="acc "+p.access;el.textContent="Zugriff "+ACC[p.access].toLowerCase()});
  all("price").forEach(el=>{el.textContent=p.model==="frei"?"Kostenlos":fmt(p.cents)+(p.model==="abo"?" ":"");if(p.model==="abo"){const s=document.createElement("small");s.textContent="/ Monat";el.append(s)}});
  put("pricenote",NOTE[p.model]);
  put("f-type",TYPE1[p.type]);put("f-area",p.area);put("f-env",p.env.join(", "));put("f-model",MODELS[p.model]);
  put("f-access",ACC[p.access]);put("f-vendor",p.vendor);put("f-lang",p.lang);
  const n=P.filter(x=>x.vendor===p.vendor).length;put("vendorcount",`${n} ${n===1?"Werkzeug":"Werkzeuge"} im Store.`);
  all("vendorlink").forEach(a=>{a.textContent="Alle von "+p.vendor;a.href=`${BASE}index.html?q=${encodeURIComponent(p.vendor)}#katalog`});
  /* "Passt dazu": aus dem Katalog neu zeichnen, nicht mehr aktive fallen weg */
  const rel=document.querySelector(".related"),g=rel&&rel.querySelector(".grid");
  if(g){const ids=RELATED.filter(id=>byId[id]&&!byId[id].off);g.innerHTML=ids.map(id=>cardHTML(byId[id])).join("");rel.hidden=!ids.length}
  /* Produkt nicht mehr aktiv: sichtbarer Hinweis, Kaufen ist über canBuy() gesperrt */
  let m=$("offMsg");
  if(p.off){if(!m){m=document.createElement("p");m.id="offMsg";m.className="alert";m.setAttribute("role","status");document.querySelector("#product .buybox").prepend(m)}m.textContent="Dieses Werkzeug ist derzeit nicht erhältlich."}
  else if(m)m.remove();
}
/* Stand der Datenbank setzen und alles neu zeichnen */
function setDb(s){
  dbState=s;
  const bar=$("dbBar"),msg=$("dbMsg"),btn=$("dbRetry");
  const wasRetry=!bar.hidden&&s==="ok";   /* Erfolg nach "Erneut versuchen" */
  if(s==="fehler"){bar.hidden=false;btn.disabled=false;msg.textContent="";setTimeout(()=>{msg.textContent="Die aktuellen Produktdaten konnten gerade nicht geladen werden. Angezeigt werden gespeicherte Angaben, die veraltet sein können. Bis die Verbindung klappt, kann nichts in den Warenkorb gelegt werden."},30)}
  else if(s==="laden"){if(!bar.hidden){btn.disabled=true;msg.textContent="Neuer Versuch läuft …"}}
  else{bar.hidden=true;btn.disabled=false}
  keepFocus(()=>{if(HOME){renderHome();renderRecent()}if(PRODUCT){applyProduct();updateSeats()}cartCount();favCount();refreshNow()});
  /* Nach erfolgreichem neuen Versuch: Meldung ansagen und Fokus an den Seitenanfang (die Leiste ist verschwunden) */
  if(wasRetry){announce("Die aktuellen Produktdaten sind geladen.");const h=$("homeH1")||$("dTitle");if(h)h.focus()}
}
let loadRun=0,tokenReset=false,sessionExpired=false;
/* Ungültige Anmeldung nur lokal entfernen (Server muss dafür nicht erreichbar sein) */
async function dropSession(){sessionExpired=true;try{await dbClient().auth.signOut({scope:"local"})}catch(e){}}
async function loadCatalog(retry){
  const run=++loadRun;
  if(retry)setDb("laden");
  try{
    const c=dbClient();if(!c)throw new Error("Keine gültige Datenbank-Konfiguration");
    const ctl=new AbortController();let timer;
    const res=await Promise.race([
      c.from("products")
        .select("id,name,type,area,price_cents,price_model,access_level,description,details,sort_order,vendors(name),product_environments(environments(name))")
        .eq("active",true).order("sort_order",{ascending:true}).abortSignal(ctl.signal),
      new Promise((_,rej)=>{timer=setTimeout(()=>{ctl.abort();rej(new Error("Zeitüberschreitung"))},DB_TIMEOUT)})
    ]).finally(()=>clearTimeout(timer));
    /* 401: gespeicherte Anmeldung ist ungültig. Sie wird nur in diesem Browser gelöscht, dann einmal ohne Anmeldung neu laden */
    if(res.error&&res.status===401&&!tokenReset){tokenReset=true;await dropSession();if(run!==loadRun)return;return loadCatalog(retry)}
    if(res.error)throw res.error;
    if(!Array.isArray(res.data))throw new Error("Unerwartete Antwort");
    if(run!==loadRun)return;
    applyCatalog(res.data);setDb("ok");
  }catch(e){
    if(run!==loadRun)return;
    console.warn("AIMN: Produktdaten nicht geladen:",e&&e.message||e);
    setDb("fehler");
  }
}
$("dbRetry").addEventListener("click",()=>loadCatalog(true));
loadCatalog(false);

/* ===== Inhalte (Mini-CMS, Tag 56, datenmodell.md 6.7, supabase/cms.sql) =====
   FAQ (faq.html), Aktionsbanner (oben auf jeder Seite außer der Verwaltung) und Seitentexte (z. B. ueber-uns.html).
   Besucher und Kunden bekommen von der Datenbank nur Veröffentlichtes (RLS); die Abfragen filtern zusätzlich auf
   "veroeffentlicht", damit auch ein angemeldeter Admin im Shop nur sieht, was alle sehen.
   Alles wird geprüft und nur als Text eingesetzt (textContent), nie als HTML. Banner-Links nur intern (gleiches
   Muster wie die Prüfregel in der Datenbank). Nichts wird im Browser gespeichert. */
const CMS_LINK=/^(#[a-z0-9_-]{1,40}|[a-z0-9][a-z0-9/_-]{0,80}\.html(#[a-z0-9_-]{1,40})?)$/;
const CMS_SEITEN={"ueber-uns":"Über uns"};   /* Seiten mit eigener HTML-Datei (data-seite) */
const MULTI_CTRL_RE=/[\u0000-\u0009\u000b-\u001f\u007f]/;   /* Steuerzeichen außer Zeilenumbruch */
const BANNER_BAD=/[<>]/;   /* Bannertext ohne < und > (gleiche Regel wie aktionsbanner_text_check in der Datenbank) */
const cmsLine=(v,max)=>{const s=str(v,max);return s&&!CTRL_RE.test(s)?s:null};
const cmsMulti=(v,max)=>{const s=str(v,max);return s&&!MULTI_CTRL_RE.test(s)?s:null};
const cmsHref=l=>typeof l==="string"&&CMS_LINK.test(l)?(l[0]==="#"?H0+l:BASE+l):null;
/* Text mit Leerzeilen als Absätze einsetzen (Zeilenumbrüche innerhalb eines Absatzes per CSS) */
function cmsParas(el,text){el.replaceChildren(...text.split(/\n[ \t]*\n+/).map(t=>t.trim()).filter(Boolean).map(t=>{const p=document.createElement("p");p.textContent=t;return p}))}
async function cmsQuery(q){
  const {data,error,status}=await withTimeout(q);
  if(error)throw Object.assign(error,{status});
  return data;
}
/* Aktionsbanner: höchstens einer, der veröffentlichte, gerade gültige mit dem spätesten Beginn */
async function loadPromo(){
  if(document.getElementById("adminPage"))return;
  const c=dbClient();if(!c)return;
  try{
    const now=new Date().toISOString();
    const data=await cmsQuery(c.from("aktionsbanner").select("text,link")
      .eq("status","veroeffentlicht").lte("sichtbar_von",now).gt("sichtbar_bis",now)
      .order("sichtbar_von",{ascending:false}).limit(1));
    const r=Array.isArray(data)&&data[0],text=r&&cmsLine(r.text,160);
    if(!text||BANNER_BAD.test(text))return;
    const p=$("promoText"),href=cmsHref(r.link);
    if(href){const a=document.createElement("a");a.href=href;a.textContent=text;p.replaceChildren(a)}else p.textContent=text;
    $("promo").hidden=false;
  }catch(e){console.warn("AIMN: Aktionsbanner nicht geladen:",e&&e.message||e)}   /* ohne Banner geht alles weiter */
}
/* FAQ-Seite: aufklappbare Fragen (<details>), mit Tastatur und Screenreader bedienbar */
const FAQPAGE=!!document.getElementById("faqPage");
async function loadFaq(){
  const list=$("faqList"),btn=$("faqRetry");btn.hidden=true;list.setAttribute("aria-busy","true");   /* hält per CSS Platz frei, solange geladen wird */
  $("faqMsg").dataset.kind="";$("faqMsg").textContent="Fragen werden geladen …";   /* direkt, damit ein späteres Leeren greift */
  try{
    const c=dbClient();if(!c)throw new Error("Keine gültige Datenbank-Konfiguration");
    const data=await cmsQuery(c.from("faq").select("id,frage,antwort")
      .eq("status","veroeffentlicht").order("sort_order",{ascending:true}).order("id",{ascending:true}).limit(100));
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const ok=data.map(r=>({q:cmsLine(r&&r.frage,200),a:cmsMulti(r&&r.antwort,2000)})).filter(r=>r.q&&r.a);
    list.replaceChildren(...ok.map(r=>{
      const d=document.createElement("details"),s=document.createElement("summary"),b=document.createElement("div");
      d.className="faqitem";s.textContent=r.q;b.className="faqa";cmsParas(b,r.a);d.append(s,b);return d}));
    amsg("faqMsg",ok.length?"":"Hier stehen bald Antworten auf häufige Fragen. Bis dahin hilft dir der Chat-Assistent unten rechts.");
  }catch(e){
    console.warn("AIMN: FAQ nicht geladen:",e&&e.message||e);
    list.replaceChildren();btn.hidden=false;
    amsg("faqMsg","Die Fragen konnten gerade nicht geladen werden. Bitte versuche es erneut.","err");
  }finally{list.removeAttribute("aria-busy")}
}
/* Seitentext (z. B. Über uns): Überschrift und Absätze aus seitentexte */
const SEITE=(()=>{const el=document.getElementById("seitePage");const s=el&&el.dataset.seite;return s&&CMS_SEITEN[s]?s:null})();
async function loadSeite(){
  const body=$("seiteText"),btn=$("seiteRetry");btn.hidden=true;body.setAttribute("aria-busy","true");   /* hält per CSS Platz frei, solange geladen wird */
  $("seiteMsg").dataset.kind="";$("seiteMsg").textContent="Text wird geladen …";
  try{
    const c=dbClient();if(!c)throw new Error("Keine gültige Datenbank-Konfiguration");
    const data=await cmsQuery(c.from("seitentexte").select("ueberschrift,text").eq("seite",SEITE).eq("status","veroeffentlicht").limit(1));
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const r=data[0],h=r&&cmsLine(r.ueberschrift,120),t=r&&cmsMulti(r.text,5000);
    if(!h||!t){body.replaceChildren();amsg("seiteMsg","Dieser Text wird gerade überarbeitet und erscheint bald wieder.");return}
    $("dTitle").textContent=h;document.title=`${h} · AIMN Tool Store (Demo)`;
    cmsParas(body,t);amsg("seiteMsg","");
  }catch(e){
    console.warn("AIMN: Seitentext nicht geladen:",e&&e.message||e);
    body.replaceChildren();btn.hidden=false;
    amsg("seiteMsg","Der Text konnte gerade nicht geladen werden. Bitte versuche es erneut.","err");
  }finally{body.removeAttribute("aria-busy")}
}
loadPromo();
if(FAQPAGE){$("faqRetry").addEventListener("click",loadFaq);loadFaq()}
if(SEITE){$("seiteRetry").addEventListener("click",loadSeite);loadSeite()}

/* ===== Konto (Supabase Auth): Registrieren, Anmelden, Mein Konto =====
   Nutzt denselben Client wie der Katalog (dbClient, nur Publishable Key).
   Die Anmeldung (Sitzung) speichert supabase-js selbst im Browser; Passwörter und Profilwerte speichern wir nicht.
   Werte aus der Datenbank kommen nur als Text auf die Seite (textContent bzw. value), nie als HTML. */
const ACCT=!!document.getElementById("acctPage");   /* true nur auf konto.html */
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE=/^(?=.{1,40}$)[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;   /* 1 bis 40 Zeichen wie in der Datenbank */
const CTRL_RE=/[\u0000-\u001f\u007f]/;
const PROF=[["p_first","first_name"],["p_last","last_name"],["p_company","company"],["p_street","street"],["p_zip","postal_code"],["p_city","city"]];
let authUser=null,authKnown=false;
/* Anfrage mit Zeitlimit, damit nichts ewig "lädt" */
function withTimeout(pr){let t;return Promise.race([pr,new Promise((_,rej)=>{t=setTimeout(()=>rej(Object.assign(new Error("Zeitüberschreitung"),{name:"Timeout"})),DB_TIMEOUT)})]).finally(()=>clearTimeout(t))}
const netErr=e=>!!e&&(e.name==="Timeout"||e.name==="AuthRetryableFetchError"||e.name==="TypeError"||/fetch|network/i.test(String(e.message||"")));
/* Fehlermeldungen auf Deutsch, erkannt am Fehlercode (error.code) bzw. HTTP-Status */
function authMsg(e,ctx){
  const code=String(e&&e.code||""),st=e&&e.status;
  if(st===429||/^over_.*rate_limit$/.test(code))return "Zu viele Versuche. Bitte warte kurz und versuche es erneut.";
  if(netErr(e))return "Der Anmeldedienst ist gerade nicht erreichbar. Bitte prüfe deine Internetverbindung und versuche es später erneut.";
  if(ctx==="login")return code==="email_not_confirmed"?"Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der Bestätigungsmail.":"E-Mail oder Passwort falsch.";
  switch(code){
    case "weak_password":return "Dieses Passwort ist zu schwach. Bitte wähle ein längeres, schwer zu erratendes Passwort.";
    case "email_address_invalid":return "Diese E-Mail-Adresse wird nicht angenommen. Bitte verwende eine andere.";
    case "signup_disabled":return "Registrieren ist gerade nicht möglich.";
  }
  /* auch user_already_exists / email_exists: bewusst neutral, verrät nicht, ob es ein Konto gibt */
  return "Registrierung nicht möglich. Bitte prüfe deine Angaben oder melde dich an.";
}
function dbMsg(e){
  const code=String(e&&e.code||"");
  if(code==="23514"||code==="22001")return "Eine Eingabe ist ungültig. Bitte prüfe die Felder.";
  if(code==="42501")return "Keine Berechtigung für diese Änderung.";
  if(code==="PGRST301"||code==="PGRST303"||/jwt/i.test(String(e&&e.message||"")))return "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.";
  if(netErr(e))return "Keine Verbindung zur Datenbank. Bitte versuche es erneut.";
  return "Das hat nicht geklappt. Bitte versuche es erneut.";
}
/* Wer ist angemeldet? Die Kopfzeile (neben dem Warenkorb) und der Warenkorb zeigen es auf jeder Seite.
   Der Name kommt bei jedem Seitenaufruf frisch aus profiles (RLS: nur die eigene Zeile). Er wird nicht im
   Browser gespeichert, geprüft (höchstens 40 Zeichen, keine Steuerzeichen) und nur als Text eingesetzt. */
let whoName=null,whoLoading=false,whoRun=0;   /* whoName: {first,last} oder null */
var whoReady=true;   /* var statt let: renderCart() läuft auf warenkorb.html schon vor diesem Abschnitt und prüft den Merker */
const cleanName=v=>{const s=str(v,40);return s&&!CTRL_RE.test(s)?s:""};
const whoFull=()=>whoName?[whoName.first,whoName.last].filter(Boolean).join(" "):"";
function authMenu(){
  const a=$("acctLink");if(!a)return;
  const on=authKnown&&!!authUser,first=on&&whoName&&whoName.first;
  $("acctHi").textContent=first?"Hallo, ":"";
  $("acctName").textContent=!authKnown||(on&&whoLoading)?"Konto":!on?"Anmelden":first||"Mein Konto";
  $("acctSr").textContent=first?", Mein Konto":"";   /* Screenreader: "Hallo, Oktalz, Mein Konto" */
  a.title=!on?"Anmelden":whoFull()?`Angemeldet als ${whoFull()} · Mein Konto`:"Mein Konto";
  a.classList.toggle("in",on);
  if(ACCT)a.setAttribute("aria-current","page");
  cartWho();
}
/* Zeile oben im Warenkorb (Fenster und warenkorb.html); nur Text und feste Links */
function cartWho(){
  const el=$("cartWho");if(!el)return;
  el.replaceChildren();
  if(!authKnown||!dbClient()){el.hidden=true;return}
  el.hidden=false;
  el.insertAdjacentHTML("afterbegin",'<svg class="ico" aria-hidden="true"><use href="#i-user"/></svg>');
  const t=document.createElement("span"),link=(txt)=>{const l=document.createElement("a");l.href=BASE+"konto.html";l.textContent=txt;return l};
  if(authUser){
    const full=whoFull();
    if(full){const b=document.createElement("b");b.textContent=full;t.append("Angemeldet als ",b)}
    else if(whoLoading)t.append("Du bist angemeldet.");
    else t.append("Du bist angemeldet. ",link("Mein Konto"));
  }else t.append("Nicht angemeldet. ",link("Anmelden")," (optional, Bestellen geht auch als Gast)");
  el.append(t);
}
async function loadWho(){
  const run=++whoRun;whoName=null;whoLoading=!!authUser;authMenu();
  if(!authUser)return;
  try{
    const {data,error,status}=await withTimeout(dbClient().from("profiles").select("first_name,last_name").eq("id",authUser.id).maybeSingle());
    if(run!==whoRun)return;
    if(status===401){await dropSession();return}   /* Anmeldung ungültig: Abmelden setzt die Anzeige auf "Anmelden" */
    if(!error&&data)whoName={first:cleanName(data.first_name),last:cleanName(data.last_name)};
  }catch(e){}
  if(run!==whoRun)return;
  whoLoading=false;authMenu();   /* ohne Namen (Fehler, kein Profil): "Mein Konto" */
}
/* Mein Konto hat das Profil schon geladen oder gespeichert: Anzeige sofort anpassen */
function setWho(r){whoRun++;whoLoading=false;whoName={first:cleanName(r.first_name),last:cleanName(r.last_name)};authMenu()}
/* Sichtbare Meldung je Formular (role="status" im HTML) */
function amsg(id,m,kind){const el=$(id);if(!el)return;el.textContent="";el.dataset.kind=kind||"";if(m)setTimeout(()=>{el.textContent=m},30)}
/* Fehler je Feld wie in der Kasse; gibt true zurück, wenn es Fehler gibt */
function fieldErr(ids,er){ids.forEach(id=>{$(id+"_e").textContent=er[id]||"";$(id).setAttribute("aria-invalid",!!er[id])});const f=ids.find(id=>er[id]);if(f)$(f).focus();return !!f}
function busy(id,on,txt){const b=$(id);if(on){b.dataset.label=b.textContent;b.textContent=txt;b.disabled=true}else{if(b.dataset.label)b.textContent=b.dataset.label;b.disabled=false}}
function acctView(v){
  ["vLoad","vLogin","vReg","vAcct","vPw"].forEach(id=>{if($(id))$(id).hidden=id!==v});
  const t={vLoad:"Konto",vLogin:"Anmelden",vReg:"Registrieren",vAcct:"Mein Konto",vPw:"Neues Passwort"}[v];
  $("dTitle").textContent=t;document.title=`${t} · AIMN Tool Store (Demo)`;
}
let pwRecovery=false,loginRoleCheck=false;
function showAcct(){if(!authKnown||(loginRoleCheck&&authUser)){acctView("vLoad");return}if(pwRecovery&&authUser){acctView("vPw");return}if(authUser){acctView("vAcct");loadProfile();loadOrders()}else acctView(location.hash==="#registrieren"?"vReg":"vLogin")}
function clearProfile(){ordRun++;if($("ordList"))$("ordList").replaceChildren();amsg("ordMsg","");PROF.forEach(([id])=>{$(id).value="";$(id+"_e").textContent="";$(id).removeAttribute("aria-invalid")});$("aName").textContent="";$("aEmail").textContent="";amsg("profMsg","")}
function setProfDisabled(on){document.querySelectorAll("#profF input,#profF button").forEach(el=>{el.disabled=on})}
function fillProfile(r){PROF.forEach(([id,k])=>{$(id).value=typeof r[k]==="string"?r[k]:""});setWho(r);
  $("aName").textContent=[r.first_name,r.last_name].filter(x=>typeof x==="string"&&x).join(" ")||"Noch kein Name hinterlegt"}
/* Mein Konto: Profil laden (RLS liefert nur das eigene) */
let profRun=0;
async function loadProfile(){
  const run=++profRun,uid=authUser.id;
  $("aEmail").textContent=authUser.email||"";$("aName").textContent="…";
  setProfDisabled(true);amsg("profMsg","Profil wird geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("profiles").select("first_name,last_name,company,street,postal_code,city").eq("id",uid).maybeSingle());
    if(run!==profRun||!authUser||authUser.id!==uid)return;
    if(status===401){await dropSession();return}   /* Anmeldung ungültig: zurück zum Anmelden mit Hinweis */
    if(error)throw error;
    if(!data){$("aName").textContent="";amsg("profMsg","Zu deinem Konto wurde kein Profil gefunden. Bitte melde dich ab und wieder an oder wende dich an den Shop (Demo).","err");return}
    fillProfile(data);setProfDisabled(false);amsg("profMsg","");
  }catch(e){if(run!==profRun)return;console.warn("AIMN: Profil nicht geladen:",e&&e.message||e);$("aName").textContent="";amsg("profMsg",dbMsg(e)+" (Profil konnte nicht geladen werden.)","err")}
}
/* Eingaben in Mein Konto prüfen: dieselben Grenzen wie die Datenbank; leer -> null */
function readProfile(){
  const v={},er={};PROF.forEach(([id,k])=>{v[k]=$(id).value.trim().replace(/\s+/g," ")});
  if(!NAME_RE.test(v.first_name))er.p_first="Bitte Vornamen angeben (1 bis 40 Buchstaben).";
  if(!NAME_RE.test(v.last_name))er.p_last="Bitte Nachnamen angeben (1 bis 40 Buchstaben).";
  if(v.company.length>100||CTRL_RE.test(v.company))er.p_company="Höchstens 100 Zeichen.";
  if(v.street.length>100||CTRL_RE.test(v.street))er.p_street="Höchstens 100 Zeichen.";
  if(v.postal_code&&!/^\d{5}$/.test(v.postal_code))er.p_zip="PLZ hat 5 Ziffern (oder leer lassen).";
  if(v.city.length>60||CTRL_RE.test(v.city))er.p_city="Höchstens 60 Zeichen.";
  for(const k in v)if(v[k]==="")v[k]=null;
  return {v,er};
}
async function saveProfile(){
  if(!authUser)return;
  const {v,er}=readProfile();if(fieldErr(PROF.map(([id])=>id),er)){amsg("profMsg","Bitte prüfe die markierten Felder.","err");return}
  const uid=authUser.id;busy("profSave",true,"Wird gespeichert …");amsg("profMsg","");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("profiles").update(v).eq("id",uid).select("first_name,last_name,company,street,postal_code,city"));
    if(status===401){await dropSession();return}
    if(error)throw error;
    /* Wirklich gespeichert? Nur wenn genau eine Zeile (das eigene Profil) geändert wurde */
    if(!Array.isArray(data)||data.length!==1){amsg("profMsg","Nicht gespeichert: Es wurde keine Zeile geändert. Bitte melde dich erneut an und versuche es noch einmal.","err");return}
    fillProfile(data[0]);amsg("profMsg","Gespeichert. Deine Angaben sind aktualisiert.","ok");
  }catch(e){console.warn("AIMN: Profil nicht gespeichert:",e&&e.message||e);amsg("profMsg",dbMsg(e),"err")}
  finally{busy("profSave",false)}
}
async function doLogin(){
  const em=$("l_email").value.trim(),pw=$("l_pw").value,er={};
  if(!EMAIL_RE.test(em))er.l_email="Bitte eine gültige E-Mail-Adresse angeben.";
  if(!pw)er.l_pw="Bitte Passwort eingeben.";
  amsg("loginMsg","");if(fieldErr(["l_email","l_pw"],er))return;
  busy("loginBtn",true,"Wird angemeldet …");
  try{
    loginRoleCheck=true;   /* bis die Rolle feststeht, "Konto" statt "Mein Konto" zeigen */
    const {error}=await withTimeout(dbClient().auth.signInWithPassword({email:em,password:pw}));
    if(error)throw error;
    $("loginF").reset();   /* Ansicht wechselt über onAuthStateChange */
    /* Admin? Dann direkt zur Verwaltung. Die Datenbank entscheidet (is_admin), nie der Browser. */
    let admin=false;
    try{const {data,error:re}=await withTimeout(dbClient().rpc("is_admin"));admin=!re&&data===true}catch(_){}
    if(admin){location.replace("admin.html");return}
    loginRoleCheck=false;showAcct();
  }catch(e){loginRoleCheck=false;$("l_pw").value="";amsg("loginMsg",authMsg(e,"login"),"err");$("l_pw").focus()}
  finally{busy("loginBtn",false)}
}
async function saveNewPw(){
  const pw=$("n_pw").value,pw2=$("n_pw2").value,er={};
  if(pw.length<8)er.n_pw="Das Passwort braucht mindestens 8 Zeichen.";else if(pw.length>72)er.n_pw="Höchstens 72 Zeichen.";
  if(!er.n_pw&&pw!==pw2)er.n_pw2="Die beiden Eingaben sind nicht gleich.";
  amsg("pwMsg","");if(fieldErr(["n_pw","n_pw2"],er))return;
  busy("pwBtn",true,"Wird gespeichert …");
  try{
    const {error}=await withTimeout(dbClient().auth.updateUser({password:pw}));
    if(error)throw error;
    $("pwF").reset();pwRecovery=false;showAcct();announce("Neues Passwort gespeichert.");
  }catch(e){console.warn("AIMN: Passwort nicht geändert:",e&&e.message||e);$("n_pw").value="";$("n_pw2").value="";$("n_pw").focus();amsg("pwMsg",(e&&/same|different/i.test(e.message||"")?"Bitte ein anderes Passwort als bisher wählen.":dbMsg(e))+" Das Passwort wurde nicht geändert.","err")}
  finally{busy("pwBtn",false,"Passwort speichern")}
}
async function doRegister(){
  const d={first:$("r_first").value.trim().replace(/\s+/g," "),last:$("r_last").value.trim().replace(/\s+/g," "),email:$("r_email").value.trim(),pw:$("r_pw").value},er={};
  if(!NAME_RE.test(d.first))er.r_first="Bitte Vornamen angeben (1 bis 40 Buchstaben).";
  if(!NAME_RE.test(d.last))er.r_last="Bitte Nachnamen angeben (1 bis 40 Buchstaben).";
  if(!EMAIL_RE.test(d.email))er.r_email="Bitte eine gültige E-Mail-Adresse angeben, z. B. max@beispiel.de.";
  if(d.pw.length<8)er.r_pw="Das Passwort braucht mindestens 8 Zeichen.";else if(d.pw.length>72)er.r_pw="Höchstens 72 Zeichen.";
  if(!$("r_ok").checked)er.r_ok="Bitte bestätige, dass du die Datenschutzhinweise gelesen hast.";   /* Pflicht-Häkchen; wird nicht gespeichert */
  amsg("regMsg","");if(fieldErr(["r_first","r_last","r_email","r_pw","r_ok"],er))return;
  busy("regBtn",true,"Wird registriert …");
  const back=/^https?:$/.test(location.protocol)?location.origin+location.pathname:undefined;   /* Bestätigungslink führt zurück auf konto.html */
  try{
    const {data,error}=await withTimeout(dbClient().auth.signUp({email:d.email,password:d.pw,options:{data:{first_name:d.first,last_name:d.last},emailRedirectTo:back}}));
    if(error)throw error;
    $("regF").reset();
    if(!(data&&data.session))amsg("regMsg","Fast geschafft. Bitte prüfe dein Postfach: Über den Link in der Bestätigungsmail schließt du die Registrierung ab. Danach kannst du dich hier anmelden.","ok");
    /* Mit Sitzung (ohne E-Mail-Bestätigung) wechselt die Ansicht über onAuthStateChange zu Mein Konto */
  }catch(e){$("r_pw").value="";amsg("regMsg",authMsg(e,"reg"),"err")}
  finally{busy("regBtn",false)}
}
async function doLogout(){
  busy("logoutBtn",true,"Wird abgemeldet …");
  const c=dbClient();
  try{const {error}=await withTimeout(c.auth.signOut());if(error)throw error}
  catch(e){console.warn("AIMN: Abmelden beim Server nicht bestätigt, lokal abgemeldet:",e&&e.message||e);try{await c.auth.signOut({scope:"local"})}catch(_){}}
  finally{busy("logoutBtn",false)}
}
/* Sitzung hat sich geändert (Seitenaufruf, Anmelden, Abmelden, anderer Tab) */
function onSession(session,ev){
  const u=session&&session.user||null,changed=(u&&u.id)!==(authUser&&authUser.id),first=!authKnown;
  authUser=u;authKnown=true;
  if(changed||first)loadWho();else authMenu();   /* Namen nur neu laden, wenn sich die Person ändert */
  if(changed||first)checkTrackRole();
  if(ADMIN&&(changed||first))adCheck();
  if(ACCT&&ev==="PASSWORD_RECOVERY"&&$("vPw")){pwRecovery=true;showAcct();$("dTitle").focus();return}
  if(!ACCT||(!changed&&!first))return;
  if(!u)clearProfile();
  showAcct();
  if(ev==="PASSWORD_RECOVERY"&&$("vPw")){pwRecovery=true;showAcct();$("dTitle").focus();return}
  if(ev==="SIGNED_IN"){announce("Du bist angemeldet.");$("dTitle").focus()}
  if(ev==="SIGNED_OUT"){amsg("loginMsg",sessionExpired?"Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.":"Du bist abgemeldet.",sessionExpired?"err":"ok");sessionExpired=false;$("dTitle").focus()}
  if(ev==="SIGNED_IN")sessionExpired=false;
}
function initAuth(){
  const c=dbClient();
  if(!c){authKnown=true;authMenu();if(ADMIN)adDeny("Die Verbindung zur Datenbank ist nicht eingerichtet.");if(ACCT){acctView("vLogin");$("aNoDb").hidden=false;document.querySelectorAll("#loginF button,#regF button").forEach(b=>{b.disabled=true})}return}
  /* Rückruf ohne await auf weitere Supabase-Aufrufe (Empfehlung von supabase-js), darum setTimeout */
  c.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>onSession(s,ev),0)});
  /* Verwaltung: Antwortet der Login-Dienst nicht, bleibt es bei "Kein Zugriff" */
  if(ADMIN)setTimeout(()=>{if(!authKnown)adDeny("Die Anmeldung konnte gerade nicht geprüft werden. Bitte lade die Seite neu.")},DB_TIMEOUT);
  if(!ACCT)return;
  /* Antwortet der Login-Dienst nicht, trotzdem das Anmeldeformular zeigen */
  setTimeout(()=>{if(!authKnown){authKnown=true;showAcct();amsg("loginMsg","Die Anmeldung konnte gerade nicht geprüft werden. Du kannst es trotzdem versuchen.","err")}},DB_TIMEOUT);
  /* Abgelaufener oder ungültiger Bestätigungslink (Supabase hängt den Fehler an die Adresse) */
  const hp=new URLSearchParams(location.hash.slice(1));
  if(hp.get("error_code")||hp.get("error")){amsg("loginMsg","Der Bestätigungslink ist abgelaufen oder ungültig. Bitte melde dich an oder registriere dich erneut.","err");history.replaceState(null,"",location.pathname+location.search)}
  window.addEventListener("hashchange",()=>{if(authKnown&&!authUser){amsg("loginMsg","");amsg("regMsg","");showAcct();$("dTitle").focus()}});
  if($("r_ok"))$("r_ok").addEventListener("change",()=>{if($("r_ok").checked){$("r_ok_e").textContent="";$("r_ok").setAttribute("aria-invalid","false")}});
  document.addEventListener("submit",e=>{const id=e.target.id;if(id==="loginF")doLogin();else if(id==="regF")doRegister();else if(id==="profF")saveProfile();else if(id==="pwF")saveNewPw()});
  $("logoutBtn").addEventListener("click",doLogout);
  /* Anmelden und Registrieren starten immer leer: nach "Zurück" (Seiten-Cache) und beim Abmelden werden die Felder geleert */
  const clearAuthForms=()=>{$("loginF").reset();$("regF").reset()};
  window.addEventListener("pageshow",e=>{if(e.persisted)clearAuthForms()});
  $("logoutBtn").addEventListener("click",clearAuthForms);
  showAcct();
}

/* ===== Bestellung speichern (Bonus): auch als Gast =====
   Der Browser schickt nur Produkt-IDs, Mengen, Gutscheincode, Rechnungsadresse und Zahlungsart.
   Preise, Rabatt, Summen und MwSt. rechnet die Datenbank-Funktion place_order() selbst (supabase/bestellung.sql).
   Kartendaten werden nie gesendet, nur die Zahlungsart. */
const ORDER_MSG={
  AIMN_PRODUCT_UNAVAILABLE:"Ein Werkzeug in deinem Warenkorb ist nicht mehr erhältlich. Bitte prüfe den Warenkorb.",
  AIMN_COUPON_INVALID:"Der Gutschein ist nicht mehr gültig. Bitte entferne ihn im Warenkorb.",
  AIMN_BILLING_INVALID:"Bitte prüfe Name, E-Mail und Rechnungsadresse.",
  AIMN_ITEMS_INVALID:"Der Warenkorb enthält ungültige Angaben. Bitte prüfe die Mengen.",
  AIMN_PAYMENT_INVALID:"Bitte wähle eine Zahlungsart.",
  AIMN_INPUT_TOO_LARGE:"Der Warenkorb ist zu groß. Bitte bestelle in mehreren Schritten.",
  AIMN_RATE_LIMIT:"Gerade gehen sehr viele Bestellungen ein. Bitte warte ein paar Minuten und versuche es dann erneut.",
  AIMN_ADMIN_NO_ORDER:"Als Admin kannst du nicht bestellen. Bitte abmelden oder ein Kundenkonto nutzen."};
const STATUS={eingegangen:"Eingegangen",bereitgestellt:"Bereitgestellt",storniert:"Storniert"};
const fmtDate=v=>{const d=new Date(v);return isNaN(d)?"–":d.toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"})};
async function placeOrder(){
  const t=totals(),d=K.data;
  const items=t.items.map(({p,q})=>({id:p.id,qty:q}));
  const billing={first:d.first,last:d.last,email:d.email,company:d.company||"",street:d.street,zip:d.zip,city:d.city};
  const again=()=>{const b=$("place");if(b&&b.isConnected){b.disabled=false;b.textContent=(free()?"Jetzt kostenlos bestellen":"Zahlungspflichtig bestellen")+" (Demo)"}};
  try{
    const c=dbClient();if(!c)throw Object.assign(new Error("Keine Datenbank-Konfiguration"),{name:"TypeError"});
    const {data,error,status}=await withTimeout(c.rpc("place_order",{p_items:items,p_billing:billing,p_payment:free()?"frei":K.pay,p_coupon:coupon}));
    if(status===401&&!K.retried){K.retried=true;await dropSession();return placeOrder()}   /* abgelaufene Anmeldung: einmal als Gast */
    if(error)throw error;
    if(!data||!Number.isInteger(data.order_id)||!Number.isInteger(data.total_cents))throw new Error("Unerwartete Antwort");
    K.retried=false;K.order="AIMN-"+data.order_id;K.paid=data.total_cents;K.mine=!!authUser;
    track("purchase",{tx:K.order,value:data.total_cents,qty:Number.isInteger(data.positions)?data.positions:items.length,coupon:data.coupon_used===true});
    cart={};coupon=null;save();refresh();K.step=4;K.last4="";renderCheckout();focusStep();
    announce("Bestellung gespeichert. Es wurde nichts bezahlt. Dein Warenkorb ist jetzt leer.");
  }catch(e){
    K.retried=false;
    const code=String(e&&e.message||"").trim();
    console.warn("AIMN: Bestellung nicht gespeichert:",e&&(e.code||e.message)||e);
    const m=ORDER_MSG[code]||(e&&e.name==="Timeout"?"Die Datenbank antwortet gerade nicht. Deine Bestellung ist vermutlich nicht gespeichert. Bitte versuche es in einer Minute erneut.":netErr(e)?"Keine Verbindung zur Datenbank. Deine Bestellung wurde nicht gespeichert. Bitte versuche es erneut.":dbMsg(e)+" Deine Bestellung wurde nicht gespeichert.");
    const er=$("e_agb");if(er)er.textContent=m;
    again();
    if(code==="AIMN_PRODUCT_UNAVAILABLE"||code==="AIMN_COUPON_INVALID")loadCatalog(false);
  }
}

/* Mein Konto: eigene Bestellungen (RLS liefert nur die eigenen; Gastbestellungen gehören zu keinem Konto) */
let ordRun=0;
async function loadOrders(){
  const run=++ordRun,tb=$("ordList");if(!tb)return;
  if(!authUser)return;
  tb.replaceChildren();amsg("ordMsg","Bestellungen werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("orders").select("id,created_at,total_cents,status,order_items(quantity)").eq("customer_id",authUser.id).order("id",{ascending:false}).limit(20));
    if(run!==ordRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    data.forEach(r=>{
      if(!r||!Number.isInteger(r.id))return;
      const tr=document.createElement("tr");
      const n=Array.isArray(r.order_items)?r.order_items.reduce((a,i)=>a+(i&&Number.isInteger(i.quantity)?i.quantity:0),0):0;
      cell(tr,"AIMN-"+r.id,"","th");cell(tr,fmtDate(r.created_at),"hide-s");cell(tr,platz(n),"num");
      cell(tr,Number.isInteger(r.total_cents)?fmt(r.total_cents):"–","num price");cell(tr,STATUS[r.status]||"–");
      tb.append(tr);
    });
    amsg("ordMsg",data.length?`${data.length} ${data.length===1?"Bestellung":"Bestellungen"}${data.length===20?" (die neuesten 20)":""}.`:"Noch keine Bestellungen mit diesem Konto. Bestellungen als Gast erscheinen hier nicht.");
  }catch(e){if(run!==ordRun)return;console.warn("AIMN: Bestellungen nicht geladen:",e&&e.message||e);amsg("ordMsg",dbMsg(e)+" (Bestellungen konnten nicht geladen werden.)","err")}
}

/* ===== Statistik (Tag 49, siehe implementierungsplan.md) =====
   Erst fragen, dann zählen: Ohne "Ja" im Banner wird nichts im Browser gespeichert und nichts gesendet.
   Gesendet werden nur Ereignisname, Seitenpfad und Produktdetails; nie Namen, E-Mail, Konto-ID, Eingaben oder Suchbegriffe.
   Die Verwaltung (Admin) wird nicht gezählt: Die Website prüft das, und die Datenbank lehnt Einträge des Admins zusätzlich ab. */
const CONSENT_KEY="aimn-consent",CONSENT_V=1,SID_KEY="aimn-sid",SESSION_MS=30*60*1000;
const EVENTS=["page_view","view_item","add_to_cart","remove_from_cart","view_cart","begin_checkout","purchase"];
const CONSENT_DAYS=365;   /* Einwilligung gilt 12 Monate, danach fragt der Banner neu */
const NOSTATS=!!document.getElementById("adminPage");   /* Verwaltung zählt sich nicht selbst */
let isAdminUser=null,roleRun=0;const trackQ=[];
function consent(){const c=store.get(CONSENT_KEY,null);if(!c||c.v!==CONSENT_V||typeof c.stats!=="boolean")return null;const d=Date.parse(c.date);if(!Number.isFinite(d)||Date.now()-d>CONSENT_DAYS*864e5)return null;return c.stats}
function setConsent(ok){
  store.set(CONSENT_KEY,{stats:ok,date:new Date().toISOString().slice(0,10),v:CONSENT_V});
  if(!ok){trackQ.length=0;try{sessionStorage.removeItem(SID_KEY)}catch(e){}store.remove("aimn-ab")}
}
function showConsent(focus){
  const c=consent();
  $("consentNow").textContent=c===true?"Aktuell: Statistik erlaubt.":c===false?"Aktuell: Statistik abgelehnt.":"";
  $("consent").hidden=false;chatSync();if(focus)$("consentH").setAttribute("tabindex","-1"),$("consentH").focus();
}
function hideConsent(){$("consent").hidden=true;chatSync()}
/* Sitzungsnummer: zufällig, nur im Sitzungsspeicher, neu nach 30 Minuten ohne Aktivität */
function sessionId(){
  try{
    const now=Date.now();let v=JSON.parse(sessionStorage.getItem(SID_KEY)||"null");
    if(!v||typeof v.id!=="string"||!/^[0-9a-f-]{36}$/.test(v.id)||!(now-v.t<SESSION_MS))v={id:crypto.randomUUID(),t:now};
    v.t=now;sessionStorage.setItem(SID_KEY,JSON.stringify(v));return v.id;
  }catch(e){return null}
}
const pagePath=()=>{const p=String(location.pathname||"/").replace(/[\s\u0000-\u001f]/g,"");return (p.startsWith("/")?p:"/"+p).slice(0,200)};
function track(name,p={}){
  if(NOSTATS||consent()!==true||!EVENTS.includes(name))return;
  if(!authKnown||(authUser&&isAdminUser===null)){if(trackQ.length<30)trackQ.push([name,p]);return}
  if(isAdminUser)return;
  sendEvent(name,p);
}
async function sendEvent(name,p){
  const c=dbClient();if(!c)return;
  const sid=sessionId();if(!sid)return;
  const row={session_id:sid,event_name:name,page_path:pagePath()};
  if(typeof p.item==="string"&&/^[a-z0-9-]{1,40}$/.test(p.item))row.item_id=p.item;
  if(Number.isInteger(p.qty)&&p.qty>=0&&p.qty<=100)row.quantity=p.qty;
  if(Number.isInteger(p.value)&&p.value>=0&&p.value<=10000000)row.value_cents=p.value;
  if(typeof p.tx==="string"&&/^[A-Z0-9-]{1,40}$/.test(p.tx))row.transaction_id=p.tx;
  if(typeof p.coupon==="boolean")row.coupon_used=p.coupon;
  const v=abVariant();if(v&&!abNoColumns){row.experiment=AB.id;row.variant=v}
  /* Fehler beim Zählen stören den Einkauf nie */
  try{
    let {error}=await withTimeout(c.from("events").insert(row));
    /* abtest.sql noch nicht ausgeführt (Spalten fehlen): ohne Variante zählen, damit die Statistik weiterläuft */
    if(error&&error.code==="PGRST204"&&row.variant){abNoColumns=true;console.info("AIMN: A/B-Spalten fehlen in der Datenbank (supabase/abtest.sql ausführen).");delete row.experiment;delete row.variant;({error}=await withTimeout(c.from("events").insert(row)))}
    if(error)console.info("AIMN: Statistik-Ereignis nicht gespeichert:",error.code||error.message);
  }catch(e){}
}
function flushTrack(){trackQ.splice(0).forEach(([n,p])=>track(n,p))}
/* Ist die angemeldete Person Admin? Im Zweifel wird nicht gezählt. */
async function checkTrackRole(){
  const run=++roleRun;
  if(!authUser){isAdminUser=false;if(shopAdmin){shopAdmin=false;refresh()}if(ACCT&&$("aAdmin"))$("aAdmin").hidden=true;flushTrack();if(AB_TESTMODE)abApply();return}
  isAdminUser=null;
  try{const {data,error}=await withTimeout(dbClient().rpc("is_admin"));if(run!==roleRun)return;isAdminUser=error?true:data===true;const a=!error&&data===true;if(a!==shopAdmin){shopAdmin=a;refresh();if(a&&$("checkout")&&$("checkout").classList.contains("open"))closePanels()}if(ACCT&&$("aAdmin"))$("aAdmin").hidden=!shopAdmin}
  catch(e){if(run!==roleRun)return;isAdminUser=true}
  flushTrack();
  if(AB_TESTMODE)abApply();   /* Testmodus erst wirksam, wenn feststeht, ob hier der Admin ist */
}
function trackCart(){const t=totals();track("view_cart",{qty:t.items.length,value:t.total})}
function trackPageStart(){
  track("page_view");
  if(PRODUCT&&byId[PRODUCT.dataset.id]){const p=byId[PRODUCT.dataset.id];track("view_item",{item:p.id,value:p.cents})}
  if(CARTPAGE)trackCart();
}

/* ===== A/B-Test (Tag 51, siehe ab-test-konzept.md) =====
   Nur nach "Annehmen" im Banner und nur während der festen Laufzeit: Der Browser würfelt einmal A oder B (50 zu 50)
   und merkt sich das in aimn-ab, damit Wiederkehrer dieselbe Variante sehen. Ohne Einwilligung, nach Widerruf
   oder außerhalb der Laufzeit sehen alle A, und aimn-ab wird gelöscht. Variante B blendet auf Produktseiten nur
   einen wahren Hinweis unter dem Preis ein (Lieferung ist digital und kostenlos, siehe Warenkorb). Sonst bleibt alles gleich. */
const AB={id:"lieferhinweis-1",start:"2026-12-14",end:"2026-12-27",hint:"Digitale Lieferung, keine Versandkosten"},AB_KEY="aimn-ab";
let abNoColumns=false;
/* Testmodus vor dem Start (Konzept P2): Produktseite mit "?abtest" aufrufen. Wirkt nur für den angemeldeten Admin,
   der nie mitgezählt wird; für alle anderen ändert der Zusatz nichts. Es wird nichts zusätzlich gespeichert. */
const AB_TESTMODE=!!PRODUCT&&new URLSearchParams(location.search).has("abtest");
const abToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const abRunning=()=>{const t=abToday();return (t>=AB.start||(AB_TESTMODE&&isAdminUser===true))&&t<=AB.end};
/* Liefert "A" oder "B" für Teilnehmende, sonst null (dann wird auch nichts gespeichert) */
function abVariant(){
  if(NOSTATS||consent()!==true||!abRunning())return null;
  const s=store.get(AB_KEY,null);
  if(s&&s.exp===AB.id&&(s.v==="A"||s.v==="B"))return s.v;
  const r=new Uint8Array(1);crypto.getRandomValues(r);
  const v=r[0]<128?"A":"B";store.set(AB_KEY,{exp:AB.id,v});return v;
}
/* Zeigt A oder B; ohne Teilnahme wird die gemerkte Variante gelöscht. Wirkt sofort, ohne Neuladen. */
function abApply(){
  if(NOSTATS)return;   /* Verwaltung: nichts zeigen, nichts ändern */
  if(AB_TESTMODE&&isAdminUser===null)return;   /* Testmodus: erst Admin-Prüfung abwarten, sonst ginge die gemerkte Variante verloren */
  const v=abVariant();
  if(!v)store.remove(AB_KEY);
  if(!PRODUCT)return;
  let h=$("abHint");
  if(v==="B"&&!h){
    const note=PRODUCT.querySelector('[data-db="pricenote"]');if(!note)return;
    h=document.createElement("div");h.id="abHint";h.className="note abhint";h.textContent=AB.hint;note.after(h);
  }
  if(h)h.hidden=v!=="B";
  if(AB_TESTMODE&&isAdminUser===true){
    let m=$("abMode");
    if(!m){m=document.createElement("p");m.id="abMode";m.className="abmode";m.setAttribute("role","status");const box=PRODUCT.querySelector(".buybox");if(box)box.prepend(m)}
    m.textContent=`Testmodus A/B (nur Verwaltung, wird nicht gezählt): ${v?"Variante "+v+(v==="B"?", Hinweis unter dem Preis sichtbar":", wie bisher"):"keine Variante, erst nach „Annehmen“ im Banner"}.`;
  }
}

/* ===== Verwaltung (admin.html): nur für die Rolle admin =====
   Ob jemand Admin ist, entscheidet die Datenbank (Funktion is_admin() prüft profiles.role), nie der Browser.
   Erst bei is_admin() = true werden alle Produkte und alle Profile geladen. Den eigentlichen Schutz
   geben Grants und RLS in supabase/schema.sql: Auch mit verändertem Code sieht ein Kunde hier nichts Fremdes.
   Werte aus der Datenbank kommen nur als Text auf die Seite (createElement + textContent), nie als HTML. */
const ADMIN=!!document.getElementById("adminPage");   /* true nur auf admin.html */
const ROLE={kunde:"Kunde",admin:"Admin"};
let adRun=0;
function adView(v){["adLoad","adDeny","adMain"].forEach(id=>{$(id).hidden=id!==v})}
function adClear(){$("adProd").replaceChildren();$("adCust").replaceChildren();$("adOrd").replaceChildren();$("adAnf").replaceChildren();amsg("adProdMsg","");amsg("adCustMsg","");amsg("adOrdMsg","");amsg("adAnfMsg","");stClear();botClear();cmsClear()}
/* "Kein Zugriff": Admin-Daten sofort von der Seite entfernen, laufende Anfragen verwerfen */
function adDeny(m){adRun++;adClear();adView("adDeny");amsg("adDenyMsg",m||"",m?"err":"")}
const cell=(tr,text,cls,tag)=>{const d=document.createElement(tag||"td");d.textContent=text;if(cls)d.className=cls;if(tag==="th")d.scope="row";tr.append(d);return d};
const adPrice=r=>r.price_model==="frei"||r.price_cents===0?"Kostenlos":fmt(r.price_cents)+(r.price_model==="abo"?" / Monat":"");
/* Prüfung über die Datenbank, dann laden */
async function adCheck(){
  const run=++adRun,uid=authUser&&authUser.id;
  adClear();
  if(!uid){const m=sessionExpired?"Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.":"Du bist nicht angemeldet.";sessionExpired=false;adDeny(m);return}
  adView("adLoad");
  try{
    const {data,error,status}=await withTimeout(dbClient().rpc("is_admin"));
    if(run!==adRun)return;
    if(status===401){await dropSession();return}   /* Anmeldung ungültig: Abmelden löst adCheck erneut aus -> "Kein Zugriff" */
    if(error)throw error;
    if(data!==true){adDeny("Dein Konto hat keine Admin-Rechte.");return}
  }catch(e){if(run!==adRun)return;console.warn("AIMN: Admin-Prüfung fehlgeschlagen:",e&&e.message||e);adDeny(dbMsg(e)+" (Zugriff konnte nicht geprüft werden.)");return}
  adView("adMain");
  adLoadProducts(run);adLoadCustomers(run);adLoadOrders(run);adLoadAnfragen(run);if(!$("panStat").hidden)stLoad();if(!$("panInh").hidden)cmsLoadAll();
}
async function adLoadProducts(run){
  amsg("adProdMsg","Produkte werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("products").select("id,name,price_cents,price_model,active,sort_order").order("sort_order",{ascending:true}));
    if(run!==adRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    /* Nur Zeilen mit gültigen Werten anzeigen */
    const ok=data.filter(r=>r&&typeof r.id==="string"&&/^[a-z0-9-]{1,40}$/.test(r.id)&&str(r.name,80)&&Number.isInteger(r.price_cents)&&r.price_cents>=0&&typeof r.active==="boolean");
    const tb=$("adProd");tb.replaceChildren();
    ok.forEach(r=>{
      const tr=document.createElement("tr");if(!r.active)tr.className="off";
      cell(tr,str(r.name,80),"","th");cell(tr,r.id,"mono hide-s");cell(tr,adPrice(r),"num price");
      const td=document.createElement("td"),lab=document.createElement("label"),cb=document.createElement("input"),sp=document.createElement("span");
      lab.className="aon";cb.type="checkbox";cb.checked=r.active;cb.dataset.pid=r.id;cb.dataset.name=str(r.name,80);
      cb.setAttribute("aria-label",`„${str(r.name,80)}“ im Shop`);sp.textContent=r.active?"ja":"nein";sp.setAttribute("aria-hidden","true");
      lab.append(cb,sp);td.append(lab);tr.append(td);tb.append(tr);
    });
    const off=ok.filter(r=>!r.active).length,bad=data.length-ok.length;
    amsg("adProdMsg",(ok.length?`${ok.length} Produkte, davon ${off} nicht im Shop.`:"Keine Produkte gefunden.")+(bad?` ${bad} Zeile(n) mit ungültigen Werten werden nicht angezeigt.`:""),bad?"err":"");
  }catch(e){if(run!==adRun)return;console.warn("AIMN: Produkte (Verwaltung) nicht geladen:",e&&e.message||e);amsg("adProdMsg",dbMsg(e)+" (Produkte konnten nicht geladen werden.)","err")}
}
async function adLoadCustomers(run){
  amsg("adCustMsg","Kundenkonten werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().rpc("admin_list_users"));
    if(run!==adRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const tb=$("adCust");tb.replaceChildren();
    data.forEach(r=>{
      const tr=document.createElement("tr");
      if(!r||typeof r.id!=="string")return;
      cell(tr,[str(r.first_name,60),str(r.last_name,60)].filter(Boolean).join(" ")||"–","","th");
      cell(tr,str(r.email,254)??"–","amail");
      cell(tr,r.created_at?fmtDate(r.created_at):"–","hide-s");
      cell(tr,r.last_sign_in_at?fmtDate(r.last_sign_in_at):"noch nie","hide-s");
      cell(tr,ROLE[r.role]||"ohne Profil",r.role==="admin"?"role admin":"role");
      cell(tr,Number.isInteger(r.orders)?String(r.orders):"–","num hide-s");
      const td=document.createElement("td"),wa=document.createElement("div");wa.className="aacts";td.append(wa);
      if(r.role!=="admin"&&!(authUser&&authUser.id===r.id)){
        const bp=document.createElement("button");bp.type="button";bp.className="btn";bp.textContent="Passwort-Link senden";
        bp.setAttribute("aria-label",`Passwort-Link an ${str(r.email,254)||"dieses Konto"} senden`);
        bp.addEventListener("click",()=>adResetPw(bp,r));
        const bd=document.createElement("button");bd.type="button";bd.className="btn danger";bd.textContent="Konto löschen";
        bd.setAttribute("aria-label",`Konto ${str(r.email,254)||""} löschen`);
        bd.addEventListener("click",()=>adDeleteUser(bd,r));
        wa.append(bp,bd);
      }else{const s=document.createElement("span");s.className="note";s.textContent=r.role==="admin"?"geschützt (Admin)":"eigenes Konto";wa.append(s)}
      tr.append(td);tb.append(tr);
    });
    amsg("adCustMsg",data.length?`${data.length} ${data.length===1?"Konto":"Konten"}.`:"Noch keine Kundenkonten.");
  }catch(e){if(run!==adRun)return;console.warn("AIMN: Kundenkonten nicht geladen:",e&&e.message||e);amsg("adCustMsg",dbMsg(e)+" (Kundenkonten konnten nicht geladen werden.)","err")}
}
/* Schalter "im Shop": nur active ändern; danach prüfen, ob genau diese eine Zeile geändert wurde */
async function adToggle(cb){
  const id=cb.dataset.pid,name=cb.dataset.name,want=cb.checked,run=adRun,tr=cb.closest("tr"),sp=cb.nextElementSibling;
  const undo=()=>{cb.checked=!want};
  cb.disabled=true;amsg("adProdMsg","Wird gespeichert …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("products").update({active:want}).eq("id",id).select("id,active"));
    if(run!==adRun)return;
    if(status===401){undo();await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1||data[0].id!==id||data[0].active!==want){undo();amsg("adProdMsg",`Nicht gespeichert: Bei „${name}“ wurde keine Zeile geändert. Bitte lade die Seite neu und versuche es noch einmal.`,"err");return}
    sp.textContent=want?"ja":"nein";tr.classList.toggle("off",!want);
    amsg("adProdMsg",want?`Gespeichert: „${name}“ ist jetzt im Shop.`:`Gespeichert: „${name}“ ist jetzt nicht mehr im Shop.`,"ok");
    loadCatalog(false);   /* Warenkorb im Kopf dieser Seite auf den neuen Stand bringen */
  }catch(e){if(run!==adRun)return;undo();console.warn("AIMN: Produkt nicht gespeichert:",e&&e.message||e);amsg("adProdMsg",dbMsg(e)+" Nichts gespeichert.","err")}
  finally{if(run===adRun)cb.disabled=false}
}
/* Bestellungen: die neuesten 50, auch von Gästen; nur der Status ist änderbar */
async function adLoadOrders(run){
  amsg("adOrdMsg","Bestellungen werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("orders").select("id,created_at,customer_id,billing_first_name,billing_last_name,billing_email,billing_company,billing_street,billing_postal_code,billing_city,payment_method,coupon_code,subtotal_cents,discount_cents,vat_cents,total_cents,status,order_items(product_id,quantity,unit_price_cents)").order("id",{ascending:false}).limit(50));
    if(run!==adRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const tb=$("adOrd");tb.replaceChildren();
    data.forEach(r=>{
      if(!r||!Number.isInteger(r.id))return;
      const tr=document.createElement("tr");
      cell(tr,"AIMN-"+r.id,"","th");cell(tr,fmtDate(r.created_at),"hide-s");
      cell(tr,[str(r.billing_first_name,40),str(r.billing_last_name,40)].filter(Boolean).join(" ")||"–");
      cell(tr,r.customer_id?"Kunde":"Gast","hide-s");
      cell(tr,Number.isInteger(r.total_cents)?fmt(r.total_cents):"–","num price");
      const td=document.createElement("td"),sel=document.createElement("select");
      sel.dataset.oid=r.id;sel.dataset.old=r.status;sel.setAttribute("aria-label",`Status von Bestellung AIMN-${r.id}`);
      Object.entries(STATUS).forEach(([k,l])=>{const o=document.createElement("option");o.value=k;o.textContent=l;o.selected=k===r.status;sel.append(o)});
      td.append(sel);tr.append(td);
      const tdd=document.createElement("td"),bt=document.createElement("button");
      bt.type="button";bt.className="btn linkbtn";bt.textContent="Details";bt.setAttribute("aria-expanded","false");bt.setAttribute("aria-controls","ordd-"+r.id);
      bt.addEventListener("click",()=>adOrdDetail(bt,tr,r));tdd.append(bt);tr.append(tdd);tb.append(tr);
    });
    amsg("adOrdMsg",data.length?`${data.length} ${data.length===1?"Bestellung":"Bestellungen"}${data.length===50?" (die neuesten 50)":""}.`:"Noch keine Bestellungen.");
  }catch(e){if(run!==adRun)return;console.warn("AIMN: Bestellungen (Verwaltung) nicht geladen:",e&&e.message||e);amsg("adOrdMsg",dbMsg(e)+" (Bestellungen konnten nicht geladen werden.)","err")}
}
/* Details einer Bestellung (nur Admin; RLS liefert sie nur dem Admin). Alles per textContent. */
const PAY={rechnung:"Rechnung (Demo)",karte:"Kreditkarte (Testkarte)",wallet:"AIMN Demo-Wallet",frei:"kostenlos"};
function adOrdDetail(bt,tr,r){
  const id="ordd-"+r.id,old=document.getElementById(id);
  if(old){old.remove();bt.setAttribute("aria-expanded","false");bt.textContent="Details";return}
  const row=document.createElement("tr"),td=document.createElement("td");row.id=id;row.className="ordd";td.colSpan=tr.children.length;
  const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
  const grid=add(td,"div",null,"orddgrid");
  const a=add(grid,"div");add(a,"h3","Wer hat bestellt?");
  add(a,"p",[str(r.billing_first_name,40),str(r.billing_last_name,40)].filter(Boolean).join(" ")||"–");
  if(str(r.billing_company,60))add(a,"p",str(r.billing_company,60));
  add(a,"p",str(r.billing_street,60)||"–");add(a,"p",[str(r.billing_postal_code,5),str(r.billing_city,40)].filter(Boolean).join(" ")||"–");
  add(a,"p",str(r.billing_email,254)||"–");
  add(a,"p",r.customer_id?"mit Kundenkonto bestellt":"als Gast bestellt (ohne Konto)","note");
  const b=add(grid,"div");add(b,"h3","Was wurde bestellt?");const ul=add(b,"ul");
  (Array.isArray(r.order_items)?r.order_items:[]).forEach(i=>{if(!i||!Number.isInteger(i.quantity))return;const n=byId[i.product_id]?byId[i.product_id].name:String(i.product_id||"–");
    add(ul,"li",`${n}: ${platz(i.quantity)} × ${Number.isInteger(i.unit_price_cents)?fmt(i.unit_price_cents):"–"}`)});
  if(!ul.children.length)add(ul,"li","keine Positionen");
  const c=add(grid,"div");add(c,"h3","Zahlung und Summen");
  add(c,"p","Zahlungsart: "+(PAY[r.payment_method]||"–"));
  add(c,"p","Gutschein: "+(str(r.coupon_code,20)||"keiner"));
  if(Number.isInteger(r.subtotal_cents))add(c,"p","Zwischensumme: "+fmt(r.subtotal_cents));
  if(Number.isInteger(r.discount_cents)&&r.discount_cents>0)add(c,"p","Rabatt: − "+fmt(r.discount_cents));
  if(Number.isInteger(r.total_cents))add(c,"p","Gesamt: "+fmt(r.total_cents)+(Number.isInteger(r.vat_cents)?` (enthält ${fmt(r.vat_cents)} MwSt.)`:""));
  add(td,"p","Demo: Es wurde nichts bezahlt. Personendaten nur für die Abwicklung verwenden.","note");
  row.append(td);tr.after(row);bt.setAttribute("aria-expanded","true");bt.textContent="Schließen";
}
async function adOrdStatus(sel){
  const id=+sel.dataset.oid,want=sel.value,old=sel.dataset.old,run=adRun;
  sel.disabled=true;amsg("adOrdMsg","Wird gespeichert …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("orders").update({status:want}).eq("id",id).select("id,status"));
    if(run!==adRun)return;
    if(status===401){sel.value=old;await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1||data[0].status!==want){sel.value=old;amsg("adOrdMsg",`Nicht gespeichert: Bei Bestellung AIMN-${id} wurde keine Zeile geändert.`,"err");return}
    sel.dataset.old=want;amsg("adOrdMsg",`Gespeichert: AIMN-${id} ist jetzt „${STATUS[want]}“.`,"ok");
  }catch(e){if(run!==adRun)return;sel.value=old;console.warn("AIMN: Status nicht gespeichert:",e&&e.message||e);amsg("adOrdMsg",dbMsg(e)+" Nichts gespeichert.","err")}
  finally{if(run===adRun)sel.disabled=false}
}

/* Reiter "Verwaltung", "Inhalte", "Statistik" und "Chatbot" (Tastatur: Pfeil links/rechts, Pos1, Ende) */
const AD_TABS=["tabAdm","tabInh","tabStat","tabBot"];
function adTab(id,focus){
  AD_TABS.forEach(t=>{const on=t===id,b=$(t);b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;$(b.getAttribute("aria-controls")).hidden=!on});
  if(focus)$(id).focus();
  if(id==="tabInh"&&!cmsLoaded)cmsLoadAll();
  if(id==="tabStat"&&!stLoaded)stLoad();
  if(id==="tabBot"&&!botLoaded)botLoad();
}
function adTabKey(e){
  const k=e.key;if(k!=="ArrowRight"&&k!=="ArrowLeft"&&k!=="Home"&&k!=="End")return;e.preventDefault();
  const i=Math.max(0,AD_TABS.indexOf(document.activeElement&&document.activeElement.id)),n=AD_TABS.length;
  adTab(AD_TABS[k==="Home"?0:k==="End"?n-1:k==="ArrowRight"?(i+1)%n:(i+n-1)%n],true);
}
/* Statistik: Kennzahlen kommen fertig gerechnet aus der Datenbank (analytics_summary), nur für den Admin */
let stLoaded=false,stRun=0,clearArm=null;
const num=v=>Number.isInteger(v)&&v>=0?v:0;
const pct=(a,b)=>b?(Math.round(a/b*1000)/10).toLocaleString("de-DE",{minimumFractionDigits:1})+" %":"–";
function stClear(){stLoaded=false;stRun++;abRun++;["abTab","abCheck"].forEach(id=>$(id)&&$(id).replaceChildren());if($("abRes"))$("abRes").textContent="";["stKpi","stFun","stTopV","stTopA","stDay"].forEach(id=>$(id).replaceChildren());amsg("stMsg","");amsg("stDelMsg","")}
function kpi(label,value,basis,target){const d=document.createElement("div"),l=document.createElement("span"),b=document.createElement("b"),s=document.createElement("small");d.className="kpi";l.className="note";l.textContent=label;b.textContent=value;s.textContent=basis||"";d.append(l,b,s);$(target||"stKpi").append(d)}
function topList(id,list,unit){
  const ol=$(id);ol.replaceChildren();
  (Array.isArray(list)?list:[]).forEach(x=>{if(!x||typeof x.id!=="string")return;const li=document.createElement("li"),n=document.createElement("b");li.textContent=(byId[x.id]?byId[x.id].name:x.id)+" ";n.textContent=`${num(x.n)} ${x.n===1?unit[0]:unit[1]}`;li.append(n);ol.append(li)});
  if(!ol.children.length){const li=document.createElement("li");li.className="note";li.textContent="Noch keine Daten.";ol.append(li)}
}
async function stLoad(){
  const run=++stRun,days=+$("stDays").value===7?7:30;
  abLoad();
  amsg("stMsg","Statistik wird geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().rpc("analytics_summary",{p_days:days}));
    if(run!==stRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!data||typeof data!=="object")throw new Error("Unerwartete Antwort");
    const s=data,ses=num(s.sessions),cartS=num(s.sessions_cart),buyS=num(s.sessions_purchase),orders=num(s.orders),rev=num(s.revenue_cents);
    $("stKpi").replaceChildren();
    kpi("Sitzungen",ses.toLocaleString("de-DE"),`${num(s.events).toLocaleString("de-DE")} Ereignisse`);
    kpi("Warenkorb-Quote",pct(cartS,ses),`${cartS} von ${ses} Sitzungen`);
    kpi("Bestellquote",pct(buyS,ses),`${buyS} von ${ses} Sitzungen`);
    kpi("Abbruch im Warenkorb",pct(num(s.sessions_abandon),cartS),`${num(s.sessions_abandon)} von ${cartS} Sitzungen mit Warenkorb`);
    kpi("Bestellungen",orders.toLocaleString("de-DE"),`Umsatz ${fmt(rev)} (Demo)`);
    kpi("Ø Bestellwert",orders?fmt(Math.round(rev/orders)):"–",`mit Gutschein: ${pct(num(s.orders_coupon),orders)}`);
    const tb=$("stFun");tb.replaceChildren();
    [["Seite geladen","sessions_page_view"],["Produkt angesehen","sessions_view_item"],["In den Warenkorb","sessions_cart"],["Warenkorb angesehen","sessions_view_cart"],["Kasse begonnen","sessions_checkout"],["Bestellung","sessions_purchase"]].forEach(([l,k])=>{
      const n=num(s[k]),tr=document.createElement("tr");cell(tr,l,"","th");cell(tr,n.toLocaleString("de-DE"),"num");
      const td=document.createElement("td"),bar=document.createElement("span"),fill=document.createElement("span"),t=document.createElement("span");
      bar.className="bar";bar.setAttribute("aria-hidden","true");fill.style.width=(ses?Math.min(100,n/ses*100):0)+"%";bar.append(fill);t.textContent=pct(n,ses);td.append(bar,t);tr.append(td);tb.append(tr);
    });
    topList("stTopV",s.top_viewed,["Ansicht","Ansichten"]);topList("stTopA",s.top_added,["Platz","Plätze"]);
    const dt=$("stDay");dt.replaceChildren();
    (Array.isArray(s.per_day)?s.per_day:[]).forEach(x=>{if(!x||!/^\d{4}-\d{2}-\d{2}$/.test(x.day))return;const tr=document.createElement("tr");cell(tr,new Date(x.day+"T12:00:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric"}),"","th");cell(tr,num(x.sessions).toLocaleString("de-DE"),"num");dt.append(tr)});
    stLoaded=true;
    amsg("stMsg",ses?`Zeitraum: letzte ${days} Tage. Stand: ${new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr.`:`Noch keine Ereignisse in den letzten ${days} Tagen. Gezählt wird erst nach Einwilligung im Banner.`);
  }catch(e){if(run!==stRun)return;console.warn("AIMN: Statistik nicht geladen:",e&&e.message||e);amsg("stMsg",dbMsg(e)+" (Statistik konnte nicht geladen werden.)","err")}
}
/* Chatbot (Tag 53, Teil C): Kosten, Tokens und Fehler aus chat_log, fertig gerechnet von chat_kosten() in der
   Datenbank. Lesen darf nur der Admin (Spaltenrecht ohne Fragen und Antworten, RLS mit is_admin()).
   Kosten in US-Dollar, wie Anthropic abrechnet; nur zur Anzeige, hier wird nicht weitergerechnet. */
let botLoaded=false,botRun=0;
const BOT_ERR={gekuerzt:"Gekürzt",abgelehnt:"Abgelehnt",zu_lang:"Frage zu lang",fehler:"Technischer Fehler"};
const usd=v=>{const n=Number(v);return Number.isFinite(n)&&n>=0?n.toLocaleString("de-DE",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:5}):"–"};
const de0=v=>num(v).toLocaleString("de-DE");
function botClear(){botLoaded=false;botRun++;["botHeute","botMonat","botErr","botLast"].forEach(id=>$(id)&&$(id).replaceChildren());if($("botTop"))$("botTop").textContent="";amsg("botMsg","")}
function botKpis(target,z){
  /* V1.4: kosten, Tokens und Fehler enthalten Chat und Antwortvorschläge (aufrufe); Gespräche nur Chat */
  const t=$(target);t.replaceChildren();const a=num(z.antworten),g=num(z.gespraeche),v=num(z.vorschlaege),n=num(z.aufrufe)||a+v,f=num(z.fehler);
  kpi("Kosten gesamt",usd(z.kosten),`Chat ${usd(z.kosten_chat)}, Vorschläge ${usd(z.kosten_vorschlaege)}`,target);
  kpi("Chat",`${de0(a)} ${a===1?"Antwort":"Antworten"}`,`in ${de0(g)} ${g===1?"Gespräch":"Gesprächen"}`,target);
  kpi("Kosten je Gespräch",g?usd(z.kosten_je_gespraech):"–","Durchschnitt, nur Chat",target);
  kpi("Antwortvorschläge",de0(v),v?`zusammen ${usd(z.kosten_vorschlaege)}`:"in der Verwaltung erstellt",target);
  kpi("Tokens Eingabe",de0(z.eingabe),n?`Ø ${de0(Math.round(num(z.eingabe)/n))} je Aufruf`:"",target);
  kpi("Tokens Ausgabe",de0(z.ausgabe),n?`Ø ${de0(Math.round(num(z.ausgabe)/n))} je Aufruf`:"",target);
  kpi("Fehler",de0(f),n?`${pct(f,n)} aller Aufrufe`:"",target);
}
async function botLoad(){
  const run=++botRun;
  amsg("botMsg","Chatbot-Zahlen werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().rpc("chat_kosten"));
    if(run!==botRun)return;
    if(status===401){await dropSession();return}
    if(error){if(error.code==="PGRST202"){amsg("botMsg","Die Datenbank kennt die Auswertung noch nicht: bitte supabase/chatkosten.sql im Supabase SQL Editor ausführen.","err");return}throw error}
    if(!data||typeof data!=="object"||!data.heute||!data.monat)throw new Error("Unerwartete Antwort");
    const h=data.heute,m=data.monat;
    botKpis("botHeute",h);botKpis("botMonat",m);
    const tb=$("botErr");tb.replaceChildren();
    [["gekuerzt","gekuerzt"],["abgelehnt","abgelehnt"],["zu_lang","zu_lang"],["fehler","technisch"]].forEach(([s,k])=>{const tr=document.createElement("tr");cell(tr,BOT_ERR[s],"","th");cell(tr,de0(h[k]),"num");cell(tr,de0(m[k]),"num");tb.append(tr)});
    const lb=$("botLast");lb.replaceChildren();
    (Array.isArray(data.letzte_fehler)?data.letzte_fehler:[]).forEach(x=>{if(!x||!BOT_ERR[x.status])return;const tr=document.createElement("tr");cell(tr,fmtDate(x.zeit),"","th");cell(tr,x.art==="vorschlag"?"Antwortvorschlag":"Chat");cell(tr,BOT_ERR[x.status]);lb.append(tr)});
    if(!lb.children.length){const tr=document.createElement("tr"),td=cell(tr,"Keine Fehler in diesem Monat.","note");td.colSpan=3;lb.append(tr)}
    const top=data.teuerstes_gespraech;
    $("botTop").textContent=top&&typeof top==="object"?`Teuerstes Gespräch im Monat: ${usd(top.kosten)} für ${de0(top.antworten)} ${num(top.antworten)===1?"Antwort":"Antworten"}, begonnen ${fmtDate(top.beginn)}.`:"";
    /* Das Protokoll wird nach 30 Tagen gelöscht: Hinweis nur, wenn der Monatsanfang älter ist (am 31.) */
    const start=new Date(data.monat_ab),cut=!isNaN(start)&&Date.now()-start>30*864e5;
    botLoaded=true;
    amsg("botMsg",num(m.antworten)||num(m.vorschlaege)?`Stand: ${new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr. Erste Antwort im Monat: ${fmtDate(data.daten_ab)}${cut?" (Einträge älter als 30 Tage sind schon gelöscht und fehlen in der Monatssumme)":""}.`:"In diesem Monat hat der Chatbot noch nicht geantwortet.");
  }catch(e){if(run!==botRun)return;console.warn("AIMN: Chatbot-Zahlen nicht geladen:",e&&e.message||e);amsg("botMsg",dbMsg(e)+" (Chatbot-Zahlen konnten nicht geladen werden.)","err")}
}
/* A/B-Test (Tag 51): Zahlen je Variante aus ab_test_summary(), gerechnet in der Datenbank.
   Täglich sichtbar: Aufteilung, Datenqualität und Leitplanke (Bestellquote). Die Hauptkennzahl und das Ergebnis
   erscheinen erst nach dem Testende, damit niemand nach Zwischenständen entscheidet (Konzept, Abschnitt 6). */
const AB_TARGET=1818;   /* Sitzungen mit Produktseite je Variante (Konzept, Abschnitt 5) */
let abRun=0;
/* Standardnormalverteilung (Näherung nach Abramowitz und Stegun 26.2.17, Fehler unter 0,0000001) */
function normCdf(z){const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
const pTwoSided=z=>2*(1-normCdf(Math.abs(z)));
/* Zwei Quoten vergleichen (zweiseitiger z-Test für zwei Anteile): Ist der Unterschied auch Zufall? */
function abZTest(x1,n1,x2,n2){if(!n1||!n2)return null;const p=(x1+x2)/(n1+n2),se=Math.sqrt(p*(1-p)*(1/n1+1/n2));if(!se)return null;return pTwoSided((x2/n2-x1/n1)/se)}
const pp=(a,b)=>{const d=Math.round(a*1000-b*1000)/10;return (d>0?"+":"")+d.toLocaleString("de-DE",{minimumFractionDigits:1})+" Prozentpunkte"};
const deDate=s=>new Date(s+"T12:00:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"});
function abCheck(ok,text){const li=document.createElement("li");li.className=ok?"ok":"warn";li.textContent=(ok?"In Ordnung: ":"Prüfen: ")+text;$("abCheck").append(li)}
async function abLoad(){
  const run=++abRun,today=abToday(),ended=today>AB.end;
  ["abTab","abCheck"].forEach(id=>$(id).replaceChildren());$("abRes").textContent="";
  $("abInfo").textContent=`Laufzeit ${deDate(AB.start)} bis ${deDate(AB.end)} (${today<AB.start?"noch nicht gestartet":ended?"beendet":"läuft"}). Ziel: ${AB_TARGET.toLocaleString("de-DE")} Sitzungen mit Produktseite je Variante.`;
  amsg("abMsg","A/B-Test wird geladen …");
  try{
    const {data,error}=await withTimeout(dbClient().rpc("ab_test_summary",{p_experiment:AB.id}));
    if(run!==abRun)return;
    if(error){if(error.code==="PGRST202"){amsg("abMsg","Die Datenbank kennt den A/B-Test noch nicht: bitte supabase/abtest.sql im Supabase SQL Editor ausführen.","err");return}throw error}
    if(!data||typeof data!=="object")throw new Error("Unerwartete Antwort");
    const V=data.variants&&typeof data.variants==="object"?data.variants:{};
    const g=k=>{const x=V[k]||{};return {s:num(x.sessions),vi:num(x.sessions_view_item),ac:num(x.sessions_item_cart),pu:num(x.sessions_item_purchase)}};
    const a=g("A"),b=g("B"),tb=$("abTab");
    [["A (wie bisher)",a],["B (mit Lieferhinweis)",b]].forEach(([l,x])=>{
      const tr=document.createElement("tr");cell(tr,l,"","th");cell(tr,x.s.toLocaleString("de-DE"),"num");
      cell(tr,`${x.vi.toLocaleString("de-DE")} von ${AB_TARGET.toLocaleString("de-DE")}`,"num");
      const de=n=>n.toLocaleString("de-DE");
      cell(tr,ended?`${pct(x.ac,x.vi)} (${de(x.ac)} von ${de(x.vi)})`:"nach Testende","num");
      cell(tr,`${pct(x.pu,x.vi)} (${de(x.pu)} von ${de(x.vi)})`,"num");tb.append(tr);
    });
    /* Prüfungen während des Tests (Konzept, Abschnitt 6, P4 bis P6) */
    const n=a.s+b.s;let srmBad=false;
    if(n<100)abCheck(true,`Aufteilung: erst ${n} Sitzungen, für eine Prüfung zu wenige (ab 100).`);
    else{const p=pTwoSided((a.s-n/2)/Math.sqrt(n/4));srmBad=p<0.01;abCheck(p>=0.01,`Aufteilung A ${pct(a.s,n)}, B ${pct(b.s,n)}${p<0.01?": weicht deutlich von 50 zu 50 ab. Fehler suchen, Ergebnis nicht verwenden.":"."}`)}
    const mix=num(data.sessions_mixed),wo=num(data.events_without_variant),dup=num(data.duplicates);
    abCheck(!mix,`${mix} ${mix===1?"Sitzung":"Sitzungen"} mit beiden Varianten (nicht mitgezählt).`);
    abCheck(!wo,`${wo} ${wo===1?"Ereignis":"Ereignisse"} ohne Variante im Testzeitraum.`);
    abCheck(!dup,`${dup} doppelte ${dup===1?"Ereignis":"Ereignisse"}.`);
    if(a.vi&&b.vi)abCheck(b.pu/b.vi>=a.pu/a.vi-0.01,`Leitplanke Bestellquote: B ${pp(b.pu/b.vi,a.pu/a.vi)} gegenüber A.`);
    /* Ergebnis erst nach dem Testende */
    if(!ended){$("abRes").textContent="Ergebnis erst nach dem Testende am "+deDate(AB.end)+". Bis dahin nur Aufteilung, Datenqualität und Leitplanke prüfen.";}
    else if(!a.vi||!b.vi){$("abRes").textContent="Keine Sitzungen mit Produktseite in einer der Varianten: kein Ergebnis möglich.";}
    else{
      const qa=a.ac/a.vi,qb=b.ac/b.vi,p=abZTest(a.ac,a.vi,b.ac,b.vi),guard=b.pu/b.vi<a.pu/a.vi-0.01,small=a.vi<AB_TARGET||b.vi<AB_TARGET;
      const real=p!==null&&p<0.05;
      $("abRes").textContent=`Warenkorb-Quote A ${pct(a.ac,a.vi)}, B ${pct(b.ac,b.vi)}: ${pp(qb,qa)}. `+
        (p===null?"Kein Test möglich. ":`Wahrscheinlichkeit, dass ein so großer Unterschied nur Zufall ist: ${(Math.round(p*1000)/10).toLocaleString("de-DE")} % (${real?"unter 5 %, also kein bloßer Zufall":"5 % oder mehr, also kann es Zufall sein"}). `)+
        (small?"Die geplante Sitzungszahl wurde nicht erreicht; das Ergebnis ist nur eingeschränkt aussagekräftig. ":"")+
        (srmBad?"Die Aufteilung weicht deutlich von 50 zu 50 ab: Das Ergebnis ist nicht verwendbar, erst den Fehler finden.":guard?"Die Leitplanke ist verletzt (Bestellquote von B mehr als 1 Prozentpunkt niedriger): B nicht übernehmen.":real&&qb>qa&&qb>=0.28&&!small?"Die Hypothese ist bestätigt: B übernehmen.":"Die Hypothese ist nicht bestätigt: Entscheidung im Testbericht begründen.");
    }
    amsg("abMsg",`${num(data.events).toLocaleString("de-DE")} Ereignisse mit Variante.`);
  }catch(e){if(run!==abRun)return;console.warn("AIMN: A/B-Test nicht geladen:",e&&e.message||e);amsg("abMsg",dbMsg(e)+" (A/B-Test konnte nicht geladen werden.)","err")}
}
/* Löschen: alte Ereignisse (älter als 30 Tage) oder alle Testdaten; "Alle löschen" braucht einen zweiten Klick */
/* Kontoverwaltung (V3.9). Passwörter sind nur als Hashwert gespeichert und nie lesbar. */
const ACC_MSG={AIMN_NOT_ADMIN:"Nur der Admin darf Konten verwalten.",AIMN_SELF_DELETE:"Das eigene Admin-Konto kann hier nicht gelöscht werden.",
  AIMN_ADMIN_PROTECTED:"Admin-Konten sind geschützt und können hier nicht gelöscht werden.",AIMN_USER_NOT_FOUND:"Dieses Konto gibt es nicht mehr. Die Liste wird neu geladen."};
async function adResetPw(b,r){
  const email=str(r.email,254);if(!email||!EMAIL_RE.test(email)){amsg("adCustMsg","Für dieses Konto ist keine gültige E-Mail hinterlegt.","err");return}
  b.disabled=true;amsg("adCustMsg","Passwort-Link wird angefordert …");
  try{
    const to=/^https?:$/.test(location.protocol)?new URL("konto.html",location.href).href:undefined;
    const {error}=await withTimeout(dbClient().auth.resetPasswordForEmail(email,{redirectTo:to}));
    if(error)throw error;
    amsg("adCustMsg",`Link zum Zurücksetzen an ${email} angefordert. Die Person setzt ihr neues Passwort selbst. Hinweis: Ohne eigenen E-Mail-Server stellt Supabase nur wenige E-Mails pro Stunde zu, und nur an Adressen aus dem Supabase-Team.`,"ok");
  }catch(e){console.warn("AIMN: Passwort-Link nicht angefordert:",e&&e.message||e);amsg("adCustMsg",(e&&e.status===429?"Zu viele E-Mails in kurzer Zeit. Bitte später erneut versuchen.":dbMsg(e))+" (Kein Link verschickt.)","err")}
  finally{b.disabled=false}
}
/* Kontaktanfragen aus dem Chat (V4.1, supabase/anfragen.sql). Lesen, Status ändern und löschen erlaubt
   die Datenbank nur dem Admin (RLS mit is_admin()). Erledigte löscht ein Auftrag 90 Tage nach Erledigung.
   Alle Werte nur per textContent. */
const ANF_STATUS={offen:"Offen",in_bearbeitung:"In Bearbeitung",erledigt:"Erledigt"},ANF_KEEP_DAYS=90;
const anfGone=r=>{const d=new Date(r.erledigt_at);if(r.status!=="erledigt"||isNaN(d))return "";d.setDate(d.getDate()+ANF_KEEP_DAYS);return "wird am "+d.toLocaleDateString("de-DE")+" gelöscht"};
async function adLoadAnfragen(run){
  amsg("adAnfMsg","Anfragen werden geladen …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("anfragen").select("id,created_at,name,email,anliegen,status,erledigt_at").order("created_at",{ascending:false}).limit(100));
    if(run!==adRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const tb=$("adAnf");tb.replaceChildren();let open=0;
    data.forEach(r=>{
      if(!r||!Number.isInteger(r.id)||!ANF_STATUS[r.status])return;
      if(r.status!=="erledigt")open++;
      const tr=document.createElement("tr");
      /* data-label: Beschriftung, wenn die Zeile auf dem Smartphone als Karte erscheint (CSS .anftable) */
      cell(tr,fmtDate(r.created_at),"","th").dataset.label="Eingang";
      cell(tr,str(r.name,100)||"–").dataset.label="Name";
      const tm=document.createElement("td"),mail=str(r.email,254);tm.dataset.label="E-Mail";
      if(mail&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)){const a=document.createElement("a");a.href="mailto:"+encodeURIComponent(mail).replace("%40","@");a.textContent=mail;tm.append(a)}else tm.textContent="–";
      tr.append(tm);
      const ta=document.createElement("td"),text=str(r.anliegen,1000)||"–";ta.className="anftext";ta.dataset.label="Anliegen";
      if(text.length>120){const d=document.createElement("details"),s=document.createElement("summary"),p=document.createElement("p");s.textContent=text.slice(0,100).trimEnd()+" …";p.textContent=text;d.append(s,p);ta.append(d)}else ta.textContent=text;
      tr.append(ta);
      const ts=document.createElement("td"),sel=document.createElement("select"),gone=document.createElement("span");ts.dataset.label="Status";
      sel.dataset.aid=r.id;sel.dataset.old=r.status;sel.setAttribute("aria-label",`Status der Anfrage von ${str(r.name,100)||"unbekannt"} vom ${fmtDate(r.created_at)}`);
      Object.entries(ANF_STATUS).forEach(([k,l])=>{const o=document.createElement("option");o.value=k;o.textContent=l;o.selected=k===r.status;sel.append(o)});
      gone.className="note anfgone";gone.textContent=anfGone(r);ts.append(sel,gone);tr.append(ts);
      const td=document.createElement("td"),b=document.createElement("button"),v=document.createElement("button");td.className="anfdel";
      v.type="button";v.className="btn linkbtn";v.textContent="Antwort vorschlagen";v.setAttribute("aria-label",`Antwort vorschlagen für die Anfrage von ${str(r.name,100)||"unbekannt"}`);
      v.addEventListener("click",()=>adAnfVorschlag(v,r,tr));
      b.type="button";b.className="btn linkbtn";b.textContent="Löschen";b.setAttribute("aria-label",`Anfrage von ${str(r.name,100)||"unbekannt"} löschen`);
      b.addEventListener("click",()=>adAnfDelete(b,r));td.append(v,b);tr.append(td);tb.append(tr);
    });
    amsg("adAnfMsg",data.length?`${data.length} ${data.length===1?"Anfrage":"Anfragen"}, davon ${open} offen oder in Bearbeitung${data.length===100?" (die neuesten 100)":""}.`:"Noch keine Anfragen.");
  }catch(e){if(run!==adRun)return;console.warn("AIMN: Anfragen nicht geladen:",e&&e.message||e);amsg("adAnfMsg",dbMsg(e)+" (Anfragen konnten nicht geladen werden.)","err")}
}
async function adAnfStatus(sel){
  const id=+sel.dataset.aid,want=sel.value,old=sel.dataset.old,run=adRun;
  sel.disabled=true;amsg("adAnfMsg","Wird gespeichert …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("anfragen").update({status:want}).eq("id",id).select("id,status,erledigt_at"));
    if(run!==adRun)return;
    if(status===401){sel.value=old;await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1||data[0].status!==want){sel.value=old;amsg("adAnfMsg","Nicht gespeichert: Es wurde keine Zeile geändert.","err");return}
    sel.dataset.old=want;const g=sel.parentElement.querySelector(".anfgone");if(g)g.textContent=anfGone(data[0]);
    amsg("adAnfMsg",`Gespeichert: Die Anfrage ist jetzt „${ANF_STATUS[want]}“.${want==="erledigt"?` Sie wird nach ${ANF_KEEP_DAYS} Tagen automatisch gelöscht.`:""}`,"ok");
  }catch(e){if(run!==adRun)return;sel.value=old;console.warn("AIMN: Anfrage-Status nicht gespeichert:",e&&e.message||e);amsg("adAnfMsg",dbMsg(e)+" Nichts gespeichert.","err")}
  finally{if(run===adRun)sel.disabled=false}
}
/* Antwortvorschlag (V1.4, chatbotregeln.md Abschnitt 7): Der Browser schickt nur die Nummer der Anfrage und die
   Anmeldung an die Funktion "chat". Sie prüft is_admin() in der Datenbank, liest das Anliegen selbst und schickt nur
   das Anliegen an Claude, nie Name oder E-Mail. Den Platzhalter [Name] ersetzt erst dieser Browser.
   Der Vorschlag steht nur im Textfeld: nichts wird gespeichert, nichts verschickt. */
const VOR_TIMEOUT=30000;
let vorBusy=false;
function adAnfVorBox(tr,r){
  let box=tr.nextElementSibling;
  if(box&&box.classList.contains("anfvor"))return box;
  box=document.createElement("tr");box.className="anfvor";
  const td=document.createElement("td");td.colSpan=6;
  const id="anfVor"+r.id,lab=document.createElement("label"),ta=document.createElement("textarea"),note=document.createElement("p");
  lab.htmlFor=id;lab.textContent=`Antwortvorschlag für ${str(r.name,100)||"unbekannt"} (KI-generiert)`;
  ta.id=id;ta.rows=9;ta.maxLength=3000;ta.spellcheck=true;
  note.className="note";note.textContent="Von der KI erstellt: Bitte prüfen, Platzhalter in eckigen Klammern ausfüllen und selbst per E-Mail senden. Der Text wird nicht gespeichert.";
  const bar=document.createElement("div"),copy=document.createElement("button"),close=document.createElement("button");bar.className="anfvorbar";
  copy.type="button";copy.className="btn";copy.textContent="Kopieren";
  copy.addEventListener("click",()=>adAnfCopy(ta));
  close.type="button";close.className="btn linkbtn";close.textContent="Schließen";
  close.addEventListener("click",()=>{box.remove();const v=tr.querySelector(".anfdel .btn");if(v)v.focus()});
  bar.append(copy,close);td.append(lab,ta,note,bar);box.append(td);tr.after(box);
  return box;
}
async function adAnfCopy(ta){
  const text=ta.value;if(!text.trim()){amsg("adAnfMsg","Das Textfeld ist leer.","err");return}
  /* Erst die moderne Zwischenablage, dann der ältere Weg über die Markierung, zuletzt Hinweis auf Strg+C */
  let ok=false;
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);ok=true}}catch(_){}
  if(!ok){ta.focus();ta.select();try{ok=document.execCommand("copy")}catch(_){}}
  if(ok)amsg("adAnfMsg","Vorschlag kopiert. Jetzt in Ihre E-Mail einfügen.","ok");
  else{ta.focus();ta.select();amsg("adAnfMsg","Kopieren ging nicht. Der Text ist markiert: bitte mit Strg+C kopieren.","err")}
}
async function adAnfVorschlag(b,r,tr){
  if(b.getAttribute("aria-disabled")==="true"){amsg("adAnfMsg",b.title,"err");return}
  if(vorBusy)return;
  if(!CHAT_URL){amsg("adAnfMsg","Die Supabase-Adresse fehlt in js/supabase-config.js.","err");return}
  let token="";
  try{const {data}=await dbClient().auth.getSession();token=data&&data.session&&data.session.access_token||""}catch(_){}
  if(!token){await dropSession();return}
  vorBusy=true;const label=b.textContent;b.disabled=true;b.textContent="Wird erstellt …";
  amsg("adAnfMsg","Antwortvorschlag wird erstellt …");
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),VOR_TIMEOUT);
  let text=null,fail="Der Vorschlag konnte gerade nicht erstellt werden. Bitte später noch einmal versuchen.",status=0;
  try{
    const res=await fetch(CHAT_URL,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({typ:"vorschlag",anfrage_id:r.id}),signal:ac.signal});
    status=res.status;let d=null;try{d=await res.json()}catch(_){}
    if(res.ok&&d&&typeof d.vorschlag==="string"&&d.vorschlag.trim())text=d.vorschlag.trim().slice(0,3000);
    else if(res.status===404&&!(d&&d.error))fail="Die Funktion chat ist noch nicht eingerichtet.";
    else if(d&&typeof d.error==="string"&&d.error.length<=300)fail=d.error;
    if(!res.ok)console.warn("AIMN Vorschlag: Status",res.status);
  }catch(e){console.warn("AIMN Vorschlag:",e&&e.name==="AbortError"?"Zeitüberschreitung":e)}
  finally{clearTimeout(t);vorBusy=false}
  b.textContent=label;
  if(status===401){b.disabled=false;await dropSession();return}
  if(!text){
    /* Anfrage vor dem Stichtag: Knopf bleibt gesperrt (aria-disabled, damit der Fokus bleibt), sonst erneut versuchbar */
    b.disabled=false;if(status===403){b.setAttribute("aria-disabled","true");b.title=fail;b.focus()}
    amsg("adAnfMsg",fail,"err");return
  }
  b.disabled=false;
  /* Namen erst hier einsetzen: Claude kennt ihn nicht */
  const name=str(r.name,100);if(name)text=text.split("[Name]").join(name);
  const box=adAnfVorBox(tr,r),ta=box.querySelector("textarea");
  ta.value=text;ta.focus();
  amsg("adAnfMsg","Antwortvorschlag erstellt. Bitte prüfen und anpassen; gesendet wird nichts.","ok");
}
const anfArm=new WeakMap();
async function adAnfDelete(b,r){
  const label="Löschen";
  if(!anfArm.has(b)){b.textContent="Endgültig löschen? Noch einmal klicken";anfArm.set(b,setTimeout(()=>{anfArm.delete(b);b.textContent=label},6000));return}
  clearTimeout(anfArm.get(b));anfArm.delete(b);b.textContent=label;
  b.disabled=true;amsg("adAnfMsg","Anfrage wird gelöscht …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from("anfragen").delete().eq("id",r.id).select("id"));
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1){amsg("adAnfMsg","Nicht gelöscht: Es wurde keine Zeile gefunden.","err");b.disabled=false;return}
    const run=++adRun;await adLoadAnfragen(run);
    amsg("adAnfMsg","Anfrage gelöscht.","ok");
  }catch(e){console.warn("AIMN: Anfrage nicht gelöscht:",e&&e.message||e);amsg("adAnfMsg",dbMsg(e)+" Nichts gelöscht.","err");b.disabled=false}
}
const delArm=new WeakMap();
async function adDeleteUser(b,r){
  const label="Konto löschen";
  if(!delArm.has(b)){b.textContent="Endgültig löschen? Noch einmal klicken";delArm.set(b,setTimeout(()=>{delArm.delete(b);b.textContent=label},6000));return}
  clearTimeout(delArm.get(b));delArm.delete(b);b.textContent=label;
  b.disabled=true;amsg("adCustMsg","Konto wird gelöscht …");
  try{
    const {data,error}=await withTimeout(dbClient().rpc("admin_delete_user",{p_id:r.id}));
    if(error)throw error;
    const k=data&&Number.isInteger(data.orders_kept)?data.orders_kept:0;
    const run=++adRun;adLoadOrders(run);await adLoadCustomers(run);
    amsg("adCustMsg",`Konto ${str(r.email,254)||""} gelöscht.${k?` ${k} ${k===1?"Bestellung bleibt":"Bestellungen bleiben"} als Beleg erhalten (Aufbewahrungspflicht), ohne Verbindung zum Konto.`:""}`,"ok");
  }catch(e){
    const code=String(e&&e.message||"").trim();console.warn("AIMN: Konto nicht gelöscht:",code);
    amsg("adCustMsg",(ACC_MSG[code]||dbMsg(e))+" Nichts gelöscht.","err");b.disabled=false;
    if(code==="AIMN_USER_NOT_FOUND"){const run=++adRun;adLoadCustomers(run)}
  }
}
async function stDelete(kind){
  const b=$(kind==="clear"?"stClear":"stPurge"),label="Alle Ereignisse löschen (Testdaten)";
  if(kind==="clear"&&!clearArm){b.textContent="Wirklich alle löschen? Zum Bestätigen noch einmal klicken";clearArm=setTimeout(()=>{clearArm=null;b.textContent=label},6000);return}
  if(clearArm){clearTimeout(clearArm);clearArm=null;$("stClear").textContent=label}
  b.disabled=true;amsg("stDelMsg","Wird gelöscht …");
  try{
    const {data,error}=await withTimeout(dbClient().rpc(kind==="clear"?"clear_events":"purge_old_events"));
    if(error)throw error;
    amsg("stDelMsg",`${num(data)} ${num(data)===1?"Ereignis":"Ereignisse"} gelöscht.`,"ok");stLoad();
  }catch(e){console.warn("AIMN: Löschen fehlgeschlagen:",e&&e.message||e);amsg("stDelMsg",dbMsg(e)+" Nichts gelöscht.","err")}
  finally{b.disabled=false}
}
/* Reiter "Inhalte" (Mini-CMS, Tag 56, supabase/cms.sql): FAQ, Aktionsbanner, Seitentexte und Verlauf.
   Anlegen, Ändern, Veröffentlichen und Löschen erlaubt die Datenbank nur dem Admin (RLS mit is_admin());
   "wer und wann" schreibt ein Trigger in cms_verlauf, nie dieser Browser. Eingaben werden hier vorgeprüft
   (gleiche Grenzen wie die Prüfregeln in der Datenbank) und nur als Text angezeigt. */
const CMS_STATUS={entwurf:"Entwurf",veroeffentlicht:"Veröffentlicht"};
const CMS_AREA={faq:"FAQ",aktionsbanner:"Aktionsbanner",seitentexte:"Seitentext"};
const CMS_FIELD={frage:"Frage",antwort:"Antwort",sort_order:"Reihenfolge",status:"Status",text:"Text",link:"Link",sichtbar_von:"sichtbar ab",sichtbar_bis:"sichtbar bis",seite:"Seite",ueberschrift:"Überschrift"};
/* Felder je Bereich: [Spalte, Art, Höchstwert, Fehlertext-Name] */
const CMS_CFG={
  faq:{cols:"id,frage,antwort,sort_order,status,updated_at",order:[["sort_order",true],["id",true]],
    f:[["frage","line",200,"eine Frage"],["antwort","multi",2000,"eine Antwort"],["sort_order","int",9999,"eine Zahl von 0 bis 9999"]],
    title:r=>r.frage,neu:"Neue Frage",edit:"Frage bearbeiten"},
  aktionsbanner:{cols:"id,text,link,sichtbar_von,sichtbar_bis,status,updated_at",order:[["sichtbar_von",false]],
    f:[["text","line",160,"einen Text"],["link","link",0,""],["sichtbar_von","dt",0,"Datum und Uhrzeit"],["sichtbar_bis","dt",0,"Datum und Uhrzeit"]],
    title:r=>r.text,neu:"Neues Aktionsbanner",edit:"Aktionsbanner bearbeiten"},
  seitentexte:{cols:"id,seite,ueberschrift,text,status,updated_at",order:[["seite",true]],
    f:[["seite","seite",0,"eine Seite"],["ueberschrift","line",120,"eine Überschrift"],["text","multi",5000,"einen Text"]],
    title:r=>r.ueberschrift,neu:"Neuer Seitentext",edit:"Seitentext bearbeiten"}
};
const CMS_TYPES=Object.keys(CMS_CFG);
let cmsLoaded=false,cmsRun=0;
const cmsEdit={};
const cmsShort=(s,n)=>typeof s==="string"?(s.length>n?s.slice(0,n-1).trimEnd()+"…":s):"–";
const pad2=n=>String(n).padStart(2,"0");
const toLocalInput=v=>{const d=new Date(v);return isNaN(d)?"":`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`};
function cmsClear(){cmsLoaded=false;cmsRun++;CMS_TYPES.forEach(t=>{if(!$("cms_"+t+"_list"))return;$("cms_"+t+"_list").replaceChildren();amsg("cms_"+t+"_msg","");cmsClose(t,true)});if($("cmsLog"))$("cmsLog").replaceChildren();amsg("cmsLogMsg","")}
function cmsLoadAll(){cmsLoaded=true;const run=++cmsRun;CMS_TYPES.forEach(t=>cmsLoad(t,run));cmsLoadLog(run)}
/* Banner: Läuft der Zeitraum gerade? Gezeigt wird nur eines: das laufende mit dem spätesten Beginn (wie loadPromo) */
const cmsBannerLive=r=>{const now=Date.now();return r.status==="veroeffentlicht"&&Date.parse(r.sichtbar_von)<=now&&now<Date.parse(r.sichtbar_bis)};
let cmsBannerShown=null;
function cmsBannerState(r){
  if(r.status!=="veroeffentlicht")return "";
  const now=Date.now();
  if(now<Date.parse(r.sichtbar_von))return "geplant";
  if(now>=Date.parse(r.sichtbar_bis))return "abgelaufen";
  return r.id===cmsBannerShown?"wird angezeigt":"verdeckt von einem neueren Banner";
}
function cmsValid(t,r){
  if(!r||!Number.isInteger(r.id)||!CMS_STATUS[r.status])return false;
  if(t==="faq")return !!(cmsLine(r.frage,200)&&cmsMulti(r.antwort,2000)&&Number.isInteger(r.sort_order));
  if(t==="aktionsbanner")return !!(cmsLine(r.text,160)&&!isNaN(Date.parse(r.sichtbar_von))&&!isNaN(Date.parse(r.sichtbar_bis))&&(r.link===null||typeof r.link==="string"));
  return !!(typeof r.seite==="string"&&/^[a-z0-9-]{1,40}$/.test(r.seite)&&cmsLine(r.ueberschrift,120)&&cmsMulti(r.text,5000));
}
async function cmsLoad(t,run){
  const cfg=CMS_CFG[t];
  amsg("cms_"+t+"_msg","Wird geladen …");
  try{
    let q=dbClient().from(t).select(cfg.cols);
    cfg.order.forEach(([k,asc])=>{q=q.order(k,{ascending:asc})});
    const {data,error,status}=await withTimeout(q.limit(200));
    if(run!==cmsRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const ok=data.filter(r=>cmsValid(t,r));
    if(t==="aktionsbanner"){const live=ok.filter(cmsBannerLive).sort((a,b)=>Date.parse(b.sichtbar_von)-Date.parse(a.sichtbar_von));cmsBannerShown=live.length?live[0].id:null}
    const tb=$("cms_"+t+"_list");tb.replaceChildren();
    ok.forEach(r=>tb.append(cmsRow(t,r)));
    const pub=ok.filter(r=>r.status==="veroeffentlicht").length,bad=data.length-ok.length;
    amsg("cms_"+t+"_msg",(ok.length?`${ok.length} ${ok.length===1?"Eintrag":"Einträge"}, davon ${pub} veröffentlicht.`:"Noch keine Einträge.")+(bad?` ${bad} Zeile(n) mit ungültigen Werten werden nicht angezeigt.`:""),bad?"err":"");
  }catch(e){if(run!==cmsRun)return;console.warn("AIMN: Inhalte nicht geladen:",t,e&&e.message||e);amsg("cms_"+t+"_msg",dbMsg(e)+" (Inhalte konnten nicht geladen werden.)","err")}
}
function cmsRow(t,r){
  const tr=document.createElement("tr"),cfg=CMS_CFG[t];
  if(r.status!=="veroeffentlicht")tr.className="off";
  if(t==="faq"){cell(tr,String(r.sort_order),"num hide-s");cell(tr,cmsShort(r.frage,90),"","th")}
  else if(t==="aktionsbanner"){cell(tr,cmsShort(r.text,90),"","th");cell(tr,`${fmtDate(r.sichtbar_von)} bis ${fmtDate(r.sichtbar_bis)}`,"hide-s")}
  else{cell(tr,CMS_SEITEN[r.seite]||r.seite,"","th");cell(tr,cmsShort(r.ueberschrift,60),"hide-s")}
  const st=t==="aktionsbanner"?cmsBannerState(r):"";
  cell(tr,CMS_STATUS[r.status]+(st?` (${st})`:""),"cmsstat");
  cell(tr,fmtDate(r.updated_at),"hide-s");
  const td=document.createElement("td"),eb=document.createElement("button"),db=document.createElement("button"),name=cmsShort(cfg.title(r),60);
  td.className="aacts";
  eb.type="button";eb.className="btn";eb.textContent="Bearbeiten";eb.setAttribute("aria-label",`„${name}“ bearbeiten`);
  eb.addEventListener("click",()=>cmsOpen(t,r));
  db.type="button";db.className="btn danger";db.textContent="Löschen";db.setAttribute("aria-label",`„${name}“ löschen`);
  db.addEventListener("click",()=>cmsDelete(t,r,db));
  td.append(eb,db);tr.append(td);
  return tr;
}
/* Formular öffnen: leer (Neu) oder mit den Werten einer Zeile (Bearbeiten) */
function cmsOpen(t,r){
  const cfg=CMS_CFG[t],form=$("cms_"+t+"_form");
  cmsEdit[t]=r?r.id:null;
  cfg.f.forEach(([k,kind])=>{
    const el=$(`cms_${t}_${k}`);let v=r?r[k]:"";
    if(kind==="dt")v=r?toLocalInput(v):toLocalInput(k==="sichtbar_von"?Date.now():Date.now()+14*864e5);
    if(kind==="int"&&!r)v=100;
    if(kind==="seite"&&!r)v=Object.keys(CMS_SEITEN)[0];
    el.value=v===null||v===undefined?"":String(v);
  });
  $(`cms_${t}_status`).value=r?r.status:"entwurf";
  fieldErr(cfg.f.map(([k])=>`cms_${t}_${k}`),{});
  amsg(`cms_${t}_fmsg`,"");
  $(`cms_${t}_formH`).textContent=r?cfg.edit:cfg.neu;
  form.hidden=false;$(`cms_${t}_new`).hidden=true;
  $(`cms_${t}_${cfg.f[0][0]}`).focus();
}
function cmsClose(t,silent){
  const form=$("cms_"+t+"_form");if(!form)return;
  form.hidden=true;form.reset();cmsEdit[t]=null;$(`cms_${t}_new`).hidden=false;
  if(!silent)$(`cms_${t}_new`).focus();
}
/* Eingaben prüfen (gleiche Grenzen wie in supabase/cms.sql); liefert das Objekt für die Datenbank oder null */
function cmsRead(t){
  const cfg=CMS_CFG[t],er={},obj={};
  cfg.f.forEach(([k,kind,max,what])=>{
    const id=`cms_${t}_${k}`,raw=$(id).value.replace(/\r\n?/g,"\n");
    if(kind==="line"){const v=raw.trim();if(!v)er[id]=`Bitte ${what} eingeben.`;else if(v.length>max)er[id]=`Höchstens ${max} Zeichen.`;else if(CTRL_RE.test(v))er[id]="Bitte ohne Zeilenumbrüche und Sonderzeichen.";else if(t==="aktionsbanner"&&BANNER_BAD.test(v))er[id]="Bitte ohne < und > (nur reiner Text, kein HTML).";obj[k]=v}
    else if(kind==="multi"){const v=raw.trim();if(!v)er[id]=`Bitte ${what} eingeben.`;else if(v.length>max)er[id]=`Höchstens ${max} Zeichen.`;else if(MULTI_CTRL_RE.test(v))er[id]="Bitte ohne Tabulatoren und Sonderzeichen.";obj[k]=v}
    else if(kind==="int"){const v=raw.trim();if(!/^\d{1,4}$/.test(v)||+v>max)er[id]=`Bitte ${what} eingeben.`;obj[k]=+v}
    else if(kind==="link"){const v=raw.trim();if(v&&!CMS_LINK.test(v))er[id]="Nur Ziele in diesem Shop, z. B. faq.html, produkte/review.html oder #katalog (Kleinbuchstaben, ohne http).";obj[k]=v||null}
    else if(kind==="dt"){const d=new Date(raw);if(!raw||isNaN(d))er[id]=`Bitte ${what} wählen.`;obj[k]=isNaN(d)?null:d.toISOString()}
    else if(kind==="seite"){if(!CMS_SEITEN[raw])er[id]=`Bitte ${what} wählen.`;obj[k]=raw}
  });
  if(t==="aktionsbanner"&&!er.cms_aktionsbanner_sichtbar_bis&&!er.cms_aktionsbanner_sichtbar_von&&Date.parse(obj.sichtbar_bis)<=Date.parse(obj.sichtbar_von))er.cms_aktionsbanner_sichtbar_bis="„Sichtbar bis“ muss nach „sichtbar ab“ liegen.";
  const st=$(`cms_${t}_status`).value;obj.status=CMS_STATUS[st]?st:"entwurf";
  if(fieldErr(cfg.f.map(([k])=>`cms_${t}_${k}`),er))return null;
  return obj;
}
let cmsBusy=false;
async function cmsSave(t){
  if(!CMS_CFG[t]||cmsBusy)return;
  const obj=cmsRead(t);if(!obj){amsg(`cms_${t}_fmsg`,"Bitte die markierten Felder prüfen. Nichts gespeichert.","err");return}
  const id=cmsEdit[t],cfg=CMS_CFG[t],btn=$(`cms_${t}_save`);
  cmsBusy=true;busy(btn.id,true,"Wird gespeichert …");amsg(`cms_${t}_fmsg`,"");
  try{
    const c=dbClient(),q=id?c.from(t).update(obj).eq("id",id):c.from(t).insert(obj);
    const {data,error,status}=await withTimeout(q.select(cfg.cols));
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1||data[0].status!==obj.status){amsg(`cms_${t}_fmsg`,"Nicht gespeichert: Es wurde keine Zeile geändert.","err");return}
    const name=cmsShort(cfg.title(data[0]),60);
    cmsClose(t);
    const run=++cmsRun;cmsReload(t,run,`Gespeichert: „${name}“ ist ${obj.status==="veroeffentlicht"?"veröffentlicht":"ein Entwurf (nicht öffentlich)"}.`);
  }catch(e){
    console.warn("AIMN: Inhalt nicht gespeichert:",e&&e.message||e);
    const m=String(e&&e.code||"")==="23505"?"Für diese Seite gibt es schon einen Text. Bitte den vorhandenen bearbeiten.":dbMsg(e);
    amsg(`cms_${t}_fmsg`,m+" Nichts gespeichert.","err");
  }finally{cmsBusy=false;busy(btn.id,false)}
}
/* Nach einer Änderung: Liste und Verlauf neu laden, danach die Erfolgsmeldung zeigen
   (außer das Neuladen ist fehlgeschlagen; dann bleibt dessen Fehlermeldung stehen) */
async function cmsReload(t,run,okMsg){
  await cmsLoad(t,run);
  if(run===cmsRun&&$(`cms_${t}_msg`).dataset.kind!=="err")amsg(`cms_${t}_msg`,okMsg,"ok");
  cmsLoadLog(run);
}
const cmsArm=new WeakMap();
async function cmsDelete(t,r,b){
  const label="Löschen",name=cmsShort(CMS_CFG[t].title(r),60);
  if(!cmsArm.has(b)){b.textContent="Endgültig löschen? Noch einmal klicken";cmsArm.set(b,setTimeout(()=>{cmsArm.delete(b);b.textContent=label},6000));return}
  clearTimeout(cmsArm.get(b));cmsArm.delete(b);b.textContent=label;
  b.disabled=true;amsg(`cms_${t}_msg`,"Wird gelöscht …");
  try{
    const {data,error,status}=await withTimeout(dbClient().from(t).delete().eq("id",r.id).select("id"));
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data)||data.length!==1){amsg(`cms_${t}_msg`,"Nicht gelöscht: Es wurde keine Zeile gefunden.","err");b.disabled=false;return}
    if(cmsEdit[t]===r.id)cmsClose(t,true);
    const run=++cmsRun;await cmsReload(t,run,`Gelöscht: „${name}“. Der letzte Stand bleibt im Verlauf.`);
    $(`cms_${t}_new`).focus();
  }catch(e){console.warn("AIMN: Inhalt nicht gelöscht:",e&&e.message||e);amsg(`cms_${t}_msg`,dbMsg(e)+" Nichts gelöscht.","err");b.disabled=false}
}
/* Verlauf: die letzten 20 Änderungen. Wer: Name aus profiles (Admin darf alle Profile lesen) */
function cmsWhat(r){
  if(r.aktion==="angelegt")return "angelegt"+(r.nachher&&r.nachher.status==="veroeffentlicht"?" und veröffentlicht":" als Entwurf");
  if(r.aktion==="geloescht")return "gelöscht";
  const a=r.vorher||{},b=r.nachher||{},parts=[];
  Object.keys(CMS_FIELD).forEach(k=>{
    if(!(k in a)&&!(k in b))return;
    if(JSON.stringify(a[k])===JSON.stringify(b[k]))return;
    if(k==="status")parts.push(`Status: ${CMS_STATUS[a[k]]||"?"} → ${CMS_STATUS[b[k]]||"?"}`);
    else parts.push(CMS_FIELD[k]);
  });
  return "geändert: "+(parts.length?parts.join(", "):"ohne Unterschied");
}
async function cmsLoadLog(run){
  $("cmsLogMsg").dataset.kind="";$("cmsLogMsg").textContent="Verlauf wird geladen …";
  try{
    const {data,error,status}=await withTimeout(dbClient().from("cms_verlauf")
      .select("id,geaendert_at,geaendert_von,tabelle,aktion,vorher,nachher,profiles(first_name,last_name)")
      .order("geaendert_at",{ascending:false}).order("id",{ascending:false}).limit(20));
    if(run!==cmsRun)return;
    if(status===401){await dropSession();return}
    if(error)throw error;
    if(!Array.isArray(data))throw new Error("Unerwartete Antwort");
    const tb=$("cmsLog");tb.replaceChildren();
    data.forEach(r=>{
      if(!r||!Number.isInteger(r.id)||!CMS_CFG[r.tabelle])return;
      const tr=document.createElement("tr"),p=r.profiles,row=r.nachher||r.vorher||{};
      const who=r.geaendert_von?(p?[cleanName(p.first_name),cleanName(p.last_name)].filter(Boolean).join(" ")||"Admin ohne Namen":"gelöschtes Konto"):"Supabase-Dashboard";
      cell(tr,fmtDate(r.geaendert_at),"","th");cell(tr,who);cell(tr,CMS_AREA[r.tabelle],"hide-s");
      cell(tr,cmsShort(CMS_CFG[r.tabelle].title(row),60));cell(tr,cmsWhat(r));
      ["Zeit","Wer","Bereich","Inhalt","Was"].forEach((l,i)=>{if(tr.children[i])tr.children[i].dataset.label=l});   /* Beschriftung für die Kartenansicht am Smartphone */
      tb.append(tr);
    });
    amsg("cmsLogMsg",data.length?"":"Noch keine Änderungen.");
  }catch(e){if(run!==cmsRun)return;console.warn("AIMN: Verlauf nicht geladen:",e&&e.message||e);amsg("cmsLogMsg",dbMsg(e)+" (Verlauf konnte nicht geladen werden.)","err")}
}
if(ADMIN){
  CMS_TYPES.forEach(t=>{
    $(`cms_${t}_new`).addEventListener("click",()=>cmsOpen(t,null));
    $(`cms_${t}_cancel`).addEventListener("click",()=>{cmsClose(t);amsg(`cms_${t}_msg`,"Abgebrochen, nichts gespeichert.")});
  });
  $("cmsReload").addEventListener("click",cmsLoadAll);
}
if(ADMIN){
  $("adOrd").addEventListener("change",e=>{const t=e.target;if(t instanceof HTMLSelectElement&&t.dataset.oid)adOrdStatus(t)});
  $("adAnf").addEventListener("change",e=>{const t=e.target;if(t instanceof HTMLSelectElement&&t.dataset.aid)adAnfStatus(t)});
  AD_TABS.forEach(id=>$(id).addEventListener("click",()=>adTab(id)));
  $("adTabs").addEventListener("keydown",adTabKey);
  $("botReload").addEventListener("click",botLoad);
  $("stReload").addEventListener("click",stLoad);$("stDays").addEventListener("change",stLoad);
  $("stPurge").addEventListener("click",()=>stDelete("purge"));$("stClear").addEventListener("click",()=>stDelete("clear"));
}
if(ADMIN)$("adProd").addEventListener("change",e=>{const t=e.target;if(t instanceof HTMLInputElement&&t.dataset.pid)adToggle(t)});
/* Statistik: Banner beim ersten Besuch (nicht in der Verwaltung), danach Seitenaufruf zählen – nur nach "Ja" */
if(!NOSTATS&&consent()===null)showConsent(false);
abApply();
trackPageStart();
initAuth();

/* ===== Chat (Tag 53, siehe chatbotregeln.md) =====
   Der Browser schickt nur die Gesprächs-ID und die letzten 10 Nachrichten an die Supabase-Funktion "chat".
   Der Anthropic-Schlüssel liegt nur dort (Secret ANTHROPIC_API_KEY), nie in der Website.
   Nichts wird im Browser gespeichert: Gesprächs-ID und Verlauf leben nur im Arbeitsspeicher dieser Seite.
   Antworten werden nur als Text eingesetzt (textContent), nie als HTML. Der Chat zählt keine Statistik-Ereignisse.
   Kontaktformular (V1.2): erscheint nur, wenn die Funktion aktion "kontaktformular" meldet (feste Liste).
   Name, E-Mail und Anliegen gehen mit typ "anfrage" an dieselbe Funktion und von dort nur in die Tabelle
   anfragen, nicht an die KI. Auch das Formular speichert nichts im Browser. Erst wenn der Admin in der
   Verwaltung „Antwort vorschlagen“ klickt (V1.4), geht nur das Anliegen an Claude, nie Name oder E-Mail. */
const CHAT_MAX=500,CHAT_HIST=10,CHAT_TIMEOUT=30000;
const CHAT_ACTIONS=["keine","kontaktformular"];
const CF_MAX={name:100,mail:254,text:1000};
let cfBusy=false;
const CHAT_URL=(()=>{const u=String((window.AIMN_DB||{}).url||"");return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(u)?u+"/functions/v1/chat":null})();
const CHAT_FAIL="Der Chat ist gerade nicht erreichbar. Bitte versuch es später noch einmal oder schreib an hallo@aimn-demo.example.";
let chatMsgs=[],chatId=null,chatBusy=false;
function chatUuid(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`}
/* Knopf zeigen, außer in der Verwaltung und solange das Cookie-Banner offen ist (er soll es nicht verdecken) */
function chatSync(){
  const open=!$("chat").hidden,block=ADMIN||!$("consent").hidden;
  if(block&&open)chatOpen(false,true);
  $("chatBtn").hidden=block||!$("chat").hidden;
}
function chatOpen(open,silent){
  $("chat").hidden=!open;$("chatBtn").setAttribute("aria-expanded",open);
  $("chatBtn").hidden=open||ADMIN||!$("consent").hidden;
  /* Vor der ersten Frage oben bleiben, damit der KI- und Datenschutz-Hinweis sichtbar ist */
  if(open){$("toast").classList.remove("show");$("chatH").focus();if(chatMsgs.length)chatScroll();else $("chatBody").scrollTop=0;voiceCheck()}
  else{voiceStop(true);$("chatPack").hidden=true;if(!silent&&!$("chatBtn").hidden)$("chatBtn").focus()}
}
function chatScroll(){const l=$("chatBody");l.scrollTop=l.scrollHeight}
function chatAdd(cls,text){const p=document.createElement("p");p.className="msg "+cls;p.textContent=text;$("chatLog").append(p);chatScroll();return p}
function chatCount(){
  const n=$("chatIn").value.length,over=n>CHAT_MAX;
  $("chatCount").textContent=`${n} / ${CHAT_MAX} Zeichen`;$("chatCount").classList.toggle("over",over);
  $("chatIn").setAttribute("aria-invalid",over);if(!over)$("chatErr").textContent="";
}
async function chatSubmit(raw){
  if(chatBusy)return;
  voiceStop(true);   /* laufende Aufnahme beenden, damit sie das Feld nach dem Senden nicht wieder füllt */
  const text=String(raw||"").trim();$("chatErr").textContent="";
  if(!text){$("chatErr").textContent="Bitte schreib zuerst eine Frage.";$("chatIn").focus();return}
  if(text.length>CHAT_MAX){$("chatErr").textContent=`Deine Frage ist zu lang (${text.length} Zeichen). Bitte höchstens ${CHAT_MAX} Zeichen.`;$("chatIn").focus();return}
  if(!CHAT_URL){chatAdd("bot err",CHAT_FAIL);return}
  chatId=chatId||chatUuid();
  chatMsgs.push({role:"user",content:text});chatAdd("user",text);
  $("chatIn").value="";chatCount();$("chatQuick").hidden=true;
  chatBusy=true;$("chatSend").disabled=true;voiceSync();$("chatLog").setAttribute("aria-busy","true");
  const wait=chatAdd("bot wait","Antwort wird geschrieben …");
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),CHAT_TIMEOUT);
  let answer=null,fail=CHAT_FAIL,aktion="keine";
  try{
    const r=await fetch(CHAT_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({conversation_id:chatId,messages:chatMsgs.slice(-CHAT_HIST)}),signal:ac.signal});
    let d=null;try{d=await r.json()}catch(e){}
    if(r.ok&&d&&typeof d.answer==="string"&&d.answer.trim()){answer=d.answer.trim().slice(0,2000);if(CHAT_ACTIONS.includes(d.aktion))aktion=d.aktion}
    else if(r.status===404)fail="Der Chat ist noch nicht eingerichtet. Bei Fragen schreib bitte an hallo@aimn-demo.example.";
    else if(d&&typeof d.error==="string"&&d.error.length<=300)fail=d.error;
    if(!r.ok)console.warn("AIMN Chat: Status",r.status);
  }catch(e){console.warn("AIMN Chat:",e&&e.name==="AbortError"?"Zeitüberschreitung":e)}
  finally{clearTimeout(t)}
  wait.remove();$("chatLog").removeAttribute("aria-busy");
  if(answer){chatMsgs.push({role:"assistant",content:answer});chatAdd("bot",answer)}
  else{chatMsgs.pop();chatAdd("bot err",fail)}   /* fehlgeschlagene Frage nicht im Verlauf lassen */
  if(chatMsgs.length>2*CHAT_HIST)chatMsgs=chatMsgs.slice(-CHAT_HIST);
  chatBusy=false;$("chatSend").disabled=false;voiceSync();
  if(answer&&aktion==="kontaktformular")contactShow();else $("chatIn").focus();
}
/* ----- Spracheingabe (Tag 57, docs/sprachfunktion.md, chatbotregeln.md Abschnitt 9) -----
   Nur mit Erkennung auf dem Gerät (processLocally): Der Ton bleibt im Browser, die Website bekommt nur Text.
   Ohne processLocally und available() (z. B. Safari, Firefox, ältere Chrome) bleibt der Mikrofon-Knopf unsichtbar;
   sonst würde der Browser den Ton an einen Server schicken. Der erkannte Text kommt ins Eingabefeld (höchstens
   CHAT_MAX Zeichen) und wird nie automatisch gesendet. Fehlt das deutsche Sprachpaket, lädt der Browser es erst
   nach Hinweis und Klick auf „Sprachpaket laden“ von seinem Hersteller (install()). Nichts wird gespeichert. */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const VOICE_OPT={langs:["de-DE"],processLocally:true},VOICE_OK=["available","downloadable","downloading"];
let voiceState=null,voiceRec=null,voiceBusy=false,voiceChecked=false;
function voiceSupported(){return !!(SR&&typeof SR.available==="function"&&typeof SR.install==="function"&&"processLocally" in SR.prototype)}
async function voiceAvail(){try{const s=await SR.available(VOICE_OPT);return VOICE_OK.includes(s)?s:null}catch(e){return null}}
function voiceSet(s){
  voiceState=ADMIN?null:s;const on=!!voiceState;
  $("chatMic").hidden=!on;$("chatVoice").hidden=!on;if(!on){$("chatPack").hidden=true;voiceStop(true)}
  voiceSync();
}
function voiceSync(){$("chatMic").disabled=chatBusy||voiceBusy||!$("chatPack").hidden||!$("chatContact").hidden}
async function voiceCheck(){
  if(voiceChecked||!voiceSupported())return;
  voiceChecked=true;voiceSet(await voiceAvail());
}
function voiceUi(on){
  const b=$("chatMic");b.setAttribute("aria-pressed",on);b.classList.toggle("rec",on);
  $("chatIn").placeholder=on?"Sprich jetzt deine Frage …":"Deine Frage zum Shop";
}
/* quiet: ohne Ansage (Chat geschlossen, Absenden, Tab gewechselt) */
function voiceStop(quiet){
  const r=voiceRec;if(!r)return;
  if(quiet){r.onresult=r.onerror=r.onend=null;voiceRec=null;voiceUi(false);try{r.abort()}catch(e){}}
  else try{r.stop()}catch(e){}
}
const VOICE_ERR={
  "not-allowed":"Kein Zugriff auf das Mikrofon. Du kannst es in den Browser-Einstellungen erlauben oder deine Frage tippen.",
  "service-not-allowed":"Kein Zugriff auf das Mikrofon. Du kannst es in den Browser-Einstellungen erlauben oder deine Frage tippen.",
  "audio-capture":"Kein Mikrofon gefunden. Bitte tipp deine Frage.",
  "no-speech":"Wir haben nichts gehört. Versuch es noch einmal oder tipp deine Frage."
};
const VOICE_OFF="Spracheingabe ist auf diesem Gerät gerade nicht möglich. Bitte tipp deine Frage.";
function voiceStart(){
  const cur=$("chatIn").value.replace(/\s+$/,"");
  if(cur.length>=CHAT_MAX){$("chatErr").textContent=`Im Eingabefeld stehen schon ${CHAT_MAX} Zeichen. Bitte kürz deine Frage zuerst.`;return}
  let r;try{r=new SR();r.processLocally=true}catch(e){voiceSet(null);$("chatErr").textContent=VOICE_OFF;return}
  if(r.processLocally!==true){voiceSet(null);$("chatErr").textContent=VOICE_OFF;return}   /* nie ohne Erkennung auf dem Gerät */
  r.lang="de-DE";r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  const base=cur?cur+" ":"";let fail=null,limit=false,heard=false;
  r.onresult=e=>{
    let t="";for(let i=0;i<e.results.length;i++)t+=(i?" ":"")+String(e.results[i][0].transcript||"").trim();
    t=t.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g,"").trim();if(!t)return;
    heard=true;let all=base+t;
    if(all.length>=CHAT_MAX){all=all.slice(0,CHAT_MAX);limit=true}
    $("chatIn").value=all;chatCount();
    if(limit)try{r.stop()}catch(x){}
  };
  r.onerror=e=>{fail=e&&e.error||"unknown"};
  r.onend=()=>{
    if(voiceRec!==r)return;
    voiceRec=null;voiceUi(false);
    const f=$("chatIn");f.focus();f.setSelectionRange(f.value.length,f.value.length);
    if(fail&&fail!=="aborted"){
      if(fail==="language-not-supported"||fail==="network"){voiceSet(null);$("chatErr").textContent=VOICE_OFF}
      else $("chatErr").textContent=VOICE_ERR[fail]||"Die Spracheingabe hat nicht geklappt. Bitte tipp deine Frage.";
      return;
    }
    if(limit)$("chatErr").textContent=`Höchstens ${CHAT_MAX} Zeichen. Die Aufnahme wurde beendet.`;
    else if(!heard&&!fail)$("chatErr").textContent=VOICE_ERR["no-speech"];
    announce(heard?"Aufnahme beendet. Der Text steht im Eingabefeld. Prüf ihn und klick auf Senden.":"Aufnahme beendet.");
  };
  $("chatErr").textContent="";voiceRec=r;
  try{r.start()}catch(e){voiceRec=null;$("chatErr").textContent="Die Spracheingabe hat nicht geklappt. Bitte tipp deine Frage.";return}
  voiceUi(true);announce("Aufnahme läuft. Sprich jetzt deine Frage.");
}
async function voiceClick(){
  if(voiceRec){voiceStop(false);return}
  if(chatBusy||voiceBusy)return;
  if(voiceState!=="available"){voiceBusy=true;voiceSync();const s=await voiceAvail();voiceBusy=false;voiceSet(s);if(!s){$("chatErr").textContent=VOICE_OFF;return}}
  if(voiceState==="downloadable"){$("chatPack").hidden=false;voiceSync();chatScroll();$("chatPackGo").focus();return}
  if(voiceState==="downloading"){$("chatErr").textContent="Das Sprachpaket wird noch geladen. Bitte versuch es gleich noch einmal.";return}
  voiceStart();
}
/* Erst nach Klick auf „Sprachpaket laden“: install() direkt im Klick aufrufen (der Browser verlangt eine Nutzeraktion) */
async function voiceInstall(){
  if(voiceBusy)return;
  voiceBusy=true;const go=$("chatPackGo");go.disabled=$("chatPackNo").disabled=true;go.textContent="Wird geladen …";
  let p;try{p=SR.install(VOICE_OPT)}catch(e){p=Promise.reject(e)}
  announce("Sprachpaket wird geladen. Das kann etwas dauern.");
  let ok=false;try{ok=(await p)===true}catch(e){console.warn("AIMN Sprache: Sprachpaket nicht geladen:",e&&e.message||e)}
  const s=await voiceAvail();
  voiceBusy=false;go.disabled=$("chatPackNo").disabled=false;go.textContent="Sprachpaket laden";
  $("chatPack").hidden=true;voiceSet(s);
  if(ok&&s==="available"){$("chatErr").textContent="";$("chatMic").focus();announce("Sprachpaket geladen. Klick auf das Mikrofon, um deine Frage einzusprechen.");return}
  $("chatErr").textContent=s==="downloading"?"Das Sprachpaket wird noch geladen. Bitte versuch es gleich noch einmal.":"Das Sprachpaket konnte nicht geladen werden. Bitte tipp deine Frage.";
  $(s?"chatMic":"chatIn").focus();
}
$("chatMic").addEventListener("click",voiceClick);
$("chatPackGo").addEventListener("click",voiceInstall);
$("chatPackNo").addEventListener("click",()=>{$("chatPack").hidden=true;voiceSync();$("chatMic").focus();announce("Abgebrochen. Es wurde nichts geladen.")});
document.addEventListener("visibilitychange",()=>{if(document.hidden)voiceStop(true)});
/* ----- Kontaktformular im Chat ----- */
function contactErr(id,msg){const f=$(id);f.setAttribute("aria-invalid",msg?"true":"false");$(id+"Err").textContent=msg||""}
function contactCount(){const n=$("cfText").value.length;$("cfCount").textContent=`${n} / ${CF_MAX.text} Zeichen`}
function contactShow(){
  const f=$("chatContact"),fresh=f.hidden;
  f.hidden=false;$("cfErr").textContent="";voiceSync();
  if(fresh){["cfName","cfMail","cfText","cfOk"].forEach(i=>contactErr(i,""));contactCount()}
  chatScroll();$("cfH").focus();
  announce("Unter der Antwort steht jetzt ein Kontaktformular für unser Team.");
}
function contactHide(){$("chatContact").hidden=true;voiceSync();$("chatIn").focus()}
function contactCheck(){
  const name=$("cfName").value.replace(/\s+/g," ").trim(),mail=$("cfMail").value.trim(),text=$("cfText").value.trim(),ok=$("cfOk").checked;
  const e={
    cfName:!name?"Bitte gib deinen Namen an.":name.length>CF_MAX.name?`Bitte höchstens ${CF_MAX.name} Zeichen.`:"",
    cfMail:!mail?"Bitte gib deine E-Mail-Adresse an.":(mail.length>CF_MAX.mail||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))?"Bitte gib eine gültige E-Mail-Adresse an, zum Beispiel name@beispiel.de.":"",
    cfText:!text?"Bitte beschreib kurz dein Anliegen.":text.length>CF_MAX.text?`Bitte höchstens ${CF_MAX.text} Zeichen.`:"",
    cfOk:ok?"":"Bitte bestätige, dass du die Datenschutzhinweise gelesen hast."
  };
  Object.entries(e).forEach(([i,m])=>contactErr(i,m));
  const first=Object.keys(e).find(i=>e[i]);
  return first?{first}:{name,mail,text};
}
async function contactSubmit(){
  if(cfBusy)return;
  $("cfErr").textContent="";
  const v=contactCheck();
  if(v.first){$(v.first).focus();return}
  if(!CHAT_URL||!chatId){$("cfErr").textContent=CHAT_FAIL;return}
  cfBusy=true;$("cfSend").disabled=true;$("cfSend").textContent="Wird gesendet …";
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),CHAT_TIMEOUT);
  let done=false,fail="Deine Anfrage konnte gerade nicht gesendet werden. Bitte versuch es noch einmal oder schreib an hallo@aimn-demo.example.";
  try{
    const r=await fetch(CHAT_URL,{method:"POST",headers:{"Content-Type":"application/json"},signal:ac.signal,
      body:JSON.stringify({typ:"anfrage",conversation_id:chatId,name:v.name,email:v.mail,anliegen:v.text,datenschutz:true,website:$("cfWeb").value})});
    let d=null;try{d=await r.json()}catch(e){}
    if(r.ok&&d&&d.ok===true)done=true;
    else if(d&&typeof d.error==="string"&&d.error.length<=300)fail=d.error;
    if(!r.ok)console.warn("AIMN Anfrage: Status",r.status);
  }catch(e){console.warn("AIMN Anfrage:",e&&e.name==="AbortError"?"Zeitüberschreitung":e)}
  finally{clearTimeout(t)}
  cfBusy=false;$("cfSend").disabled=false;$("cfSend").textContent="Anfrage senden";
  if(!done){$("cfErr").textContent=fail;return}
  /* Formular leeren und schließen; die Bestätigung kommt vom Shop, nicht von der KI (nicht im Verlauf für die KI) */
  $("chatContact").reset();$("chatContact").hidden=true;voiceSync();contactCount();
  chatAdd("bot sys","Danke, deine Anfrage ist bei unserem Team angekommen. Wir melden uns per E-Mail bei dir.");
  $("chatIn").focus();
}
$("cfCancel").addEventListener("click",contactHide);
$("cfText").addEventListener("input",contactCount);
["cfName","cfMail","cfText"].forEach(i=>$(i).addEventListener("input",()=>{if($(i).getAttribute("aria-invalid")==="true")contactErr(i,"")}));
$("cfOk").addEventListener("change",()=>{if($("cfOk").checked)contactErr("cfOk","")});
$("chatBtn").addEventListener("click",()=>chatOpen(true));
$("chatX").addEventListener("click",()=>chatOpen(false));
$("chatIn").addEventListener("input",()=>{if(voiceRec){voiceStop(true);announce("Aufnahme beendet.")}chatCount()});   /* Tippen beendet die Aufnahme */
/* Enter sendet, Umschalt+Enter macht eine neue Zeile */
$("chatIn").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatSubmit($("chatIn").value)}});
$("chatQuick").addEventListener("click",e=>{const b=e.target.closest("[data-ask]");if(b)chatSubmit(b.textContent)});
/* Escape beendet zuerst eine laufende Aufnahme bzw. schließt den Sprachpaket-Hinweis, sonst den Chat */
$("chat").addEventListener("keydown",e=>{if(e.key!=="Escape")return;e.stopPropagation();
  if(voiceRec){voiceStop(false);return}
  if(!$("chatPack").hidden&&!voiceBusy){$("chatPackNo").click();return}
  chatOpen(false)});
chatSync();
}
