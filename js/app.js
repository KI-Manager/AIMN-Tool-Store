{
const TYPES={agent:"KI-Agenten",flow:"Workflows",prompt:"Prompt-Pakete",kit:"Vorlagen",bundle:"Bundles"};
const TYPE1={agent:"KI-Agent",flow:"Workflow",prompt:"Prompt-Paket",kit:"Vorlage",bundle:"Bundle"};
const AREAS=["Marketing","Vertrieb","Entwicklung","Büro & Produktivität","Kundenservice","Recherche","Governance"];
const ACOL={"Marketing":"#c2571a","Vertrieb":"#1f5fa8","Entwicklung":"#334155","Büro & Produktivität":"#0b6f70","Kundenservice":"#6b46c1","Recherche":"#0f766e","Governance":"#0e1f2c"};
const MODELS={frei:"Kostenlos",einmal:"Einmalkauf",abo:"Abo (monatlich)"};
const ENVS=["No-Code","Browser","Python","Docker"];
const ACC={niedrig:"Niedrig",mittel:"Mittel",hoch:"Hoch"};
const P=[
["meeting","Meeting-Protokoll-Agent","agent","Büro & Produktivität",0,"frei",["Browser","Python"],"mittel",4.7,212,"Nordlicht Labs","Macht aus einem Besprechungstranskript strukturierte Notizen, Entscheidungen und Aufgaben mit Verantwortlichen.",["Erkennt Entscheidungen und offene Punkte","Aufgaben mit Fälligkeit und Person","Export als Markdown und Tabelle"],1,1],
["inbox","Postfach-Sortier-Agent","agent","Büro & Produktivität",6,"abo",["Browser"],"mittel",4.4,98,"Klarwerk","Sortiert eingehende Mails in Antworten, Ablegen und Delegieren und schreibt Antwortentwürfe.",["Regeln in Alltagssprache","Entwürfe statt automatischer Versand","Tageszusammenfassung"],0,1],
["review","Code-Review-Agent","agent","Entwicklung",19,"einmal",["Docker","Python"],"niedrig",4.8,156,"Bitwerft","Prüft Code-Änderungen auf Fehler und riskante Stellen und schreibt konkrete Review-Kommentare.",["Liest nur, schreibt nie in das Repository","Kommentare mit Begründung","Eigene Prüfregeln möglich"],0,1],
["ci","CI-Fehler-Detektiv","agent","Entwicklung",0,"frei",["Docker"],"niedrig",4.3,61,"Bitwerft","Liest ein fehlgeschlagenes Build-Protokoll und benennt die wahrscheinliche Ursache mit Lösungsvorschlag.",["Unterstützt gängige Build-Protokolle","Ursache in einem Satz","Vorschlag als Patch-Entwurf"],1,0],
["support","Kundenservice-Agent","agent","Kundenservice",29,"abo",["No-Code","Docker"],"mittel",4.5,187,"Servio","Beantwortet Kundenfragen aus deiner Wissensdatenbank und übergibt unklare Fälle an Menschen.",["Antwortet nur aus freigegebenen Quellen","Übergabe mit Zusammenfassung","Wochenbericht zu offenen Themen"],0,1],
["refund","Erstattungs-Prüfer","agent","Kundenservice",49,"einmal",["Python"],"niedrig",4.1,34,"Servio","Prüft Erstattungsanfragen gegen deine Richtlinie und bereitet Entscheidungen zur Freigabe vor.",["Keine Auszahlung ohne Freigabe","Begründung je Fall","Prüfprotokoll für die Revision"],1,0],
["seo","Technischer SEO-Audit-Agent","agent","Marketing",35,"einmal",["Docker"],"hoch",4.6,142,"Rankwerk","Durchsucht eine Website und erstellt einen priorisierten Bericht mit Belegen für jeden Befund.",["Priorisiert nach Aufwand und Wirkung","Belege mit Fundstelle","Bericht als PDF-Vorlage"],0,0],
["ads","Kampagnen-Analyst","agent","Marketing",15,"abo",["Browser","Python"],"niedrig",4.2,77,"Rankwerk","Wertet Kampagnenzahlen aus und schlägt Änderungen an Budget und Geboten vor.",["Nur Lesezugriff auf Berichte","Vorschläge mit erwarteter Wirkung","Wöchentlicher Überblick"],0,0],
["leads","Lead-Recherche-Agent","agent","Vertrieb",24,"abo",["Python","Docker"],"hoch",4.0,58,"Pipeline Studio","Baut aus öffentlichen Quellen eine Liste passender Unternehmen nach deinen Zielkunden-Kriterien.",["Nur Firmendaten, keine Privatpersonen","Quellenangabe je Eintrag","Export als CSV"],0,0],
["coldmail","Erstkontakt-Mail-Assistent","agent","Vertrieb",9,"abo",["No-Code"],"mittel",3.9,45,"Pipeline Studio","Entwirft persönliche Erstkontakt-Mails aus einer Liste, die du bereitstellst, und plant Nachfassmails.",["Versand nur nach Freigabe","Ton anpassbar","Abmelde-Hinweis automatisch"],0,0],
["markt","Marktbeobachtungs-Agent","agent","Recherche",0,"frei",["Browser"],"mittel",4.4,120,"Lumen Research","Beobachtet Nachrichtenquellen zu deinen Stichwörtern und fasst Relevantes regelmäßig zusammen.",["Stichwortlisten je Thema","Zusammenfassung mit Quellen","Tägliche oder wöchentliche Mail"],1,0],
["onboard","Onboarding-Workflow HR","flow","Büro & Produktivität",29,"einmal",["No-Code"],"mittel",4.5,93,"Klarwerk","Automatisiert Checklisten, Zugänge und Begrüßungsmails für neue Mitarbeitende.",["Fertige Checkliste in 12 Schritten","Erinnerungen an Verantwortliche","Anpassbar ohne Programmierung"],0,0],
["content","Content-Pipeline Social Media","flow","Marketing",39,"einmal",["No-Code"],"niedrig",4.6,201,"Rankwerk","Vom Blogartikel zu fünf Social-Media-Beiträgen mit Freigabeschritt vor der Veröffentlichung.",["Freigabe durch Menschen eingebaut","Redaktionskalender als Tabelle","Varianten je Kanal"],0,1],
["rechnung","Rechnungseingang-Workflow","flow","Büro & Produktivität",12,"abo",["No-Code","Python"],"mittel",4.3,66,"Zahlwerk","Liest Rechnungen aus dem Postfach, prüft Pflichtangaben und legt sie zur Freigabe ab.",["Pflichtangaben-Prüfung","Ablage nach Lieferant","Nur Demo-Daten im Lieferumfang"],1,0],
["crm","CRM-Pflege-Workflow","flow","Vertrieb",19,"abo",["No-Code"],"mittel",4.1,40,"Pipeline Studio","Hält Kontaktdaten aktuell, findet Dubletten und erinnert an überfällige Nachfassaktionen.",["Dubletten-Vorschläge","Erinnerungen per Mail","Änderungsprotokoll"],0,0],
["ticket","Ticket-Triage-Workflow","flow","Kundenservice",0,"frei",["No-Code"],"niedrig",4.2,88,"Servio","Ordnet Support-Tickets nach Thema und Dringlichkeit und leitet sie ans richtige Team.",["Kategorien frei definierbar","Dringlichkeit in drei Stufen","Kein Zugriff auf Kundendaten nötig"],0,0],
["pmanager","Prompt-Paket KI-Manager","prompt","Governance",14,"einmal",["Browser"],"niedrig",4.9,310,"AIMN Redaktion","120 erprobte Prompts für Use-Case-Bewertung, Risikoanalyse, Schulungsplanung und Stakeholder-Kommunikation.",["120 Prompts in 8 Kapiteln","Mit Beispielausgaben","Deutsch und Englisch"],0,1],
["pmarketing","Prompt-Paket Marketing","prompt","Marketing",9,"einmal",["Browser"],"niedrig",4.4,175,"Rankwerk","Prompts für Zielgruppen, Kampagnenideen, Texte und Auswertungen mit Platzhaltern zum Ausfüllen.",["80 Prompts","Tonalitäts-Bausteine","Prüfliste gegen Übertreibungen"],0,0],
["pdev","Prompt-Paket Entwicklung","prompt","Entwicklung",0,"frei",["Browser"],"niedrig",4.5,140,"Bitwerft","Prompts für Code-Erklärungen, Tests, Fehlersuche und Dokumentation.",["60 Prompts","Für Einsteiger erklärt","Mit Gegenprüf-Prompts"],0,0],
["policy","KI-Richtlinie Vorlage","kit","Governance",59,"einmal",["Browser"],"niedrig",4.8,96,"AIMN Redaktion","Anpassbare Vorlage für eine unternehmensweite KI-Nutzungsrichtlinie mit Erläuterungen je Abschnitt.",["Vorlage mit 14 Abschnitten","Erläuterungen für die Abstimmung","Checkliste zur Einführung"],1,1],
["risk","Risiko-Register für KI-Projekte","kit","Governance",45,"einmal",["Browser"],"niedrig",4.6,72,"Lumen Research","Tabellenvorlage zur Bewertung von KI-Anwendungsfällen nach Risiko, Nutzen und Datenlage.",["Bewertungsmatrix","Beispiele für 10 Anwendungsfälle","Ampel-Übersicht für die Leitung"],0,0],
["roi","ROI-Rechner KI-Einführung","kit","Recherche",0,"frei",["Browser"],"niedrig",4.3,154,"Zahlwerk","Rechenvorlage für Zeitersparnis, Kosten und Amortisation eines KI-Projekts.",["Szenarien vorsichtig, mittel, optimistisch","Annahmen sichtbar","Grafik für Präsentationen"],0,0],
["starter","Bundle: KI-Manager Starter","bundle","Governance",99,"einmal",["Browser","No-Code"],"niedrig",4.9,64,"AIMN Redaktion","KI-Richtlinie, Risiko-Register und Prompt-Paket KI-Manager zusammen zum Vorteilspreis.",["Enthält 3 Produkte","Sparen gegenüber Einzelkauf","Einführungsfahrplan für 90 Tage"],1,1],
["office","Bundle: Büro-Automatisierung","bundle","Büro & Produktivität",34,"abo",["No-Code","Browser"],"mittel",4.4,51,"Klarwerk","Postfach-Agent, Rechnungseingang und Onboarding-Workflow in einem Monatspaket.",["Enthält 3 Produkte","Gemeinsame Einrichtungshilfe","Monatlich kündbar (Demo)"],0,0]
].map((a,i)=>({id:a[0],name:a[1],type:a[2],area:a[3],price:a[4],model:a[5],env:a[6],access:a[7],rating:a[8],reviews:a[9],vendor:a[10],desc:a[11],feat:a[12],isNew:!!a[13],best:!!a[14],order:i}));
const byId=Object.assign(Object.create(null),Object.fromEntries(P.map(p=>[p.id,p])));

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
const SETUP={agent:15,flow:20,prompt:2,kit:30,bundle:45};

const eur=new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"});
const intl=new Intl.NumberFormat("de-DE");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const ico=(n,c="ico")=>`<svg class="${c}"><use href="#${n.startsWith("t-")?n:"i-"+n}"/></svg>`;
const de=n=>String(n).replace(".",",");
const seed=id=>[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%100003,7);
const uses=p=>p.reviews*37+seed(p.id)%400;
const version=p=>`${1+seed(p.id)%3}.${seed(p.id)%9}.${seed(p.id)%5}`;
const updated=p=>{const d=new Date(2026,10,20);d.setDate(d.getDate()-seed(p.id)%55);return d};
const dfmt=d=>d.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"});
const priceHTML=p=>p.model==="frei"?"Kostenlos":eur.format(p.price)+(p.model==="abo"?" <small>/ Monat</small>":"");
const accHTML=a=>`<span class="acc ${a}">Zugriff ${ACC[a].toLowerCase()}</span>`;
const appIcon=(p,s="")=>`<span class="app ${s}" style="background:${ACOL[p.area]}" aria-hidden="true"><svg><use href="#t-${p.type}"/></svg></span>`;
const bundleSave=p=>{if(p.type!=="bundle")return 0;const items=X[p.id].map(i=>byId[i]);if(items.some(i=>i.model!==p.model))return 0;return items.reduce((a,i)=>a+i.price,0)-p.price};

/* Vorschau: was das Werkzeug liefert */
function preview(p,view="out"){
  const x=X[p.id];
  if(view==="rights")return `<div class="pv"><div class="in">${ico("shield")}<b>Berechtigungen von ${esc(p.name)}</b></div><ul>${perms(p).map(([k,v,c])=>`<li><i style="background:currentColor" class="${c}"></i><span><b style="color:var(--ink)">${k}:</b> ${v}</span></li>`).join("")}</ul></div>`;
  if(view==="setup")return `<div class="pv"><div class="in">${ico("clock")}<b>Einrichtung in etwa ${SETUP[p.type]} Minuten</b></div><div class="steps">${setupSteps(p).map((s,i)=>`<div class="st"><span>${i+1}</span>${esc(s[0])}</div>`).join("")}</div></div>`;
  if(p.type==="agent")return `<div class="pv"><div class="in">Eingabe <b>${esc(x[0])}</b></div><ul>${x.slice(1).map(l=>`<li><i></i><span>${esc(l)}</span></li>`).join("")}</ul></div>`;
  if(p.type==="flow")return `<div class="pv"><div class="in">Ablauf <b>${x.length} Schritte, automatisch</b></div><div class="steps">${x.map((s,i)=>`<div class="st"><span>${i+1}</span>${esc(s)}</div>`).join("")}</div></div>`;
  if(p.type==="prompt")return `<div class="pv"><div class="in">Beispiel-Prompt <b>1 von ${p.feat[0].match(/\d+/)[0]}</b></div><blockquote>${x.map(s=>s.startsWith("{")?`<mark>${esc(s)}</mark>`:esc(s)).join("")}</blockquote></div>`;
  if(p.type==="kit"){
    if(p.id==="roi")return `<div class="pv"><div class="in">Szenario <b>mittel</b></div><div class="kv">${[0,2,4].map(i=>`<span>${esc(x[i])}</span><b>${esc(x[i+1])}</b>`).join("")}</div></div>`;
    if(p.id==="risk")return `<div class="pv"><div class="in">Register <b>Beispielzeile 1 von 10</b></div><div class="kv">${[["Anwendungsfall",x[0]],["Risiko",x[1]],["Nutzen",x[2]],["Bewertung",x[3]]].map(([a,b])=>`<span>${a}</span><b>${esc(b)}</b>`).join("")}</div></div>`;
    return `<div class="pv"><div class="in">Inhalt <b>4 von 14 Abschnitten</b></div><div class="doc">${x.map(s=>`<b>${esc(s)}</b><em style="width:${70+seed(s)%30}%"></em>`).join("")}</div></div>`;
  }
  const s=bundleSave(p);
  return `<div class="pv"><div class="in">Enthält <b>3 Werkzeuge</b></div><div class="bun">${x.map(i=>`<div>${appIcon(byId[i],"sm")}<span>${esc(byId[i].name)}</span></div>`).join("")}</div>${s>0?`<span class="save">Du sparst ${eur.format(s)} gegenüber dem Einzelkauf</span>`:""}</div>`;
}
function perms(p){
  const t={niedrig:[["Liest","nur Daten, die du übergibst","no"],["Schreibt","nur in eigene Ausgabedateien","no"],["Sendet nach außen","nie","no"],["Speichert","nichts nach Abschluss","no"]],
  mittel:[["Liest","Postfach, Dokumente oder Tickets nach Freigabe","mid"],["Schreibt","Entwürfe, keine endgültigen Aktionen","mid"],["Sendet nach außen","nur nach deiner Bestätigung","mid"],["Speichert","Verlauf 30 Tage","mid"]],
  hoch:[["Liest","ganze Websites oder Datenquellen","yes"],["Schreibt","Berichte und Listen","mid"],["Sendet nach außen","Anfragen an öffentliche Quellen","yes"],["Speichert","Ergebnisse bis zur Löschung","yes"]]};
  return t[p.access];
}
function setupSteps(p){
  const s={agent:[["Zugang anlegen","Im Werkzeug ein Konto mit Testdaten anlegen."],["Quellen verbinden",p.access==="niedrig"?"Keine Verbindung nötig, du übergibst Daten direkt.":"Nur die Quellen freigeben, die das Werkzeug wirklich braucht."],["Probelauf","Mit einem Beispiel prüfen und Ergebnis freigeben."]],
  flow:[["Vorlage importieren","Workflow in dein Automatisierungswerkzeug laden."],["Schritte anpassen","Namen, Empfänger und Zeiten eintragen."],["Aktivieren","Erst im Testmodus, dann für alle."]],
  prompt:[["Paket öffnen","Prompts als Dokument und Textdatei."],["Platzhalter füllen","Werte in geschweiften Klammern ersetzen."],["Ergebnis prüfen","Gegenprüf-Prompt nutzen."]],
  kit:[["Vorlage herunterladen","Als Dokument oder Tabelle."],["Anpassen","Abschnitte an dein Unternehmen anpassen."],["Abstimmen","Mit Datenschutz, IT und Leitung besprechen."]],
  bundle:[["Alles freischalten","Alle drei Werkzeuge erscheinen in deinem Konto."],["Einführungsplan öffnen","Reihenfolge und Zuständigkeiten festlegen."],["Schrittweise starten","Ein Werkzeug pro Woche einführen."]]};
  return s[p.type];
}
function reviewsOf(p){
  const names=[["Lena K.","Projektleitung"],["Tobias M.","IT-Administration"],["Sara B.","Teamleitung"],["Jonas F.","Geschäftsführung"],["Miriam A.","Datenschutz"]];
  const k=seed(p.id);const n=i=>names[(k+i)%names.length];
  return [
    {who:n(0),s:5,d:"vor 2 Wochen",t:`„${p.feat[0]}“ stimmt, das Werkzeug funktioniert wie beschrieben. Die Einrichtung hat bei uns etwa ${SETUP[p.type]} Minuten gedauert.`},
    {who:n(1),s:4,d:"vor 1 Monat",t:`Gute Grundlage. Besonders hilfreich: „${p.feat[1]}“. Die Rechteangaben haben die Abstimmung mit dem Datenschutz erleichtert.`},
    {who:n(2),s:3,d:"vor 2 Monaten",t:"Macht, was es soll, aber die Anleitung zur Einrichtung war mir zu knapp.",reply:`Danke für den Hinweis. Wir haben die Anleitung in Version ${version(p)} um Beispiele ergänzt.`}];
}
function dist(p){const r=p.rating,f=[5,4,3,2,1].map(s=>Math.max(0,1-Math.abs(r-s)*.9)**2+(s===5?.05:.01));const t=f.reduce((a,b)=>a+b,0);let c=f.map(v=>Math.round(v/t*p.reviews));c[0]+=p.reviews-c.reduce((a,b)=>a+b,0);return c}

/* Zustand */
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cart=store.get("aimn-cart",{});
for(const k of Object.keys(cart)){if(!byId[k]||!(cart[k]>=1))delete cart[k];else cart[k]=Math.min(10,Math.floor(cart[k]))}
let favs=store.get("aimn-fav",[]).filter(id=>typeof id==="string"&&byId[id]);
let recent=store.get("aimn-recent",[]).filter(id=>typeof id==="string"&&byId[id]);
let coupon=null;
const S={q:"",type:"alle",areas:new Set(),models:new Set(),envs:new Set(),acc:new Set(),rating:0,max:250,sort:"pop"};

/* Startseite */
const POP=["Protokoll","Richtlinie","Kundenservice","Rechnungen","Kostenlos"];
$("popular").insertAdjacentHTML("beforeend",POP.map(w=>`<button type="button" data-pop="${w}">${w}</button>`).join(""));
$("proof").innerHTML=[["badge",`${P.length} geprüfte Werkzeuge`],["shield","Rechte vor dem Kauf sichtbar"],["undo","14 Tage Widerruf (fiktiv)"]].map(([i,t])=>`<span>${ico(i)}${t}</span>`).join("");
function renderFeature(){const p=byId.meeting;$("feature").innerHTML=`<div class="fh">${appIcon(p)}<div><b>${esc(p.name)}</b><small>Auswahl der Redaktion · ${esc(p.vendor)}</small></div><button class="btn" data-open="${p.id}">Ansehen</button></div>${preview(p)}<div class="ff"><span class="meta"><span class="st">${de(p.rating)}</span><span>${intl.format(p.reviews)} Bewertungen</span>${accHTML(p.access)}</span><span class="price">${priceHTML(p)}</span><button class="add ${cart[p.id]?"in":""}" data-add="${p.id}">${cart[p.id]?"Im Warenkorb":"In den Warenkorb"}</button></div>`}
renderFeature();
const COLL=[
 {k:"sicher",t:"Sicher starten",d:"Werkzeuge, die nur mit Daten arbeiten, die du ausdrücklich übergibst.",f:{acc:"niedrig"}},
 {k:"frei",t:"Kostenlos ausprobieren",d:"Ohne Kosten testen, ideal für einen ersten Pilot.",f:{models:"frei"}},
 {k:"gov",t:"Richtlinien und Governance",d:"Vorlagen und Prompts für eine geordnete KI-Einführung.",f:{areas:"Governance"}},
 {k:"buero",t:"Büro entlasten",d:"Postfach, Rechnungen, Protokolle und Onboarding automatisieren.",f:{areas:"Büro & Produktivität"}}];
$("colls").innerHTML=COLL.map(c=>{const [k,v]=Object.entries(c.f)[0];const items=P.filter(p=>k==="acc"?p.access===v:k==="models"?p.model===v:p.area===v);return `<button class="coll" data-coll="${c.k}"><h3>${c.t}</h3><p>${c.d}</p><span class="stack">${items.slice(0,4).map(p=>appIcon(p,"sm")).join("")}<small>${items.length} Werkzeuge</small></span></button>`}).join("");
function renderRecent(){$("recentSec").hidden=!recent.length;$("recent").innerHTML=recent.map(id=>{const p=byId[id];return `<button data-open="${id}">${appIcon(p,"sm")}<span><b style="display:block;font-size:15px">${esc(p.name)}</b><span class="note">${priceHTML(p)}</span></span></button>`}).join("")}

/* Filter */
function renderCats(){const c=t=>t==="alle"?P.length:P.filter(p=>p.type===t).length;$("cats").innerHTML=["alle",...Object.keys(TYPES)].map(t=>`<button data-type="${t}" aria-pressed="${S.type===t}">${t==="alle"?"Alle":TYPES[t]}<span class="n">${c(t)}</span></button>`).join("")}
const box=(name,val,label,n)=>`<label><input type="checkbox" data-f="${name}" value="${esc(val)}"> ${esc(label)} <span class="n">${n}</span></label>`;
$("fArea").innerHTML=AREAS.map(a=>box("areas",a,a,P.filter(p=>p.area===a).length)).join("");
$("fModel").innerHTML=Object.keys(MODELS).map(m=>box("models",m,MODELS[m],P.filter(p=>p.model===m).length)).join("");
$("fEnv").innerHTML=ENVS.map(e=>box("envs",e,e,P.filter(p=>p.env.includes(e)).length)).join("");
$("fAccess").innerHTML=Object.keys(ACC).map(a=>box("acc",a,ACC[a],P.filter(p=>p.access===a).length)).join("");
$("fRating").innerHTML=[[0,"Alle"],[4.5,"4,5 Sterne und besser"],[4,"4 Sterne und besser"]].map(([v,l])=>`<label><input type="radio" name="rating" value="${v}" ${v===0?"checked":""}> ${l}</label>`).join("");
function syncFilterInputs(){document.querySelectorAll("#filters input[data-f]").forEach(c=>c.checked=S[c.dataset.f].has(c.value));document.querySelectorAll('#filters input[name=rating]').forEach(r=>r.checked=+r.value===S.rating);$("maxp").value=S.max;$("q").value=S.q}

/* Katalog */
function filtered(){
  const q=S.q.trim().toLowerCase();
  const r=P.filter(p=>(S.type==="alle"||p.type===S.type)&&(!S.areas.size||S.areas.has(p.area))&&(!S.models.size||S.models.has(p.model))&&(!S.envs.size||p.env.some(e=>S.envs.has(e)))&&(!S.acc.size||S.acc.has(p.access))&&p.rating>=S.rating&&p.price<=S.max
    &&(!q||[p.name,p.desc,p.vendor,p.area,TYPES[p.type],MODELS[p.model],...p.feat,...(p.type==="bundle"?[]:X[p.id])].join(" ").toLowerCase().includes(q)));
  const f={pop:(a,b)=>b.reviews-a.reviews,new:(a,b)=>b.isNew-a.isNew||a.order-b.order,asc:(a,b)=>a.price-b.price||b.reviews-a.reviews,desc:(a,b)=>b.price-a.price,rate:(a,b)=>b.rating-a.rating||b.reviews-a.reviews}[S.sort];
  return r.sort(f);
}
const cardHTML=p=>`<article class="card">
  <button class="thumb" data-open="${p.id}" aria-label="Details zu ${esc(p.name)}" tabindex="-1">${preview(p)}</button>
  <div class="ch">${appIcon(p)}<div><h3><button data-open="${p.id}">${esc(p.name)}</button></h3><span class="by">${esc(p.vendor)}${ico("badge")}</span></div><button class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="${esc(p.name)} merken">${ico("heart")}</button></div>
  <p>${esc(p.desc)}</p>
  <div class="meta">${p.isNew?'<span class="tag new">Neu</span>':p.best?'<span class="tag">Bestseller</span>':""}<span class="st">${de(p.rating)}<span class="sr"> von 5 Sternen</span></span><span>${intl.format(p.reviews)} Bewertungen</span>${accHTML(p.access)}</div>
  <div class="buyrow"><span class="price">${priceHTML(p)}</span><button class="add ${cart[p.id]?"in":""}" data-add="${p.id}" aria-label="${esc(p.name)} in den Warenkorb legen${cart[p.id]?", bereits "+cart[p.id]+" im Warenkorb":""}">${cart[p.id]?`${ico("check")} Im Warenkorb`:"In den Warenkorb"}</button></div>
</article>`;
let lastSig=null,liveT;
function announce(m){clearTimeout(liveT);liveT=setTimeout(()=>{$("live").textContent="";setTimeout(()=>$("live").textContent=m,30)},350)}
const motion=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
function render(){
  renderCats();
  const r=filtered();
  $("rtitle").textContent=(S.type==="alle"?"Alle Werkzeuge":TYPES[S.type])+" ("+r.length+")";
  const sig=JSON.stringify([S.q,S.type,[...S.areas],[...S.models],[...S.envs],[...S.acc],S.rating,S.max,S.sort]);if(lastSig!==null&&sig!==lastSig)announce(r.length?`${r.length} ${r.length===1?"Werkzeug":"Werkzeuge"} gefunden`:"Keine Treffer");lastSig=sig;
  $("maxv").textContent=S.max>=250?"beliebig":eur.format(S.max);
  const chips=[];
  if(S.q)chips.push(["q","",`Suche: „${S.q}“`]);
  for(const k of ["areas","models","envs","acc"])for(const v of S[k])chips.push([k,v,k==="models"?MODELS[v]:k==="acc"?"Zugriff "+ACC[v].toLowerCase():v]);
  if(S.rating)chips.push(["rating","",`ab ${de(S.rating)} Sterne`]);
  if(S.max<250)chips.push(["max","",`bis ${eur.format(S.max)}`]);
  $("chips").innerHTML=chips.map(([k,v,l])=>`<button class="chip" data-chip="${k}" data-v="${esc(v)}" aria-label="Filter entfernen: ${esc(l)}">${esc(l)} ×</button>`).join("")+(chips.length>1?`<button class="rm" data-resetall>Alle entfernen</button>`:"");
  $("grid").innerHTML=r.length?r.map(cardHTML).join(""):`<div class="empty"><h3>Keine Treffer</h3><p class="note" id="emptyMsg"></p><button class="btn dark" data-resetall>Filter und Suche zurücksetzen</button></div>`;
  if(!r.length)$("emptyMsg").textContent=S.q?`Für „${S.q}“ gibt es mit diesen Filtern kein Werkzeug. Versuche einen allgemeineren Begriff.`:"Mit diesen Filtern gibt es kein Werkzeug.";
  $("ftoggle").innerHTML=ico("filter")+"Filter"+(chips.length?" ("+chips.length+")":"");
}
function resetAll(){Object.assign(S,{q:"",type:"alle",rating:0,max:250});["areas","models","envs","acc"].forEach(k=>S[k].clear());$("q2").value="";syncFilterInputs();render()}

/* Produktseite */
let seats=1,gview="out";
function renderPDP(id){
  const p=byId[id];
  const d=dist(p),rv=reviewsOf(p),save=bundleSave(p);
  const more=P.filter(x=>x.id!==p.id&&(x.vendor===p.vendor||x.area===p.area)).sort((a,b)=>(b.vendor===p.vendor)-(a.vendor===p.vendor)||b.reviews-a.reviews).slice(0,4);
  $("pdp").innerHTML=`
  <nav class="crumbs" aria-label="Brotkrumen"><a href="#katalog" id="backCat">Katalog</a><span>/</span><a href="#katalog" data-type="${p.type}">${TYPES[p.type]}</a><span>/</span><span>${esc(p.name)}</span></nav>
  <div class="ptop">
    <div>
      <div class="phead">${appIcon(p,"lg")}<div><h1 id="dTitle" tabindex="-1">${esc(p.name)}</h1><div class="by">von ${esc(p.vendor)}${ico("badge")} geprüfter Anbieter · ${TYPE1[p.type]}</div><div class="meta" style="margin-top:8px"><a href="#bewertungen" class="st" style="color:var(--ink);text-decoration:none">${de(p.rating)}</a><span>${intl.format(p.reviews)} Bewertungen</span><span>${intl.format(uses(p))} Nutzungen</span>${accHTML(p.access)}</div></div></div>
      <div class="gal"><div class="main" id="gmain">${preview(p,gview)}</div>
        <div class="thumbs" role="group" aria-label="Ansichten">${[["out",p.type==="bundle"?"Inhalt":p.type==="agent"?"Beispielergebnis":p.type==="flow"?"Ablauf":p.type==="prompt"?"Beispiel-Prompt":"Vorschau"],["setup","Einrichtung"],["rights","Berechtigungen"]].map(([v,l])=>`<button data-gview="${v}" aria-pressed="${gview===v}">${l}</button>`).join("")}</div></div>
    </div>
    <aside class="buybox" aria-label="Kaufen">
      <div class="price">${priceHTML(p)}</div>
      <div class="note">${p.model==="frei"?"Keine Kosten, keine Zahlungsdaten nötig":p.model==="abo"?"pro Platz und Monat, monatlich kündbar":"einmalig pro Platz, inkl. 19 % MwSt."}${save>0?` · <b style="color:var(--mintT)">${eur.format(save)} gespart</b>`:""}</div>
      <h3>Anzahl Plätze</h3>
      <div class="seats" role="group" aria-label="Anzahl Plätze">${[1,2,3,5,10].map(n=>`<button data-seat="${n}" aria-pressed="${seats===n}">${n}</button>`).join("")}</div>
      <div class="total"><span>Gesamt für <span id="seatN">${seats}</span> ${seats>1?"Plätze":"Platz"}</span><b class="price" id="seatTot">${eur.format(p.price*seats)}${p.model==="abo"?" / Monat":""}</b></div>
      <div class="row"><button class="btn buy" id="dAdd">${cart[p.id]?"Weitere hinzufügen":"In den Warenkorb"}</button><button class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Merken">${ico("heart")}</button></div>
      ${cart[p.id]?`<p class="note" style="margin:10px 0 0">${ico("check")} Bereits ${cart[p.id]} im Warenkorb · <a href="#" data-cartlink>ansehen</a></p>`:""}
      <ul class="policy"><li>${ico("check")}Sofort verfügbar nach dem Kauf (Demo)</li><li>${ico("undo")}${p.model==="abo"?"Monatlich kündbar, ohne Mindestlaufzeit":"14 Tage Widerrufsrecht"} (fiktiv)</li><li>${ico("lock")}Keine echten Zahlungen in diesem Demo-Shop</li></ul>
      <div class="verified">${ico("shield")}<span>Von AIMN geprüft am ${dfmt(updated(p))}. Rechte und Datenflüsse sind unten offengelegt.</span></div>
    </aside>
  </div>
  <div class="pbody">
    <div>
      <nav class="pnav" aria-label="Abschnitte"><a href="#ueberblick">Überblick</a><a href="#einrichtung">Einrichtung</a><a href="#rechte">Rechte und Datenschutz</a><a href="#bewertungen">Bewertungen</a><a href="#versionen">Versionen</a></nav>
      <section class="psec" id="ueberblick"><h2>Überblick</h2><p>${esc(p.desc)}</p><ul class="feat">${p.feat.map(f=>`<li>${esc(f)}</li>`).join("")}</ul></section>
      <section class="psec" id="einrichtung"><h2>Einrichtung in etwa ${SETUP[p.type]} Minuten</h2><ol class="setup">${setupSteps(p).map(([a,b])=>`<li><div><b>${esc(a)}</b><span>${esc(b)}</span></div></li>`).join("")}</ol></section>
      <section class="psec" id="rechte"><h2>Rechte und Datenschutz</h2><p>${p.access==="hoch"?"Dieses Werkzeug braucht weitreichenden Zugriff. Kläre den Einsatz vorher mit Datenschutz und IT.":p.access==="mittel"?"Dieses Werkzeug liest Inhalte, handelt aber nur nach deiner Freigabe.":"Dieses Werkzeug arbeitet nur mit Daten, die du ihm ausdrücklich übergibst."}</p>
        <div style="overflow-x:auto"><table class="perm"><thead><tr><th>Bereich</th><th>Was passiert</th></tr></thead><tbody>${perms(p).map(([k,v,c])=>`<tr><td><b>${k}</b></td><td class="${c}">${v}</td></tr>`).join("")}</tbody></table></div></section>
      <section class="psec" id="bewertungen"><h2>Bewertungen</h2>
        <div class="rv-sum"><div><div class="big">${de(p.rating)}</div><div class="note">${intl.format(p.reviews)} Bewertungen</div></div><div class="bars">${[5,4,3,2,1].map((s,i)=>`<div><span>${s} ★</span><i><b style="width:${(d[i]/p.reviews*100).toFixed(1)}%"></b></i><span class="num">${d[i]}</span></div>`).join("")}</div></div>
        ${rv.map(r=>`<div class="rv"><div class="top"><span><b>${r.who[0]}</b> · ${r.who[1]}</span><span><span class="stars" aria-label="${r.s} von 5 Sternen">${"★".repeat(r.s)}${"☆".repeat(5-r.s)}</span> ${r.d}</span></div><p>${esc(r.t)}</p>${r.reply?`<div class="reply"><b>Antwort von ${esc(p.vendor)}:</b> ${esc(r.reply)}</div>`:""}</div>`).join("")}
        <p class="note">Beispielbewertungen, fiktiv für diesen Demo-Shop.</p></section>
      <section class="psec" id="versionen" style="border:0"><h2>Versionen</h2><ul class="log"><li><b>${version(p)}</b><span>Einrichtungsanleitung mit Beispielen ergänzt · ${dfmt(updated(p))}</span></li><li><b>${version(p).replace(/\.\d+$/,".0")}</b><span>Rechteangaben nach AIMN-Prüfung präzisiert</span></li><li><b>1.0.0</b><span>Erste Veröffentlichung im Store</span></li></ul></section>
    </div>
    <div class="side">
      <div class="vendor"><div style="display:flex;gap:12px;align-items:center"><span class="app" style="background:var(--soft2);color:var(--ink);font-weight:800">${esc(p.vendor.split(" ").map(w=>w[0]).join("").slice(0,2))}</span><div><b>${esc(p.vendor)}</b><div class="by">${ico("badge")} geprüfter Anbieter</div></div></div><p>${P.filter(x=>x.vendor===p.vendor).length} Werkzeuge im Store, Durchschnitt ${de((P.filter(x=>x.vendor===p.vendor).reduce((a,x)=>a+x.rating,0)/P.filter(x=>x.vendor===p.vendor).length).toFixed(1))} Sterne.</p><button class="btn" data-vendor="${esc(p.vendor)}" style="width:100%">Alle von ${esc(p.vendor)}</button></div>
      <h2>Details</h2>
      <table class="facts"><tr><td>Art</td><td>${TYPE1[p.type]}</td></tr><tr><td>Einsatzbereich</td><td>${esc(p.area)}</td></tr><tr><td>Läuft mit</td><td>${p.env.map(esc).join(", ")}</td></tr><tr><td>Preismodell</td><td>${MODELS[p.model]}</td></tr><tr><td>Version</td><td>${version(p)}</td></tr><tr><td>Aktualisiert</td><td>${dfmt(updated(p))}</td></tr><tr><td>Sprache</td><td>Deutsch${p.id==="pmanager"?", Englisch":""}</td></tr></table>
    </div>
  </div>
  <section class="related"><div class="sh"><div><h2>Passt dazu</h2></div></div><div class="grid">${more.map(cardHTML).join("")}</div></section>`;
}
function openProduct(id){if(!byId[id])return;if(location.hash!=="#produkt-"+id)location.hash="produkt-"+id;else route()}
let navigated=false;
function route(){
  if(location.hash==="#impressum"&&!$("pdp").hidden){$("impressum").scrollIntoView({behavior:motion()});return}
  const m=location.hash.match(/^#produkt-([a-z0-9]+)$/);
  if(m&&byId[m[1]]){
    const id=m[1];if($("pdp").dataset.id!==id){seats=1;gview="out"}
    $("pdp").dataset.id=id;renderPDP(id);$("pdp").hidden=false;$("homeView").hidden=true;window.scrollTo(0,0);if(navigated)$("dTitle").focus({preventScroll:true});
    recent=[id,...recent.filter(x=>x!==id)].slice(0,6);store.set("aimn-recent",recent);
    document.title=byId[id].name+" · AIMN Tool Store";
  }else{
    $("pdp").hidden=true;$("pdp").dataset.id="";$("homeView").hidden=false;document.title="AIMN Tool Store";renderRecent();
    const t=location.hash.slice(1);const el=t&&document.getElementById(t);if(el&&$("homeView").contains(el))el.scrollIntoView();
  }
}

/* Warenkorb, Merkliste */
function save(){store.set("aimn-cart",cart);const n=Object.values(cart).reduce((a,b)=>a+b,0);$("cnt").textContent=n;$("cnt").dataset.n=n}
function saveFav(){store.set("aimn-fav",favs);$("favCnt").textContent=favs.length||"";$("favCnt").dataset.n=favs.length}
function totals(){const items=Object.entries(cart).map(([id,q])=>({p:byId[id],q}));const sub=items.reduce((a,i)=>a+i.p.price*i.q,0);const disc=coupon?Math.round(sub*10)/100:0;const total=Math.max(0,sub-disc);return {items,sub,disc,total,vat:total-total/1.19,abo:items.some(i=>i.p.model==="abo")}}
let undo=null;
function add(id,q=1){const cur=cart[id]||0;if(cur+q>10){toast("Höchstens 10 Plätze je Werkzeug");return}cart[id]=cur+q;save();refresh();toast(`„${byId[id].name}“ liegt im Warenkorb`,null,"Ansehen",()=>{renderCart();openPanel("cart")})}
function setQty(id,q){if(q<1)delete cart[id];else cart[id]=Math.min(10,q);save();refresh()}
function toggleFav(id){const on=favs.includes(id);favs=on?favs.filter(x=>x!==id):[id,...favs];saveFav();refresh();toast(on?"Von der Merkliste entfernt":"Auf der Merkliste gespeichert, ohne Konto")}
function focusKey(el){if(!el||el===document.body)return null;const scope=el.closest("#pdp,#grid,#feature,#cBody,#fBody");if(!scope)return el.id?"#"+el.id:null;for(const a of ["fav","add","seat","gview","qty","rm","open"]){if(el.dataset[a]!==undefined)return `#${scope.id} [data-${a}="${CSS.escape(el.dataset[a])}"]${el.dataset.d?`[data-d="${el.dataset.d}"]`:""}`}return el.id?"#"+el.id:null}
function keepFocus(fn){const k=focusKey(document.activeElement);fn();const lost=!document.activeElement||document.activeElement===document.body||!document.activeElement.isConnected;if(k&&lost){const n=document.querySelector(k);if(n&&n.getClientRects().length)n.focus({preventScroll:true})}}
function refresh(){keepFocus(refreshNow)}
function refreshNow(){render();renderFeature();if(!$("pdp").hidden)renderPDP($("pdp").dataset.id);if($("cart").classList.contains("open"))renderCart();if($("favs").classList.contains("open"))renderFavs()}
function sumTable(t){return `<table class="sum"><tr><td>Zwischensumme</td><td class="price">${eur.format(t.sub)}</td></tr>${t.disc?`<tr><td>Gutschein DEMO10 (−10 %)</td><td class="price">−${eur.format(t.disc)}</td></tr>`:""}<tr><td>Lieferung</td><td>digital, kostenlos</td></tr><tr class="tot"><td>Heute fällig</td><td class="price">${eur.format(t.total)}</td></tr><tr><td class="note">enthält 19 % MwSt.</td><td class="note price">${eur.format(t.vat)}</td></tr></table>${t.abo?'<p class="note">Abos: Danach fiele monatlich der Abo-Preis an. Hier nur simuliert.</p>':""}`}
function renderCart(){
  const t=totals();
  if(!t.items.length){$("cBody").innerHTML=`<div style="padding:32px 0;text-align:center"><p style="font-weight:600;margin:0 0 6px">Dein Warenkorb ist leer.</p><p class="note">Stöbere im Katalog oder starte mit einem kostenlosen Werkzeug.</p><button class="btn dark" data-close style="margin-top:8px">Weiter einkaufen</button></div>`;return}
  $("cBody").innerHTML=t.items.map(({p,q})=>`<div class="line">${appIcon(p)}<div><h4><button data-open="${p.id}">${esc(p.name)}</button></h4><span class="note">${MODELS[p.model]} · ${q} ${q>1?"Plätze":"Platz"}</span><div class="row"><span class="qty"><button data-qty="${p.id}" data-d="-1" aria-label="Ein Platz weniger">−</button><span>${q}</span><button data-qty="${p.id}" data-d="1" aria-label="Ein Platz mehr">+</button></span><button class="rm" data-rm="${p.id}">Entfernen</button></div></div><b class="price">${eur.format(p.price*q)}</b></div>`).join("")
  +`<div class="coupon"><label class="sr" for="cpn">Gutscheincode</label><input id="cpn" aria-describedby="cpnErr" placeholder="Gutscheincode" maxlength="20" value="${coupon?"DEMO10":""}" ${coupon?"disabled":""}><button class="btn" id="cpnBtn" type="button">${coupon?"Entfernen":"Einlösen"}</button></div><span class="err" id="cpnErr" aria-live="polite"></span>`
  +sumTable(t)+`<button class="btn buy cta" id="toCheckout">Zur Kasse</button><button class="btn ghost" data-close>Weiter einkaufen</button>`;
}
function renderFavs(){
  $("fBody").innerHTML=favs.length?favs.map(id=>{const p=byId[id];return `<div class="line">${appIcon(p)}<div><h4><button data-open="${id}">${esc(p.name)}</button></h4><span class="note">${priceHTML(p)}</span><div class="row"><button class="btn" data-add="${id}" style="min-height:40px">${cart[id]?"Noch einmal hinzufügen":"In den Warenkorb"}</button><button class="rm" data-fav="${id}">Entfernen</button></div></div><span></span></div>`}).join("")+`<p class="note">Deine Merkliste wird nur in diesem Browser gespeichert. Ein Konto ist nicht nötig.</p>`
  :`<div style="padding:32px 0;text-align:center"><p style="font-weight:600;margin:0 0 6px">Noch nichts gemerkt.</p><p class="note">Tippe auf das Herz bei einem Werkzeug, um es hier zu sammeln.</p></div>`;
}

/* Overlays */
let lastFocus=null;
function setInert(on){document.querySelectorAll("[data-bg]").forEach(el=>{if(on)el.setAttribute("inert","");else el.removeAttribute("inert")})}
function openPanel(id){closePanels(true);setInert(true);$("toast").classList.remove("show");lastFocus=document.activeElement;$("ov").classList.add("open");$(id).classList.add("open");document.body.style.overflow="hidden";$(id).querySelector(".x").focus()}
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
  const side=`<aside><h3>Deine Bestellung</h3>${t.items.map(({p,q})=>`<div class="oi">${appIcon(p,"sm")}<span>${q} × ${esc(p.name)}</span><b class="price">${eur.format(p.price*q)}</b></div>`).join("")}${sumTable(t)}</aside>`;
  let main="";
  if(K.step===1){
    main=`<h2 class="kh" tabindex="-1" style="font-size:26px;margin-bottom:6px">Kontakt und Rechnungsadresse</h2><p class="note" style="margin:0 0 16px">Kein Konto nötig. Pflichtfelder sind mit * markiert.</p><div class="alert">${ico("alert")}<span>Bitte nur erfundene Testdaten eingeben, z. B. Max Mustermann.</span></div><form class="f" id="addr" novalidate>${FIELDS.map(([k,l,ac,full])=>`<div class="${full?"full":""}"><label for="k_${k}">${l}${k==="company"?"":" *"}</label><input id="k_${k}" name="${k}" autocomplete="${ac}" ${k==="email"?'type="email"':k==="zip"?'inputmode="numeric" maxlength="5"':'maxlength="60"'} value="${esc(K.data[k]||"")}" aria-describedby="e_${k}" ${k==="company"?"":'aria-required="true"'}><span class="err" id="e_${k}" aria-live="polite"></span></div>`).join("")}<div class="full"><button class="btn buy cta" type="submit">${free()?"Weiter zur Prüfung":"Weiter zur Zahlung"}</button></div></form>`;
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
    $("kBody").innerHTML=stepsHTML()+`<div class="done"><span class="ok">${ico("check")}</span><h2 class="kh" tabindex="-1">Danke, ${esc(K.data.first)}. Deine Demo-Bestellung ist eingegangen.</h2><p>Bestellnummer <b class="num">${K.order}</b> · Gesamt <b class="price">${eur.format(K.paid)}</b></p><p class="note">Es wurde keine echte Zahlung ausgelöst und keine E-Mail versendet. In einem echten Shop stünden deine Werkzeuge jetzt in deinem Konto bereit.</p><button class="btn dark" id="again" style="margin-top:12px">Weiter einkaufen</button></div>`;
    return;
  }
  $("kBody").innerHTML=stepsHTML()+`<div class="co"><div>${main}</div>${side}</div>`;
}
function focusStep(){const h=document.querySelector("#kBody .kh");if(h)h.focus()}
function startCheckout(){if(!Object.keys(cart).length)return;K.step=1;renderCheckout();openPanel("checkout")}

/* Ereignisse */
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");if(!t)return;
  const ds=t.dataset;
  if(ds.open){e.preventDefault();closePanels(true);openProduct(ds.open);return}
  if(ds.add){add(ds.add);return}
  if(ds.fav){toggleFav(ds.fav);return}
  if(ds.seat){seats=+ds.seat;keepFocus(()=>renderPDP($("pdp").dataset.id));return}
  if(ds.gview){gview=ds.gview;$("gmain").innerHTML=preview(byId[$("pdp").dataset.id],gview);document.querySelectorAll("[data-gview]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.gview===gview));return}
  if(ds.type){S.type=ds.type;render();if(t.tagName==="A"){e.preventDefault();location.hash="katalog";route()}return}
  if(ds.pop){S.q=ds.pop==="Kostenlos"?"":ds.pop;if(ds.pop==="Kostenlos"){S.models.add("frei")}syncFilterInputs();render();$("katalog").scrollIntoView({behavior:motion()});return}
  if(ds.coll){resetAll();const c=COLL.find(x=>x.k===ds.coll);const [k,v]=Object.entries(c.f)[0];S[k].add(v);syncFilterInputs();render();$("katalog").scrollIntoView({behavior:motion()});return}
  if(ds.vendor){e.preventDefault();resetAll();S.q=ds.vendor;syncFilterInputs();render();location.hash="katalog";return}
  if(ds.chip){const k=ds.chip,v=ds.v;if(k==="q")S.q="";else if(k==="rating")S.rating=0;else if(k==="max")S.max=250;else S[k].delete(v);syncFilterInputs();render();return}
  if(t.hasAttribute("data-resetall")){resetAll();return}
  if(t.hasAttribute("data-cartlink")){e.preventDefault();renderCart();openPanel("cart");return}
  if(t.hasAttribute("data-close")){if(t.tagName==="A")e.preventDefault();closePanels();return}
  if(ds.qty){setQty(ds.qty,(cart[ds.qty]||0)+ +ds.d);return}
  if(ds.rm){const id=ds.rm,q=cart[id],n=byId[id].name;setQty(id,0);toast(`„${n}“ entfernt`,null,"Rückgängig",()=>{cart[id]=q;save();refresh()});return}
  if(ds.goto){K.step=+ds.goto;renderCheckout();focusStep();return}
  switch(t.id){
    case "home":e.preventDefault();closePanels();resetAll();history.pushState(null,"",location.pathname+location.search);route();window.scrollTo(0,0);break;
    case "openCart":renderCart();openPanel("cart");break;
    case "openFav":renderFavs();openPanel("favs");break;
    case "toCheckout":startCheckout();break;
    case "dAdd":{const id=$("pdp").dataset.id;add(id,seats);break}
    case "cpnBtn":{if(coupon){coupon=null;renderCart();break}const v=$("cpn").value.trim().toUpperCase();if(v==="DEMO10"){coupon="DEMO10";renderCart();toast("Gutschein eingelöst: 10 % Rabatt")}else{$("cpnErr").textContent="Dieser Code ist ungültig. Zum Testen: DEMO10"}break}
    case "reset":resetAll();break;
    case "ftoggle":{const o=$("filters").classList.toggle("show");t.setAttribute("aria-expanded",o);break}
    case "back":K.step=K.step===3&&free()?1:K.step-1;renderCheckout();focusStep();break;
    case "place":{if(!$("agb").checked){$("e_agb").textContent="Bitte bestätige die Hinweise.";$("agb").focus();break}
      K.paid=totals().total;K.order="AIMN-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+String(Math.floor(Math.random()*9000)+1000);
      t.disabled=true;t.textContent="Bestellung wird simuliert …";
      setTimeout(()=>{cart={};coupon=null;save();refresh();K.step=4;K.last4="";renderCheckout();focusStep()},800);break}
    case "again":closePanels();break;
    case "toastAct":if(undo){undo();undo=null}$("toast").classList.remove("show");break;
  }
});
$("ov").addEventListener("click",()=>closePanels());
$("skip").addEventListener("click",e=>{e.preventDefault();const t=$("pdp").hidden?$("homeH1"):$("dTitle");t.focus()});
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
  if(id==="sform"||id==="hform"){S.q=(id==="hform"?$("q2"):$("q")).value.slice(0,60).trim();$("q").value=S.q;render();if(!$("pdp").hidden){location.hash="katalog"}$("katalog").scrollIntoView({behavior:motion()});return}
  if(id==="news"){const v=$("nmail").value.trim();$("newsMsg").textContent=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?"Danke. In der Demo wird nichts gespeichert oder versendet.":"Bitte eine gültige E-Mail-Adresse eingeben.";if(/@/.test(v))$("nmail").value="";return}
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
  else if(t.name==="rating"){S.rating=+t.value;render()}
  else if(t.name==="pay"){K.pay=t.value;$("cardf").style.display=K.pay==="karte"?"":"none"}
  else if(t.id==="sort"){S.sort=t.value;render()}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="maxp"){S.max=+t.value;render()}
  if(t.id==="q"){S.q=t.value.slice(0,60);render();if(!$("pdp").hidden&&S.q.length>1){location.hash="katalog"}}
  if(t.id==="k_card"){t.value=t.value.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ")}
  if(t.id==="k_exp"){let v=t.value.replace(/\D/g,"").slice(0,4);if(v.length>2)v=v.slice(0,2)+"/"+v.slice(2);t.value=v}
});
let tt;
function toast(m,_,act,fn){const el=$("toast");$("toastMsg").textContent=m;const b=$("toastAct");b.hidden=!act;if(act)b.textContent=act;undo=fn||null;el.classList.remove("show");void el.offsetWidth;el.classList.add("show");clearTimeout(tt);toastMs=act?8000:3000;tt=setTimeout(()=>el.classList.remove("show"),toastMs)}
let toastMs=3000;
["mouseenter","focusin"].forEach(ev=>$("toast").addEventListener(ev,()=>clearTimeout(tt)));
["mouseleave","focusout"].forEach(ev=>$("toast").addEventListener(ev,()=>{clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("show"),toastMs)}));
window.addEventListener("hashchange",()=>{navigated=true;route()});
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
window.addEventListener("storage",e=>{if(e.key==="aimn-theme")applyTheme(e.newValue,false)});
applyTheme(document.documentElement.dataset.pref,false);
save();saveFav();render();route();
}
