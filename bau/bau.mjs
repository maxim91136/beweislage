// Baut die statische Seite nach site/. Aufruf: node bau/bau.mjs
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bild, ereignisse } from "./chronik.mjs";
import { akten, quellen, geprueft } from "../daten/akten.mjs";
import { antworten } from "../daten/antworten.mjs";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..");
const standardziel = join(wurzel, "site");
export const BASIS = "https://beweislage.com";
// Cloudflare Pages liefert Seiten ohne .html aus; die festen Adressen folgen dem.
export const fest = (pfad) => BASIS + "/" + pfad.replace(/index\.html$/, "").replace(/\.html$/, "");
export const adressen = [];

export const T = {
  de: {
    lang: "de", fragen: ["Behauptet", "Formal geprüft", "Von Menschen verstanden", "Von Clay anerkannt"], fragenKurz: ["Behauptet", "Formal geprüft", "Verstanden", "Von Clay anerkannt"],
    wert: { ja: "ja", teil: "Teilfall", autoren: "laut Autoren", arbeit: "in Arbeit", nein: "nein", unbelegt: "nicht belegt" },
    legende: [["ja", "ja", "belegt, mit Quelle und Datum."], ["Teilfall", "teil", "gilt nur für einen Teil des Problems."], ["laut Autoren", "offen", "nur die Autoren sagen es; niemand Unabhängiges hat es bestätigt."], ["in Arbeit", "offen", "ein lesbarer Text liegt vor, begutachtet ist er nicht."], ["nein", "nein", "belegt nicht erfüllt."], ["nicht belegt", "offen", "dazu gibt es keine Quelle, weder dafür noch dagegen."]],
    chronik: { h: "Der rote Faden", lead: "Was in den sieben Akten wann geschah: Ansprüche, Nachprüfungen, Entscheidungen. Jede Nadel führt zum Eintrag, jeder Eintrag zur Akte mit den Quellen.", bild: "Zeitleiste ab September 2026, eine Spur je Akte", eintrag: ["Eintrag", "Einträge"], zeichen: "Runde Nadel: etwas ist passiert. Eckige Nadel: Das Büro hat dabei eine Antwort geändert. Eine Zahl heißt: mehrere Einträge kurz nacheinander; die Nadel führt zum jüngsten.", davor: "Davor", alle: "Alle Ereignisse auf einer Zeitleiste", stand: (n, d) => `${n} Einträge, Stand ${d}.` },
    schlagzeilen: { h: "Stimmt die Schlagzeile?", lead: "Fünf erfundene Sätze, wie sie in der Zeitung stehen könnten. Ein Tipp auf den Satz zeigt, was davon belegt ist.", stimmt: "Was stimmt", fehlt: "Was fehlt", zur: "Zur Akte", liste: [
      ["riemann", "„KI beweist die Riemannsche Vermutung“", "Ein Beweis liegt vor, und Maschinen haben ihn unabhängig nachgerechnet.", "Fachleute schreiben ihn noch lesbar auf, begutachtet erschienen ist nichts. Anerkannt hat Clay ihn nicht."],
      ["birch-swinnerton-dyer", "„Nächstes Millennium-Problem gelöst“", "Seit dem 19.12.2026 gibt es einen Anspruch auf Birch und Swinnerton-Dyer, und ein Computerprogramm hat den formalen Beweis bestätigt.", "Ob dabei genau die Preisfrage geprüft wurde, ist nicht belegt. Begutachtet erschienen ist nichts."],
      ["p-gegen-np", "„Verschlüsselung geknackt: P gleich NP“", "Es gibt neue Ansprüche zu verwandten Fragen.", "Niemand mit einsehbarem Text beansprucht, P gegen NP entschieden zu haben, weder so noch so."],
      ["yang-mills", "„Physik-Rätsel um die Kernkraft gelöst“", "OpenAI beansprucht, dass es die Theorie mathematisch gibt.", "Die Massenlücke, die zweite Hälfte der Frage, beansprucht OpenAI nicht."],
      ["poincare", "„Alle Millennium-Probleme sind noch offen“", "Bei sechs von sieben ist keine Lösung anerkannt.", "Eines ist seit 2010 anerkannt: die Poincaré-Vermutung, bewiesen von Grigori Perelman."]] },
    lage: { h: "Die Lage auf einen Blick", problem: "Problem", stand: "Stempel", woerter: "Was die Antworten bedeuten", streifen: "Vier Fragen, vier Antworten", aelter: (n) => `${n} ältere Einträge`, lean: "Lean ist ein Computerprogramm, das einen Beweis Schritt für Schritt nachrechnet. Ob der geprüfte Satz wirklich das Problem trifft, müssen Menschen beurteilen.", akten: "Direkt zu den sieben Akten" },
    stempel: { offen: "Offen", behauptet: "Behauptet", anerkannt: "Anerkannt" },
    art: { primaer: "Erste Hand", fach: "Fachquelle", sekundaer: "Presse oder Nachschlagewerk" },
    nav: ["Akten", "Regeln", "Labor", "Story"],
    hoeren: { titel: "Anhören", lead: "Die Akten zum Hören. Jede Folge erklärt ein Problem in wenigen Minuten. Den aktuellen Stand zeigt die Akte.", zur: "Zur Akte", neu: "Neu: Akten zum Anhören", neuText: "Jede Akte gibt es auch zum Hören: jedes Millennium-Problem in wenigen Minuten erklärt.", neuLink: "Zu den Akten", folge: (n, m) => `${n} in ${m} Minuten`, min: (m) => `${m} Min.`, lesenKurz: "Mitschrift (gekürzt)", grundKurz: "Text zur Folge", stimmen: (d) => `Alle Folgen: zwei Stimmen, erzeugt am ${d}.`, herkunft: "Die Stimmen sind von KI erzeugt (Gemini Notebook). Das Büro prüft jede Folge gegen die Akte, bevor sie hier erscheint." }, andere: "English", sprung: "Zum Inhalt",
    titel: "Beweislage.com – Die Millennium-Probleme: Was ist bewiesen, was nur behauptet?", frage: "Was ist bewiesen, was nur <i>behauptet?</i>",
    unter: "Der Stand der sieben Millennium-Probleme der Mathematik. An jedes dieselben vier Fragen, jede Antwort mit Quelle und Datum.",
    laie: "Kurz erklärt: Die Millennium-Probleme sind sieben berühmte Fragen der Mathematik, zusammengestellt vom Clay Mathematics Institute. Eine ist gelöst und anerkannt (die Poincaré-Vermutung, Perelman). Bei den anderen sechs ist noch keine Lösung anerkannt.\n\nImmer wieder behauptet jemand, eines gelöst zu haben. Diese Seite zeigt für jedes Problem, wie weit das wirklich belegt ist: nur <b>behauptet</b>, <b>formal geprüft</b> (ein Computerprogramm hat jeden Beweisschritt nachgeprüft), <b>von Fachleuten verstanden</b> (begutachtet und veröffentlicht) oder <b>vom Clay-Institut anerkannt</b>.\n\nFür alle, die eine Schlagzeile wie „Problem gelöst“ einordnen wollen. Jede Angabe nennt Quelle und Datum.",
    noscript: "Diese Seite braucht kein JavaScript zum Lesen. Ohne Skript fehlen nur Kleinigkeiten: der Hinweis „Stand kann veraltet sein“, das Siegel im Fuß, und die Bewegtbilder bleiben Standbilder. Alle Akten und Quellen sind trotzdem vollständig da.",
    aktenSeite: { titel: "Die Akten", lead: "Sieben Probleme, sieben Akten. Jede mit einem Foto vom Tatort, den vier Fragen, dem Stempel für den Stand und einer Folge zum Anhören.", offen: "Offene Akten", zu: "Geschlossen", zur: "Akte öffnen", ki: "Motive mit KI erzeugt (Google Gemini).", stand: (d) => `Geprüft am ${d}.` },
    register: "Die sieben Millennium-Probleme", registerHinweis: (d) => `Geprüft am ${d}. Die vier Fragen sind einzeln zu lesen: Eine Maschine kann einen Beweis nachrechnen, den noch kein Mensch versteht.`,
    akte: "Akte", rollen: [["Der Ermittler", "stellt die vier Fragen und hält fest, was offen bleibt."], ["Die Archivarin", "belegt jede Angabe mit Quelle und Datum. Ohne Beleg kein Eintrag."], ["Der Lehrling", "erklärt jede Akte so, dass man sie in zwei Minuten versteht."]],
    fuss: "Beweislage.com ist ein unabhängiges Labor und kein Angebot des Clay Mathematics Institute. In den Akten steht, wer was behauptet und wer es geprüft hat. Im Labor arbeiten wir selbst an den Problemen; was wir finden, muss durch dieselben vier Fragen. Keine Cookies, kein Tracking, kein Konto.",
    zurueck: "Alle Akten", reiter: "Die sieben Akten", blaettern: "Vorige und nächste Akte", vor: "Nächste Akte", zurueckAkte: "Vorige Akte", kurzname: { "birch-swinnerton-dyer": "Birch–Swinnerton-Dyer", "p-gegen-np": "P gegen NP", "riemann": "Riemann", "navier-stokes": "Navier–Stokes", "yang-mills": "Yang–Mills", "hodge": "Hodge", "poincare": "Poincaré" }, kopf: (i, d) => `Akte ${i} von 7, geprüft am ${d}`,
    tonH: "Akte anhören", tonHinweis: (d, l) => `${l} Minuten, zwei Stimmen. Von KI erzeugt (Gemini Notebook) am ${d} und vom Büro geprüft. Die Folge erklärt das Problem, den Stand zeigt die Akte.`, tonKnapp: (d) => `Zwei Stimmen, erzeugt am ${d}.`, tonLesen: "Zum Nachlesen (gekürzte Mitschrift)", tonGrund: "Zum Nachlesen: der Text, auf dem die Folge beruht", tonKurz: (l) => `anhören, ${l} Min.`,
    hLehrling: "Epsilon erklärt", hAnspruch: "Was genau behauptet wird", hErmittler: "Inspektor Quod fragt", hArchiv: "Madame Folio belegt", hOffen: "Noch ungeklärt", hVerlauf: "Verlauf", hNeben: "Nebenakten",
    hLabor: "Aus dem Labor", laborHinweis: "Eigene Ergebnisse unseres Labors zu einer kleinen Teilfrage. Sie gehen durch dieselben Fragen wie fremde Ansprüche und ändern den Stempel dieser Akte nicht.", laborGeprueft: "Geprüft", laborOffen: "Offen", laborBelege: (e) => `Experiment ${e}, Protokoll und Daten`, laborStand: "Stand",
    nebenHinweis: "Verwandte Meldungen. Sie betreffen nicht das Problem selbst und ändern den Stempel nicht.",
    am: "am", seit: "seit", quelle: "Quelle", aussage: "Entspricht der geprüfte Satz dem Problem?", zettel: "Ein geprüfter Code beweist nur den Satz, der im Code steht. Ob das der richtige Satz ist, müssen Menschen prüfen.",
    alt: "Diese Akte wurde seit mehr als 14 Tagen nicht geprüft. Der Stand kann veraltet sein.",
    regelnTitel: "Regeln", regelnWorum: "Nach welchen Regeln Beweislage.com urteilt: die vier Fragen je Problem, was als Beleg zählt und was vor jeder eigenen Rechnung festgelegt wird.", laborTitel: "Labor", laborBild: "Im Hinterzimmer des Büros rechnet die alte Maschine, wenn niemand hinsieht.", laborFundAlt: "Aus dem Labor: Sechs Bits zählen braucht mindestens 13 Gatter, Stempel behauptet. Beweislage.com",
    labor: ["Im Labor arbeiten wir selbst an den Problemen. Das Ziel ist hoch gesteckt: etwas finden, das vorher niemand wusste, im besten Fall einen Beitrag zu einer Lösung. Der Weg dorthin sind kleine Rechenexperimente. Für jedes steht vorher fest, was gemessen wird und was als Fund gilt. Ein Fund ist ein Indiz, kein Beweis, und muss durch dieselben vier Fragen wie jede fremde Behauptung.\n\nBisher: 17 Experimente festgelegt und ein Fund, Stufe „behauptet“. Die große Rechnung S7 ist pausiert. S10 (geht S7 billiger?) ist zum Teil gerechnet: Teil A fertig, Teil B vorläufig.\n\nGrößere Rechnungen laufen seit dem 03.12.2026 über einen eigenen Ablauf auf gemieteten Servern bei Amazon Web Services in Stockholm. Jeder Start wird von Hand freigegeben, jeder Server hat eine feste Obergrenze für die Laufzeit und löscht sich danach selbst, der Zwischenstand wird laufend gesichert. Die Skripte liegen offen im Repository unter labor/cloud.",
      [["P gegen NP: sechs Bits zählen", "Wie viele einfache Logikgatter braucht man mindestens, um zu zählen, wie viele von sechs Schaltern an sind? Veröffentlicht war nur: höchstens 16. Festgelegt und gerechnet vom 30.11. bis 03.12.2026 (Experimente S3, S3K und S5). Ergebnis: Fund. Stufe „behauptet“: Zwölf Gatter reichen nicht, also braucht diese Zählung mindestens 13 Gatter.\n\nZwei verschiedene Löser kamen in S3 zum selben Ergebnis. Die Kontrolle S3K rechnete ohne eine unserer selbst hergeleiteten Regeln, und jede der 447 Teilantworten hat einen Maschinenbeweis, den ein getrenntes Programm (drat-trim) bestätigt hat.\n\nAm 03.12.2026 rechnete S5 die Frage noch einmal ganz ohne unsere selbst hergeleiteten Regeln: wieder „geht nicht“, jede der 5 909 Teilantworten mit einem bestätigten Maschinenbeweis, und eine getrennte Auswertung fand den Baum der Teilfragen lückenlos.\n\nOffen ist: Außer uns hat es niemand geprüft, und es beruht darauf, dass unsere Formel die Frage richtig stellt; das ist nur an bekannten Fällen getestet.\n\nDie Vorstufen S1 und S2 rechneten die bekannten Werte für drei, vier und fünf Bits nach (5, 9 und 11 Gatter) und fanden keine Abweichung.\n\nAls Nächstes fragte S4: Reichen 13 Gatter? Am 04.12.2026 kam „geht nicht“ heraus, also vorläufig mindestens 14. Vorläufig, weil S4 noch mit unseren selbst hergeleiteten Regeln und ohne Beweisprotokolle rechnete; die Kontrolle dazu steht aus.\n\nDas ist ein Rechenergebnis, kein Beweis, und es löst P gegen NP nicht. Den Stand zeigt auch die Akte P gegen NP. Festlegung in den Regeln, Programme und Protokolle im Repository unter labor/s1, labor/s2, labor/s3, labor/s3k, labor/s4 und labor/s5."],
       ["P gegen NP: der kleinste Schaltkreis", "Wie viele Gatter braucht man mindestens für jede der 65 536 Rechenregeln mit vier Eingängen? Festgelegt und gerechnet am 29.11.2026. Ergebnis: kein Fund. Höchstens sieben Gatter sind nötig, und die Verteilung stimmt in jeder Zeile mit der Tabelle von Donald Knuth überein (2 720 Regeln brauchen sieben Gatter). Eine zweite veröffentlichte Tabelle weicht davon ab; unsere Rechnung stützt Knuth. Jeder Schaltkreis wurde von einem getrennten Programm nachgerechnet.\n\nDass es mit weniger Gattern nicht geht, ist dreifach gestützt: durch zwei Löser, durch eine vollständige Suche mit einem eigenen Programm über rund 5 Milliarden Schaltkreise und durch 879 Beweisprotokolle, die ein unabhängiges Prüfprogramm angenommen hat.\n\nDas ist ein Rechenergebnis, kein Beweis, und es sagt nichts über P gegen NP. Festlegung in den Regeln, Programme und Protokolle im Repository unter labor/p1, labor/p3 und labor/p4."],
       ["Birch und Swinnerton-Dyer: eine Quadratzahl", "Die Vermutung sagt für jede elliptische Kurve eine Zahl voraus, die eine ganze Quadratzahl sein muss. Festgelegt und gerechnet am 29.11.2026 für 22 902 selbst erzeugte Kurven. Ergebnis: kein Fund. Alle 19 394 geprüften Kurven liefern eine Quadratzahl, fast immer die 1, 133-mal die 4 und 23-mal die 9. Eine Kontrollkurve aus der Literatur liefert wie erwartet 4. Die übrigen 3 508 Kurven haben Rang 2 oder mehr und wurden wie festgelegt nicht geprüft. Den wichtigsten Baustein, den L-Wert, hat ein zweites, eigenes Programm für alle 7 759 Kurven mit Rang 0 unabhängig bestätigt. Das ist ein Indiz, kein Beweis."]]],
    nf: ["Diese Seite gibt es nicht", "Die Adresse führt zu keiner Akte.", "Zum Register"],
    pfad: { start: "index.html", akten: "index.html#akten", akte: (s) => `akte/${s}.html`, regeln: "regeln.html", labor: "labor.html", buero: "buero.html", kassenbuch: "kassenbuch.html", chronik: "chronik.html", impressum: "impressum.html", datenschutz: "datenschutz.html", pre: "" },
    recht: ["Impressum", "Datenschutz"],
  },
  en: {
    lang: "en", fragen: ["Claimed", "Formally checked", "Understood by humans", "Recognised by Clay"], fragenKurz: ["Claimed", "Formally checked", "Understood", "Recognised by Clay"],
    wert: { ja: "yes", teil: "partial case", autoren: "per the authors", arbeit: "in progress", nein: "no", unbelegt: "not documented" },
    legende: [["yes", "ja", "documented, with source and date."], ["partial case", "teil", "holds only for part of the problem."], ["per the authors", "offen", "only the authors say so; nobody independent has confirmed it."], ["in progress", "offen", "a readable text exists but has not been refereed."], ["no", "nein", "documented as not met."], ["not documented", "offen", "there is no source on this, neither for nor against."]],
    chronik: { h: "The red thread", lead: "What happened when in the seven files: claims, checks, decisions. Every pin leads to the entry, every entry to the file with its sources.", bild: "Timeline from September 2026, one track per file", eintrag: ["entry", "entries"], zeichen: "Round pin: something happened. Square pin: the office changed an answer along the way. A number means several entries in quick succession; the pin leads to the latest.", davor: "Before that", alle: "All events on one timeline", stand: (n, d) => `${n} entries, as of ${d}.` },
    schlagzeilen: { h: "Is the headline right?", lead: "Five invented sentences of the kind a newspaper might print. Tap one to see how much of it is backed up.", stimmt: "What is right", fehlt: "What is missing", zur: "Open the file", liste: [
      ["riemann", "“AI proves the Riemann hypothesis”", "A proof exists, and machines have replayed it independently.", "Experts are still writing it up in readable form, and nothing has appeared in a refereed journal. Clay has not recognised it."],
      ["birch-swinnerton-dyer", "“Another Millennium Problem solved”", "Since 19 Dec 2026 there is a claim on Birch and Swinnerton-Dyer, and a computer program has confirmed the formal proof.", "Whether that check covers exactly the prize question is not documented. Nothing has appeared in a refereed journal."],
      ["p-gegen-np", "“Encryption broken: P equals NP”", "There are new claims on related questions.", "Nobody with a text one can inspect claims to have settled P versus NP, either way."],
      ["yang-mills", "“Riddle of the nuclear force solved”", "OpenAI claims that the theory exists mathematically.", "OpenAI does not claim the mass gap, the second half of the question."],
      ["poincare", "“All Millennium Problems are still open”", "For six of the seven no solution has been recognised.", "One has been recognised since 2010: the Poincaré conjecture, proved by Grigori Perelman."]] },
    lage: { h: "Where things stand", problem: "Problem", stand: "Stamp", woerter: "What the answers mean", streifen: "Four questions, four answers", aelter: (n) => `${n} earlier entries`, lean: "Lean is a computer program that replays a proof step by step. Whether the checked statement really is the problem in question is for people to judge.", akten: "Straight to the seven files" },
    stempel: { offen: "Open", behauptet: "Claimed", anerkannt: "Recognised" },
    art: { primaer: "First hand", fach: "Specialist source", sekundaer: "Press or reference work" },
    nav: ["Files", "Rules", "Lab", "Story"],
    hoeren: { titel: "Listen", lead: "The files as audio. Each episode explains one problem in a few minutes. The file shows the current status.", zur: "Go to the file", neu: "New: files to listen to", neuText: "Every case file also comes as audio: each Millennium Prize Problem explained in a few minutes (in German).", neuLink: "Go to the files", folge: (n, m) => `${n} in ${m} minutes`, min: (m) => `${m} min`, lesenKurz: "Transcript (shortened, German)", grundKurz: "Text behind the episode (German)", stimmen: (d) => `All episodes: two voices, in German, generated on ${d}.`, herkunft: "The voices are generated by AI (Gemini Notebook). The office checks every episode against the file before it appears here." }, andere: "Deutsch", sprung: "Skip to content",
    titel: "Beweislage.com – The Millennium Prize Problems: what is proved, and what is only claimed?", frage: "What is proved, and what is only <i>claimed?</i>",
    unter: "Where the seven Millennium Prize Problems in mathematics stand. The same four questions put to each, every answer with a source and a date.",
    laie: "In short: the Millennium Prize Problems are seven famous questions in mathematics, selected by the Clay Mathematics Institute. One is solved and recognised (the Poincaré conjecture, Perelman). For the other six no solution has been recognised yet.\n\nEvery now and then someone claims to have solved one. This page shows, for each problem, how far that is really backed up: only <b>claimed</b>, <b>formally verified</b> (a computer program has checked every step of the proof), <b>understood by experts</b> (reviewed and published) or <b>accepted by the Clay Institute</b>.\n\nFor anyone who wants to make sense of a headline like “problem solved”. Every statement gives its source and date.",
    noscript: "You do not need JavaScript to read this site. Without it, only small things are missing: the “status may be out of date” notice and the seal in the footer, and the moving pictures stay still images. All files and sources are fully there.",
    aktenSeite: { titel: "The case files", lead: "Seven problems, seven case files. Each with a photo from the scene, the four questions, the stamp for the current status and an audio episode.", offen: "Open files", zu: "Closed", zur: "Open the file", ki: "Scenes generated with AI (Google Gemini).", stand: (d) => `Checked on ${d}.` },
    register: "The seven Millennium Prize Problems", registerHinweis: (d) => `Checked on ${d}. Read the four questions separately: a machine can replay a proof that no human understands yet.`,
    akte: "File", rollen: [["The investigator", "asks the four questions and records what stays open."], ["The archivist", "backs every entry with a source and a date. No source, no entry."], ["The apprentice", "explains each file so that it takes two minutes to understand."]],
    fuss: "Beweislage.com is an independent lab and not a service of the Clay Mathematics Institute (“Beweislage” is German for “state of the evidence”). The files record who has claimed what and who has checked it. In the lab we work on the problems ourselves; whatever we find has to pass the same four questions. No cookies, no tracking, no account.",
    zurueck: "All case files", reiter: "The seven case files", blaettern: "Previous and next file", vor: "Next file", zurueckAkte: "Previous file", kurzname: { "birch-swinnerton-dyer": "Birch–Swinnerton-Dyer", "p-gegen-np": "P vs NP", "riemann": "Riemann", "navier-stokes": "Navier–Stokes", "yang-mills": "Yang–Mills", "hodge": "Hodge", "poincare": "Poincaré" }, kopf: (i, d) => `File ${i} of 7, checked on ${d}`,
    tonH: "Listen to the file", tonGrundEigen: "Read along: the background text for this episode, written by the office", tonLesenDe: "Read along: shortened transcript of the German episode (German)", tonHinweisEigen: (d, l) => `${l} minutes, two voices. Generated by AI (Gemini Notebook) on ${d} and checked by the office. The episode explains the problem; the file shows the status.`, tonHinweis: (d, l) => `${l} minutes, two voices, in German. Generated by AI (Gemini Notebook) on ${d} and checked by the office. The episode explains the problem; the file shows the status.`, tonKnapp: (d) => `Two voices, in German, generated on ${d}.`, tonLesen: "Read along (shortened transcript, German)", tonGrund: "Read along: the text the episode is based on (German)", tonKurz: (l) => `listen, ${l} min (German)`,
    hLehrling: "Epsilon explains", hAnspruch: "What exactly is claimed", hErmittler: "Inspector Quod asks", hArchiv: "Madame Folio's sources", hOffen: "Still unresolved", hVerlauf: "Timeline", hNeben: "Side files",
    hLabor: "From the lab", laborHinweis: "Our own lab results on a small side question. They go through the same questions as claims by others and do not change the stamp of this file.", laborGeprueft: "Checked", laborOffen: "Open", laborBelege: (e) => `Experiment ${e}, protocol and data`, laborStand: "As of",
    nebenHinweis: "Related news. It does not concern the problem itself and does not change the stamp.",
    am: "on", seit: "since", quelle: "Source", aussage: "Does the checked statement match the problem?", zettel: "Checked code proves only the statement written in the code. Whether that is the right statement is for humans to check.",
    alt: "This file has not been checked for more than 14 days. The status may be out of date.",
    regelnTitel: "Rules", regelnWorum: "The rules Beweislage.com works by: the four questions per problem, what counts as a source, and what is fixed before every computation of our own.", laborTitel: "Lab", laborBild: "In the back room of the office the old machine keeps computing when nobody is looking.", laborFundAlt: "From the lab: Counting six bits needs at least 13 gates, stamp claimed. Beweislage.com",
    labor: ["In the lab we work on the problems ourselves. The aim is set high: to find something nobody knew before, at best a contribution to a solution. The way there is small computing experiments. For each one it is fixed beforehand what is measured and what counts as a finding. A finding is a piece of evidence, not a proof, and has to pass the same four questions as any outside claim.\n\nSo far: 17 experiments fixed and one finding, at the stage “claimed”. The large computation S7 is paused. S10 (can S7 be done more cheaply?) is partly computed: part A is finished, part B is provisional.\n\nSince 3 Dec 2026, larger computations run through our own workflow on rented servers at Amazon Web Services in Stockholm. Every start is approved by hand, every server has a fixed limit on its running time and deletes itself afterwards, and the intermediate state is saved continuously. The scripts are public in the repository under labor/cloud.",
      [["P versus NP: counting six bits", "What is the smallest number of simple logic gates needed to count how many of six switches are on? All that had been published was: at most 16. Fixed and computed between 30 Nov and 3 Dec 2026 (experiments S3, S3K and S5). Result: finding. Stage “claimed”: twelve gates are not enough, so this count needs at least 13 gates.\n\nTwo different solvers reached the same result in S3. The control S3K ran without one of our self-derived rules, and each of the 447 partial answers has a machine proof that a separate program (drat-trim) confirmed.\n\nOn 3 Dec 2026, S5 computed the question again without any of our self-derived rules: again “not possible”, each of the 5,909 partial answers with a confirmed machine proof, and a separate evaluation found the tree of subquestions complete.\n\nStill open: nobody but us has checked it, and it rests on our formula posing the question correctly; that is tested only on known cases.\n\nThe preliminary experiments S1 and S2 recomputed the known values for three, four and five bits (5, 9 and 11 gates) and found no deviation.\n\nNext, S4 asked: are 13 gates enough? On 4 Dec 2026 the answer was “not possible”, so provisionally at least 14. Provisionally, because S4 still used our self-derived rules and no proof logs; the control for it is still to come.\n\nThis is a computed result, not a proof, and it does not settle P versus NP. The P versus NP file shows the status too. The pre-registration is in the rules; programs and logs are in the repository under labor/s1, labor/s2, labor/s3, labor/s3k, labor/s4 and labor/s5."],
       ["P versus NP: the smallest circuit", "How many gates does it take, at minimum, for each of the 65,536 rules with four inputs? Fixed and computed on 29 Nov 2026. Result: no finding. Seven gates are the most ever needed, and the distribution matches Donald Knuth’s table in every row (2,720 rules need seven gates). A second published table differs; our computation supports Knuth. Every circuit was recomputed by a separate program.\n\nThat fewer gates do not suffice is supported three ways: by two solvers, by an exhaustive search with a program of our own over about 5 billion circuits, and by 879 proof logs accepted by an independent checker.\n\nThis is a computed result, not a proof, and it says nothing about P versus NP. The pre-registration is in the rules; programs and logs are in the repository under labor/p1, labor/p3 and labor/p4."],
       ["Birch and Swinnerton-Dyer: a square number", "For every elliptic curve the conjecture predicts a number that must be a perfect square. Fixed and computed on 29 Nov 2026 for 22,902 curves we generated ourselves. Result: no finding. All 19,394 curves tested give a perfect square: almost always 1, the value 4 in 133 cases and 9 in 23. A control curve from the literature gives 4, as expected. The remaining 3,508 curves have rank 2 or more and, as fixed beforehand, were not tested. The key ingredient, the L-value, was confirmed independently by a second program of our own for all 7,759 curves of rank 0. This is evidence, not a proof."]]],
    nf: ["This page does not exist", "The address leads to no file.", "To the register"],
    pfad: { start: "index.html", akten: "index.html#akten", akte: (s) => `file/${s}.html`, regeln: "rules.html", labor: "lab.html", buero: "office.html", kassenbuch: "cash-book.html", chronik: "timeline.html", impressum: "legal-notice.html", datenschutz: "privacy.html", pre: "en/" },
    recht: ["Legal notice", "Privacy"],
  },
};

// Texte für „Was ist neu“, Kurzantwort und Maschinenlesbares. Die Einträge von „Was ist neu“ stehen in daten/neu.json.
export const X = {
  de: { neu: "Was ist neu", neuLead: "Die letzten Änderungen an den Akten und im Labor.", feed: "Feed abonnieren (Atom)", feedHinweis: "Ohne Konto, ohne Tracking.", feedTitel: "Beweislage.com: Was ist neu", feedUnter: "Änderungen an den Akten und im Labor von Beweislage.com, jede mit Datum.", kurz: "Kurz gesagt", kurzStempel: "Stempel", kurzBelege: "Belege stehen unten bei den vier Fragen.", seiten: "Seiten" },
  en: { neu: "What is new", neuLead: "The latest changes to the files and in the lab.", feed: "Subscribe to the feed (Atom)", feedHinweis: "No account, no tracking.", feedTitel: "Beweislage.com: what is new", feedUnter: "Changes to the case files and in the lab at Beweislage.com, each with a date.", kurz: "In short", kurzStempel: "Stamp", kurzBelege: "The sources are below, under the four questions.", seiten: "Pages" },
};
// Finanzierung der Rechenläufe (Labor-Seite). Bei neuem Stand: Datum und Status hier ändern, auch bei Ablehnung; Kassenbuch und „Was ist neu“ nachziehen.
export const FINANZ = {
  stand: "2026-12-21",
  de: { h: "Wie die Rechenläufe bezahlt werden", p: [
    "Die Rechenläufe in der Cloud wurden bisher aus dem AWS-Starterguthaben für neue Konten bezahlt (180 $, Einzelheiten im Kassenbuch). Es ist fast aufgebraucht.",
    "Am 09.12.2026 haben Beweislage und das Schwesterprojekt Burstdeck gemeinsam beim AWS Open Source Credits Program Rechenguthaben beantragt: 10 000 $ für 12 Monate, zu verwenden für Rechenläufe auf AWS. AWS hat den Eingang bestätigt. Am 21.12.2026 hat AWS den Antrag abgelehnt; einen Grund hat AWS nicht genannt. Eine erneute Bewerbung in einem späteren Zeitraum ist möglich.",
    "Die Rechenläufe ruhen deshalb vorerst. Der Antrag verwies auf offene Unterlagen, zum Beispiel das Protokoll von S10; sie bleiben unverändert, ebenso die bereits verbuchten Kosten im Kassenbuch. Dokumentiert wird weiter, wie es bei den Problemen steht, und neue Beweise werden eingetragen."], stand: (d) => `Stand ${d}: Antrag abgelehnt, Rechnen pausiert.` },
  en: { h: "How the computing runs are paid for", p: [
    "So far the computing runs in the cloud have been paid for from the AWS starter credit for new accounts (USD 180; details in the cash book). It is almost used up.",
    "On 9 Dec 2026 Beweislage and its sister project Burstdeck jointly applied to the AWS Open Source Credits Program for computing credit: USD 10,000 for 12 months, to be used for computing runs on AWS. AWS confirmed receipt. On 21 Dec 2026 AWS rejected the application; AWS gave no reason. Reapplying in a later cycle is possible.",
    "The computing runs are therefore on hold for now. The application pointed to open documents, for example the protocol of S10; they stay unchanged, as do the costs already booked in the cash book. Documentation of where the problems stand continues, and new evidence will be recorded."], stand: (d) => `As of ${d}: application rejected, computing paused.` },
};
export const neu = JSON.parse(readFileSync(join(wurzel, "daten", "neu.json"), "utf8")).sort((a, b) => b.datum.localeCompare(a.datum));
// Ziel eines Eintrags aus daten/neu.json: „akte/<name>“ oder der Schlüssel einer Seite („labor“, „regeln“ …).
export const neuZiel = (l, t) => (l.startsWith("akte/") ? t.pfad.akte(l.slice(5)) : t.pfad[l]);

export function stempel(a) {
  if (a.stufen[3].wert === "ja") return "anerkannt";
  if (a.stufen[0].wert === "ja") return "behauptet";
  return "offen";
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function datum(iso, lang) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(iso);
  if (!m) throw new Error("Datum unlesbar: " + iso);
  const [, j, mo, t] = m;
  if (t) return lang === "de" ? `${t}.${mo}.${j}` : `${Number(t)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1]} ${j}`;
  if (mo) return lang === "de" ? `${mo}/${j}` : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1]} ${j}`;
  return j;
}
const MON = { Januar: "January", Februar: "February", März: "March", Mai: "May", Juni: "June", Juli: "July", Oktober: "October", Dezember: "December" };
export function qdatum(d, lang) {
  if (lang === "de") return d;
  return d.replace("abgerufen", "retrieved").replace("geändert", "edited").replace("ergänzt", "updated").replace("überarbeitet", "revised").replace("Stand", "as of")
    .replace(/(\d{2})\.\/(\d{2})\.(\d{2})\.(\d{4})/, (_, a, b, m, j) => `${Number(a)}/${datum(`${j}-${m}-${b}`, "en")}`)
    .replace(/(\d{2})\.(\d{2})\.(\d{4})/g, (_, t, m, j) => datum(`${j}-${m}-${t}`, "en"))
    .replace(/Januar|Februar|März|Mai|Juni|Juli|Oktober|Dezember/g, (m) => MON[m]);
}
const wklasse = { ja: "ja", teil: "teil", autoren: "offen", arbeit: "offen", unbelegt: "offen", nein: "nein" };

function seite(t, { titel, tiefe, aktiv, gegen, inhalt, beschreibung, pfad, bild, ld = [], geaendert }) {
  beschreibung = String(beschreibung).split("\n\n")[0];
  const up = "../".repeat(tiefe);            // zur Wurzel der Sprache
  const root = up + (t.lang === "en" ? "../" : ""); // zur Wurzel der Seite
  const p = t.pfad;
  const nav = [[p.akten, t.nav[0], "akten"], [p.labor, t.nav[2], "labor"], [p.buero, t.nav[3], "buero"], [p.regeln, t.nav[1], "regeln"]]
    .map(([h, n, k]) => `<a href="${up}${h}"${k === aktiv ? ' aria-current="page"' : ""}>${n}</a>`).join("");
  const o = t.lang === "de" ? T.en : T.de;
  let kopf = "";
  if (pfad) {
    const hier = fest(p.pre + pfad), dort = fest(o.pfad.pre + gegen);
    const de = t.lang === "de" ? hier : dort, en = t.lang === "en" ? hier : dort;
    kopf = `<link rel="canonical" href="${hier}">\n<link rel="alternate" hreflang="de" href="${de}">\n<link rel="alternate" hreflang="en" href="${en}">\n<link rel="alternate" hreflang="x-default" href="${de}">\n`;
    // Vorschau beim Teilen (WhatsApp, LinkedIn, Telegram): Bild mit Adresse und den drei Figuren
    kopf += `<meta property="og:type" content="website"><meta property="og:site_name" content="Beweislage.com"><meta property="og:title" content="${esc(titel)}"><meta property="og:description" content="${esc(beschreibung || "")}"><meta property="og:url" content="${hier}">\n<meta property="og:image" content="${bild ? bild.url : BASIS + "/og.png"}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${bild ? esc(bild.alt) : t.lang === "de" ? "Beweislage.com: Was ist bewiesen, was nur behauptet? Inspektor Quod, Madame Folio und Epsilon." : "Beweislage.com: what is proven, what is only claimed? Inspector Quod, Madame Folio and Epsilon."}">\n`;
    kopf += `<link rel="alternate" type="application/atom+xml" href="${root}${t.pfad.pre}feed.xml" title="${esc(X[t.lang].feedTitel)}">\n`;
    // Maschinenlesbar: schema.org als reine Daten (kein Skript, wird nicht ausgeführt; die CSP berührt das nicht)
    const seitenLd = { "@context": "https://schema.org", "@type": "WebPage", url: hier, name: titel, description: beschreibung || undefined, inLanguage: t.lang, isPartOf: { "@type": "WebSite", name: "Beweislage.com", url: BASIS + "/" }, ...(geaendert ? { dateModified: geaendert } : {}) };
    for (const x of [seitenLd, ...ld]) kopf += `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>\n`;
    adressen.push({ hier, de, en });
  }
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(beschreibung)}">
${kopf}<link rel="icon" href="${root}favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="${root}favicon.ico" sizes="any"><link rel="apple-touch-icon" href="${root}apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="Beweislage"><meta name="theme-color" content="#0b1310">
<link rel="stylesheet" href="${root}stil.css">
<script src="${root}alt.js" defer></script>
<script src="${root}frisch.js" defer></script>
<script src="${root}dl360.js" data-domain="beweislage.com" data-ziel=".fuss" defer></script>
</head>
<body>
<a class="sprung" href="#inhalt">${t.sprung}</a>
<div class="rahmen">
<header class="kopf"><a class="marke" href="${up}${p.start}">Beweislage<span class="tld">.com</span></a><nav class="wege" aria-label="${t.lang === "de" ? "Hauptwege" : "Main"}">${nav}<a href="${root}${o.pfad.pre}${gegen}" lang="${o.lang}" hreflang="${o.lang}">${t.andere}</a></nav></header>
<noscript><p class="ohnejs">${t.noscript}</p></noscript>
<main id="inhalt">
${inhalt}
</main>
<footer class="fuss"><p>${t.fuss}</p><p><a href="${up}${p.impressum}">${t.recht[0]}</a> <a href="${up}${p.datenschutz}">${t.recht[1]}</a></p></footer>
</div>
</body>
</html>
`;
}

// Das Büro als Comic-Streifen: drei Bilder, Texte als HTML (übersetzbar, vorlesbar). Die Zahl der geschlossenen Akten kommt aus den Daten.
const BUERO = {
  de: { h: "Das Büro", weiter: "Die Geschichte des Büros lesen", zahl: ["Keine", "Eine", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben"], akten: (n, z) => `Sieben Akten. ${z[n]} ${n === 1 ? "ist" : "sind"} geschlossen.`, in: "In jeder Akte:",
    p: [["inspektor", "Ein Mann mit kantigem Gesicht und weißer Strähne im Haar sitzt nachts im Büro, hinter ihm ein Fenster mit Jalousie und die Stadt.", ["Büro Beweislage.", "Kurz nach Mitternacht."], null, "Inspektor Quod", "Der Ermittler", "Inspektor Quod fragt", "die vier Fragen und der Stempel."],
        ["folio", "Eine Frau mit Bob, runder Brille und Bleistift hinterm Ohr hält eine Akte, hinter ihr ein Regal voller Akten.", ["Das Archiv.", "Hier findet Madame Folio alles."], "„Ohne Beleg kein Eintrag.“", "Madame Folio", "Die Archivarin", "Madame Folio belegt", "jede Quelle mit Datum."],
        ["epsilon", "Ein Junge mit Mütze, rotem Schal und Lupe steht vor einer Tafel mit Formeln und Fragezeichen.", ["Der Lehrling heißt Epsilon.", "Er fragt, bis er es versteht."], "„Und das erklär ich in zwei Minuten.“", "Epsilon", "Der Lehrling", "Epsilon erklärt", "ganz oben und ohne Formeln."]] },
  en: { h: "The office", weiter: "Read the story of the office", zahl: ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven"], akten: (n, z) => `Seven files. ${z[n]} ${n === 1 ? "is" : "are"} closed.`, in: "In every file:",
    p: [["inspektor", "A man with an angular face and a white streak in his hair sits in the office at night; behind him a window with blinds and the city.", ["The Beweislage office.", "Just after midnight."], null, "Inspector Quod", "The investigator", "Inspector Quod asks", "the four questions and the stamp."],
        ["folio", "A woman with a bob, round glasses and a pencil behind her ear holds a file; behind her a shelf full of files.", ["The archive.", "Madame Folio finds everything here."], "“No source, no entry.”", "Madame Folio", "The archivist", "Madame Folio's sources", "every source with its date."],
        ["epsilon", "A boy with a cap, a red scarf and a magnifying glass stands in front of a blackboard with formulas and question marks.", ["The apprentice is called Epsilon.", "He asks until he understands."], "“And I'll explain that in two minutes.”", "Epsilon", "The apprentice", "Epsilon explains", "right at the top, without formulas."]] },
};
function streifen(t) {
  const b = BUERO[t.lang]; const zu = akten.filter((a) => stempel(a) === "anerkannt").length; const pre = t.lang === "en" ? "../" : "";
  return `<section class="streifen" aria-labelledby="bh"><h2 id="bh" class="vh">${b.h}</h2><ol class="panels">${b.p.map(([bild, alt, oben, unten, name, rolle, wo, was]) =>
    `<li><figure><img src="${pre}bilder/${bild}.svg" width="808" height="588" alt="${esc(alt)}"><figcaption><span class="kasten oben">${oben.join("<br>")}</span><span class="kasten unten">${unten || b.akten(zu, b.zahl)}</span></figcaption></figure><h3>${name}</h3><p class="rolle">${rolle}</p><p class="wo">${b.in} <b>${wo}</b>, ${was}</p></li>`).join("")}</ol><p class="weiter"><a href="${t.pfad.buero}">${b.weiter}</a></p></section>`;
}

// Die Geschichte des Büros. Die Figuren sind erfunden und so gekennzeichnet; Tatsachen stehen nur in den Akten.
const GESCHICHTE = {
  de: { titel: "Das Büro", lead: "Eine kurze Geschichte darüber, wer hier arbeitet und warum.",
    szenen: (akten) => [
      ["inspektor", "Kurz nach Mitternacht", [`Im Büro Beweislage brennt noch Licht. Auf dem Tisch liegen sieben Fragen der Mathematik. ${akten} Die anderen warten.`,
        "Immer wieder klopft jemand an und sagt: Ich habe es gelöst. Der Inspektor hört zu. Dann stellt er vier Fragen, immer dieselben. Wer behauptet es? Hat eine Maschine nachgerechnet? Haben Fachleute es verstanden? Hat das Clay-Institut entschieden?",
        "Er zählt die Antworten nie zusammen. Vier Fragen, vier Antworten, jede für sich."]],
      ["inspektor", "Warum er Quod heißt", ["Seinen richtigen Namen kennt keiner. Epsilon hat ihn einmal danach gefragt. „Quod“, hat er gesagt. „Das reicht.“",
        "Epsilon hat nachgeschlagen. <i lang=\"la\">Quod erat demonstrandum</i> heißt: was zu beweisen war. Mit diesen Worten endet traditionell ein Beweis. Der Inspektor trägt also das Ende im Namen und wartet auf den Rest.",
        "Am Revers trägt er ein kleines Quadrat, nur den Umriss. In vielen Büchern steht ein schwarzes Quadrat dort, wo ein Beweis fertig ist. Seines malt er erst aus, wenn das Büro selbst einen Fall schließt. Die eine geschlossene Akte war schon erledigt, bevor er hier anfing."]],
      ["folio", "Madame Folio glaubt niemandem", ["Das Archiv ist ihr Reich. Jede Angabe bekommt bei ihr eine Quelle und ein Datum, auch wenn sie vom Inspektor kommt.",
        "Was sie nicht belegen kann, schreibt sie nicht auf. Dann bleibt eine Lücke, und die Lücke bekommt ein Schild: nicht belegt. Eine Lücke ist ihr lieber als eine Schätzung.",
        "Es heißt, sie führe auch eine Akte über den Inspektor. Gesehen hat sie noch niemand."]],
      ["epsilon", "Epsilon fragt nach", ["Epsilon ist der Lehrling. In der Mathematik steht sein Name für etwas sehr Kleines, das trotzdem zählt.",
        "Er fragt so lange, bis er es versteht. Dann erklärt er es in zwei Minuten und ohne Formeln. Madame Folio sagt: Wer es nicht in zwei Minuten erklären kann, hat es noch nicht verstanden.",
        "In jeder Akte hat er deshalb das erste Wort."]],
    ],
    schluss: ["So arbeitet das Büro", "In den Akten fragt der Inspektor, Madame Folio belegt, Epsilon erklärt. Ob ein fremder Beweis stimmt, entscheiden die drei dort nicht. Sie halten fest, wer was geprüft hat.</p><p>Hinten im Büro gibt es noch einen Raum, das Labor. Dort rechnen sie selbst, in kleinen Schritten, und schreiben vorher auf, was als Fund zählen würde. Meistens steht danach im Logbuch: kein Fund. Der Inspektor sagt, das sei kein Grund aufzuhören.</p><p>Einmal stand dort etwas anderes: ein kleiner Fund zu sechs Schaltern. Da klopften sie an die eigene Tür und stellten sich dieselben vier Fragen. Der Stempel lautet „behauptet“, wie bei allen anderen auch."],
    hinweis: "Das Büro und seine drei Figuren sind erfunden. Was in den Akten steht, ist belegt; wo ein Beleg fehlt, steht das dabei.", zu: "Zu den Akten" },
  en: { titel: "The office", lead: "A short story about who works here, and why.",
    szenen: (akten) => [
      ["inspektor", "Just after midnight", [`The light is still on in the Beweislage office. Seven questions in mathematics lie on the desk. ${akten} The others are waiting.`,
        "Again and again someone knocks and says: I have solved it. The Inspector listens. Then he asks four questions, always the same. Who claims it? Has a machine replayed the proof? Have experts understood it? Has the Clay Institute decided?",
        "He never adds the answers up. Four questions, four answers, each on its own."]],
      ["inspektor", "Why he is called Quod", ["Nobody knows his real name. Epsilon once asked him. “Quod,” he said. “That will do.”",
        "Epsilon looked it up. <i lang=\"la\">Quod erat demonstrandum</i> means: which was to be proved. Traditionally, a proof ends with these words. So the Inspector carries the ending in his name and waits for the rest.",
        "On his lapel he wears a small square, just the outline. In many books a black square marks the place where a proof is finished. He will fill his in only when the office itself closes a case. The one closed file was settled before he started here."]],
      ["folio", "Madame Folio believes no one", ["The archive is her realm. With her, every entry gets a source and a date, even when it comes from the Inspector.",
        "What she cannot back up, she does not write down. That leaves a gap, and the gap gets a label: not sourced. She prefers a gap to a guess.",
        "They say she also keeps a file on the Inspector. Nobody has ever seen it."]],
      ["epsilon", "Epsilon keeps asking", ["Epsilon is the apprentice. In mathematics his name stands for something very small that still counts.",
        "He asks until he understands. Then he explains it in two minutes, without formulas. Madame Folio says: if you cannot explain it in two minutes, you have not understood it yet.",
        "That is why he has the first word in every file."]],
    ],
    schluss: ["How the office works", "In the files the Inspector asks, Madame Folio provides the sources, Epsilon explains. There, the three do not decide whether someone else’s proof is right. They record who has checked what.</p><p>At the back of the office there is one more room, the lab. There they do the computing themselves, in small steps, and write down beforehand what would count as a finding. Most of the time the log then says: no finding. The Inspector says that is no reason to stop.</p><p>Once it said something else: a small finding about six switches. So they knocked on their own door and asked themselves the same four questions. The stamp reads “claimed”, just as it would for anyone else."],
    hinweis: "The office and its three characters are invented. What the files say is sourced; where a source is missing, the file says so.", zu: "To the files" },
};
function buero(t) {
  const g = GESCHICHTE[t.lang], b = BUERO[t.lang]; const zu = akten.filter((a) => stempel(a) === "anerkannt").length; const pre = t.lang === "en" ? "../" : "";
  const alt = Object.fromEntries(b.p.map((x) => [x[0], x[1]]));
  const szenen = g.szenen(b.akten(zu, b.zahl)).map(([bild, h, abs], i) => `<section class="szene${i % 2 ? " rechts" : ""}"><figure><img src="${pre}bilder/${i === 1 ? "kopf-" : ""}${bild}.svg" width="${i === 1 ? 340 : 808}" height="${i === 1 ? 340 : 588}" alt="${i === 1 ? "" : esc(alt[bild])}"${i ? ' loading="lazy"' : ""}></figure><div><h2>${h}</h2>${abs.map((x) => `<p>${x}</p>`).join("")}</div></section>`).join("\n");
  const inhalt = `<article class="geschichte"><h1 class="frage">${g.titel}</h1><p class="unter">${g.lead}</p>
${szenen}
<section class="schluss"><h2>${g.schluss[0]}</h2><p>${g.schluss[1]}</p><p class="erfunden">${g.hinweis}</p><p class="weiter"><a href="${t.pfad.start}">${g.zu}</a></p></section></article>`;
  return seite(t, { titel: `${g.titel} – Beweislage.com`, tiefe: 0, aktiv: "buero", gegen: (t.lang === "de" ? T.en : T.de).pfad.buero, inhalt, beschreibung: g.lead, pfad: t.pfad.buero });
}

function neuBlock(t) {
  const x = X[t.lang];
  const li = neu.slice(0, 5).map((e) => `<li><time datetime="${e.datum}">${datum(e.datum, t.lang)}</time><a href="${neuZiel(e.link, t)}">${esc(e.titel[t.lang])}</a><span>${esc(e.satz[t.lang])}</span></li>`).join("");
  return `<section class="neu" aria-labelledby="neu-h"><h2 id="neu-h">${x.neu}</h2><p class="klein">${x.neuLead}</p><ul>${li}</ul><p class="feedlink"><a href="${t.pfad.chronik}"><b>${t.chronik.alle}</b></a></p><p class="feedlink"><a href="feed.xml" type="application/atom+xml">${x.feed}</a> · ${x.feedHinweis}</p></section>`;
}

// Die Lage auf einen Blick: sieben Probleme, vier Antworten, ein Stempel. Alles aus den Daten.
function legende(t) {
  return `<dl class="legende">${t.legende.map(([wort, art, sinn]) => `<div><dt class="w ${art}">${wort}</dt><dd>${sinn}</dd></div>`).join("")}</dl>`;
}
function lage(t) {
  const l = t.lage;
  const zeile = (a) => {
    const st = stempel(a), marke = (k) => `<span class="stempel ${st}${k}">${t.stempel[st]}</span>`;
    return `<tr><th scope="row" class="akte"><span class="name"><a href="${t.pfad.akte(a.slug)}">${a.titel[t.lang]}</a>${marke(" mobil-st")}</span></th>${a.stufen.map((s, k) => `<td data-f="${t.fragenKurz[k]}"><span class="w ${wklasse[s.wert]}">${t.wert[s.wert]}</span>${s.datum ? `<span class="dat">${datum(s.datum, t.lang)}</span>` : ""}</td>`).join("")}<td class="st">${marke("")}</td></tr>`;
  };
  return `<section class="blatt lage" aria-labelledby="lage-h" data-geprueft="${geprueft}"><h2 id="lage-h">${l.h}</h2><p class="hinweis">${t.registerHinweis(datum(geprueft, t.lang))}</p><p class="veraltet" hidden>${t.alt}</p>
<table class="register"><thead><tr><th scope="col">${l.problem}</th>${t.fragenKurz.map((f) => `<th scope="col">${f}</th>`).join("")}<th scope="col" class="st">${l.stand}</th></tr></thead><tbody>
${akten.map(zeile).join("\n")}
</tbody></table>
<details class="woerter"><summary>${l.woerter}</summary>${legende(t)}</details></section>`;
}

// Schlagzeilen einordnen: Sätze, wie sie in der Zeitung stehen könnten (erfunden), darunter Stempel und Stand aus den Daten.
function schlagzeilen(t) {
  const x = t.schlagzeilen;
  const eine = ([slug, satz, stimmt, fehlt]) => {
    const a = akten.find((b) => b.slug === slug), st = stempel(a);
    return `<details><summary><span class="satz">${satz}</span></summary><div class="urteil"><span class="stempel ${st}">${t.stempel[st]}</span><p><b>${x.stimmt}:</b> ${stimmt}</p><p><b>${x.fehlt}:</b> ${fehlt}</p><p><a href="${t.pfad.akte(slug)}">${x.zur}: ${a.titel[t.lang]}</a></p></div></details>`;
  };
  return `<section class="schlagzeilen" aria-labelledby="sz-h"><h2 id="sz-h">${x.h}</h2><p class="klein">${x.lead}</p>${x.liste.map(eine).join("\n")}</section>`;
}

// Die Chronik aller Akten (bau/chronik.mjs): roter Faden als Bild, darunter jeder Eintrag mit Akte.
function chronik(t) {
  const c = t.chronik, alle = ereignisse(), tag = (d) => datum(d, t.lang), genau = alle.filter((e) => e.datum >= "2026-09"), davor = alle.filter((e) => e.datum < "2026-09");
  const monat = (m) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(t.lang === "de" ? "de-DE" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const liste = (es) => `<ol class="tage">${[...new Set(es.map((e) => e.datum))].map((d) => `<li id="t-${d}"><time datetime="${d}">${tag(d)}</time><ul>${es.filter((e) => e.datum === d).map((e) => `<li${e.eigen ? ' class="eigen"' : ""}><a href="${t.pfad.akte(e.slug)}">${t.kurzname[e.slug]}</a> ${e[t.lang]}</li>`).join("")}</ul></li>`).join("")}</ol>`;
  const monate = [...new Set(genau.map((e) => e.datum.slice(0, 7)))];
  const inhalt = `<article class="blatt text chronik"><h1>${c.h}</h1><p>${c.lead}</p>
<div class="wand">${bild(t, true, geprueft, tag)}${bild(t, false, geprueft, tag)}</div>
<ol class="spuren">${akten.map((a) => `<li><a href="${t.pfad.akte(a.slug)}">${t.kurzname[a.slug]}</a></li>`).join("")}</ol>
<p class="klein">${c.zeichen} ${c.stand(alle.length, tag(geprueft))}</p>
${monate.map((m) => `<h2>${monat(m)}</h2>${liste(genau.filter((e) => e.datum.startsWith(m)))}`).join("\n")}
<h2>${c.davor}</h2>${liste(davor)}</article>`;
  return seite(t, { titel: `${c.h} – Beweislage.com`, tiefe: 0, aktiv: "", gegen: (t.lang === "de" ? T.en : T.de).pfad.chronik, inhalt, beschreibung: c.lead, pfad: t.pfad.chronik, geaendert: geprueft });
}

function start(t) {
  const inhalt = `<h1 class="frage">${t.frage}</h1>
<p class="unter">${t.unter}</p>
${lage(t)}
<p class="laie">${t.laie}</p>
${schlagzeilen(t)}
${streifen(t)}
${wand(t)}
${laborstand(t, true)}
${neuBlock(t)}
`;
  return seite(t, { titel: t.titel, tiefe: 0, aktiv: "akten", gegen: (t.lang === "de" ? T.en : T.de).pfad.start, inhalt, beschreibung: t.unter, pfad: t.pfad.start, geaendert: geprueft,
    ld: [{ "@context": "https://schema.org", "@type": "WebSite", name: "Beweislage.com", url: BASIS + "/", description: t.unter, inLanguage: ["de", "en"], publisher: { "@type": "Organization", name: "Dreier Labs", url: "https://dreierlabs.com" } }] });
}

function qlink(id, t) { const q = quellen[id]; return `<a href="${esc(q.url)}" rel="noopener noreferrer">${esc((t.lang === "en" && q.name_en) || q.name)}</a>`; }

// Kurzform einer Quelle für die Zeile unter jeder Antwort: Herausgeber oder erster Name. Der volle Titel steht in Madame Folios Liste.
export function qkurz(q, lang) {
  const name = (lang === "en" && q.name_en) || q.name, vorn = name.split(": ")[0], teile = vorn.split(", ");
  if (teile.length > 1 && name.includes(": ") && /^\p{Lu}/u.test(teile[0]) && /^\p{Lu}\. |^\p{Lu}\p{Ll}+$/u.test(teile[1])) return teile.length === 2 ? teile.join(lang === "de" ? " und " : " and ") : `${teile[0]} ${lang === "de" ? "u. a." : "et al."}`;
  return teile[0];
}
function belege(q, ids, t) {
  return `<span class="quelle">${t.quelle}: ${q.map((id) => { const x = quellen[id], n = ids.indexOf(id) + 1; return `<a href="${esc(x.url)}" rel="noopener noreferrer" title="${esc((t.lang === "en" && x.name_en) || x.name)}">${esc(qkurz(x, t.lang))}\u00A0<b>${n}</b></a>`; }).join("\u00A0· ")}</span>`;
}

// Tonaufnahmen je Akte: Datei in bau/statisch/ton/, Mitschrift in bau/.
const TON = {
  riemann: { datei: "riemann-kurz.m4a", minuten: 5, datum: "2026-11-30", text: "ton-riemann.txt", art: "mitschrift", en: { datei: "en/riemann.m4a", minuten: 4, datum: "2026-12-02", text: "ton-riemann-en.txt" } },
  "navier-stokes": { datei: "navier-stokes.m4a", minuten: 5, datum: "2026-11-30", text: "ton-navier-stokes.txt", en: { datei: "en/navier-stokes.m4a", minuten: 6, datum: "2026-12-02", text: "ton-navier-stokes-en.txt" } },
  "yang-mills": { datei: "yang-mills.m4a", minuten: 7, datum: "2026-11-30", text: "ton-yang-mills.txt", en: { datei: "en/yang-mills.m4a", minuten: 5, datum: "2026-12-02", text: "ton-yang-mills-en.txt" } },
  "p-gegen-np": { datei: "p-gegen-np.m4a", minuten: 4, datum: "2026-11-30", text: "ton-p-gegen-np.txt", en: { datei: "en/p-gegen-np.m4a", minuten: 6, datum: "2026-12-02", text: "ton-p-gegen-np-en.txt" } },
  "birch-swinnerton-dyer": { datei: "birch-swinnerton-dyer.m4a", minuten: 7, datum: "2026-11-30", text: "ton-birch-swinnerton-dyer.txt", en: { datei: "en/birch-swinnerton-dyer.m4a", minuten: 5, datum: "2026-12-02", text: "ton-birch-swinnerton-dyer-en.txt" } },
  hodge: { datei: "hodge.m4a", minuten: 5, datum: "2026-11-30", text: "ton-hodge.txt", en: { datei: "en/hodge.m4a", minuten: 5, datum: "2026-12-02", text: "ton-hodge-en.txt" } },
  poincare: { datei: "poincare.m4a", minuten: 5, datum: "2026-11-30", text: "ton-poincare.txt", en: { datei: "en/poincare.m4a", minuten: 6, datum: "2026-12-02", text: "ton-poincare-en.txt" } },
};
function ton(a, t, wurzelpfad, kopf) {
  const x = TON[a.slug]; if (!x) return "";
  // Englische Seiten: eigene englische Folge, falls vorhanden; sonst die deutsche.
  const y = t.lang === "en" && x.en ? x.en : x;
  const abs = readFileSync(join(wurzel, "bau", (y !== x && y.text) || x.text), "utf8").trim().split(/\n\s*\n/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  return `<section class="ton" id="${kopf ? `ton-${a.slug}` : "ton"}" aria-labelledby="${kopf ? `ton-h-${a.slug}` : "ton-h"}"><h2 id="${kopf ? `ton-h-${a.slug}` : "ton-h"}">${kopf || t.tonH}</h2>
<audio controls preload="none" src="${wurzelpfad}ton/${y.datei}"></audio>
<p class="klein">${kopf ? t.tonKnapp(datum(y.datum, t.lang)) : (y === x ? t.tonHinweis : t.tonHinweisEigen)(datum(y.datum, t.lang), y.minuten)}</p>
<details class="lesen"><summary>${y !== x && y.text ? t.tonGrundEigen : y !== x ? (x.art === "mitschrift" ? t.tonLesenDe : t.tonGrund) : x.art === "mitschrift" ? t.tonLesen : t.tonGrund}</summary><div lang="${y !== x && y.text ? "en" : "de"}">${abs}</div></details>${kopf ? `<p class="zur"><a href="${t.pfad.akte(a.slug)}">${t.hoeren.zur}: ${a.titel[t.lang]}</a></p>` : ""}</section>`;
}
// Fotowand auf der Startseite: alle Akten als Fotos an der Pinnwand, offene zuerst, geschlossene darunter.
function wand(t) {
  const s = t.aktenSeite;
  const karte = (a) => {
    const st = stempel(a), x = TATORT[a.slug], bw = `${t.lang === "en" ? "../" : ""}bilder/tatort/${a.slug}`;
    return `<li><a class="karte" href="${t.pfad.akte(a.slug)}"><span class="foto"><img src="${bw}.jpg" srcset="${bw}-550.webp 550w, ${bw}.webp 1100w" sizes="(max-width:640px) calc(100vw - 52px), (max-width:1000px) 46vw, 325px" width="1100" height="579" alt="" loading="lazy" decoding="async"></span><span class="nr">${t.akte} ${akten.indexOf(a) + 1}<span class="stempel ${st}">${t.stempel[st]}</span></span><span class="titel">${a.titel[t.lang]}</span><span class="kurz">${a.kurz[t.lang]}</span>${x ? `<span class="zeile">${x[t.lang]}</span>` : ""}${a.labor ? `<span class="fundzeile">${t.lang === "de" ? "Eigener Fund im Labor" : "Own finding in the lab"}: ${a.labor[0].titel[t.lang]}</span>` : ""}${TON[a.slug] ? `<span class="hoerbar">${t.lang === "de" ? `Auch zum Anhören, ${TON[a.slug].minuten} Min.` : TON[a.slug].en ? `Also as audio, ${TON[a.slug].en.minuten} min` : `Also as audio, ${TON[a.slug].minuten} min (German)`}</span>` : ""}<span class="mehr">${s.zur}</span></a></li>`;
  };
  const offen = akten.filter((a) => stempel(a) !== "anerkannt"), zu = akten.filter((a) => stempel(a) === "anerkannt");
  return `<section class="aktenwand" id="akten" aria-labelledby="akten-h" data-geprueft="${geprueft}"><h2 id="akten-h" class="wandtitel">${t.register}</h2><p class="unter">${s.lead} ${s.stand(datum(geprueft, t.lang))}</p><p class="veraltet" hidden>${t.alt}</p>
<h3>${s.offen}</h3><ul class="karten">${offen.map(karte).join("\n")}</ul>
${zu.length ? `<h3>${s.zu}</h3><ul class="karten">${zu.map(karte).join("\n")}</ul>` : ""}
<p class="klein">${s.ki}</p></section>`;
}

// Tatortfoto je Akte: Ausschnitt aus dem Motiv der Vorschaubilder (mit Google Gemini erzeugt) und eine Zeile dazu.
const TATORT = {
 "riemann": {
  "de": "Alle Nadeln auf einer Linie. Bisher lag keine daneben.",
  "en": "Every pin on one line. So far none has missed."
 },
 "navier-stokes": {
  "de": "Ein Strudel auf dem Tisch. Ob er je unendlich wild werden kann, weiß niemand.",
  "en": "A swirl on the desk. Whether it can ever turn infinitely wild, nobody knows."
 },
 "yang-mills": {
  "de": "Ein Feld, mitten darin eine dunkle Lücke. Warum es sie gibt, ist unbewiesen.",
  "en": "A field with a dark gap in the middle. Why the gap exists is unproven."
 },
 "p-gegen-np": {
  "de": "Den Knoten zu lösen ist schwer, den Schlüssel zu prüfen leicht.",
  "en": "Untangling the knot is hard; checking the key is easy."
 },
 "birch-swinnerton-dyer": {
  "de": "Eine Kurve aus Faden, Nadeln auf ihren Punkten. Wie viele es gibt, soll eine einzige Zahl verraten.",
  "en": "A curve of thread, pins on its points. A single number is supposed to tell how many there are."
 },
 "hodge": {
  "de": "Ein Drahtgestell und sein Schatten. Welche Schatten sich so bauen lassen, ist offen.",
  "en": "A wire frame and its shadow. Which shadows can be built this way is open."
 },
 "poincare": {
  "de": "Das Gummiband ist von der Kugel gerutscht. Der Fall ist geschlossen.",
  "en": "The rubber band has slipped off the sphere. Case closed."
 }
};
function tatort(a, t, wurzelpfad) {
  const x = TATORT[a.slug];
  if (!x) return "";
  const ki = t.lang === "de" ? "Motiv mit KI erzeugt" : "Scene generated with AI";
  // Mit Film: stummes Bewegtbild in Schleife; startet erst per Skript und nur ohne "Bewegung reduzieren" (alt.js).
  const bild = existsSync(join(wurzel, "bau", "statisch", "film", `${a.slug}.mp4`))
    ? `<video class="lebend" width="880" height="464" muted loop playsinline preload="none" poster="${wurzelpfad}bilder/tatort/${a.slug}-standbild.jpg" aria-hidden="true"><source src="${wurzelpfad}film/${a.slug}.mp4" type="video/mp4"></video>`
    : `<img src="${wurzelpfad}bilder/tatort/${a.slug}.jpg" width="1100" height="579" alt="" decoding="async">`;
  return `<figure class="tatort">${bild}<figcaption>${x[t.lang]} <span>${ki}</span></figcaption></figure>`;
}
// Kurzantwort oben in der Akte: Frage und Antwort aus daten/antworten.mjs, Stempel und Datum aus den Daten.
function kurzantwort(a, t, st) {
  const x = X[t.lang], k = antworten[a.slug];
  return `<section class="kurzantwort" aria-labelledby="kurz-h"><p class="kl" id="kurz-h">${x.kurz}</p><h2>${esc(k.frage[t.lang])}</h2><p class="satz">${esc(k.text[t.lang])}</p><p class="klein">${x.kurzStempel}: <b>${t.stempel[st]}</b> · ${t.aktenSeite.stand(datum(a.geprueft || geprueft, t.lang))} ${x.kurzBelege}</p></section>`;
}
// Verlauf: das Neueste zuerst, die vier jüngsten Einträge offen, ältere zum Aufklappen.
function verlauf(a, t) {
  const zeilen = [...a.verlauf].reverse().map(([d, de, en]) => `<li><time datetime="${d}">${datum(d, t.lang)}</time><span>${t.lang === "de" ? de : en}</span></li>`);
  const n = zeilen.length > 5 ? 4 : zeilen.length, liste = (z) => `<ul class="verlauf">${z.join("")}</ul>`;
  return liste(zeilen.slice(0, n)) + (n < zeilen.length ? `<details class="woerter"><summary>${t.lage.aelter(zeilen.length - n)}</summary>${liste(zeilen.slice(n))}</details>` : "");
}
function akte(a, i, t) {
  const o = t.lang === "de" ? T.en : T.de;
  const st = stempel(a);
  const wurzelpfad = t.lang === "en" ? "../../" : "../";
  const ids = [...new Set([...a.stufen.flatMap((s) => s.q), ...(a.neben || []).flatMap((n) => n.q)])];
  const rang = { primaer: 0, fach: 1, sekundaer: 2 };
  ids.sort((x, y) => rang[quellen[x].art] - rang[quellen[y].art]);
  const stufen = a.stufen.map((s, k) => {
    const wann = s.datum ? ` ${/^\d{4}$/.test(s.datum) ? t.seit : t.am} ${datum(s.datum, t.lang)}` : "";
    const aus = s.aussage ? `<p class="aussage">${t.aussage} <span class="w ${wklasse[s.aussage]}">${t.wert[s.aussage]}</span></p>` : "";
    return `<div class="stufe" id="frage-${k + 1}"><h3>${t.fragen[k]}</h3><span class="w ${wklasse[s.wert]}">${t.wert[s.wert]}${wann}</span><p>${s[t.lang]} ${belege(s.q, ids, t)}</p>${aus}</div>`;
  }).join("\n");
  const zeugen = ids.map((id, n) => { const q = quellen[id]; return `<li><i>${n + 1}</i><b>${qlink(id, t)}</b><span><span class="art${q.art === "primaer" ? " erste" : ""}">${t.art[q.art]}.</span> ${esc(qdatum(q.datum, t.lang))}</span></li>`; }).join("\n");
  const labor = a.labor ? `<section class="laborfund" aria-labelledby="lab-h"><h2 id="lab-h">${t.hLabor}</h2><p class="klein">${t.laborHinweis}</p>${a.labor.map((e) => `<div class="fund"><span class="stempel ${e.stempel}">${t.stempel[e.stempel]}</span><h3>${e.titel[t.lang]}</h3><p>${e.text[t.lang]}</p><p><b>${t.laborGeprueft}:</b> ${e.geprueft[t.lang]}</p><p><b>${t.laborOffen}:</b> ${e.offen[t.lang]}</p><p class="klein">${t.laborStand} ${datum(e.datum, t.lang)} · <a href="https://github.com/maxim91136/beweislage/blob/main/${e.protokoll}">${t.laborBelege(e.experiment)}</a> · <a href="../${t.pfad.labor}">${t.nav[2]}</a></p></div>`).join("")}</section>` : "";
  const neben = a.neben ? `<h2>${t.hNeben}</h2><p class="klein">${t.nebenHinweis}</p><ul class="neben">${a.neben.map((n) => `<li>${n[t.lang]} ${belege(n.q, ids, t)}</li>`).join("")}</ul>` : "";
  const zettel = a.stufen[1].wert === "ja" || a.stufen[1].wert === "autoren" ? `<p class="zettel">${t.zettel}</p>` : "";
  const reiter = `<nav class="reiter" aria-label="${t.reiter}"><a class="alle" href="../${t.pfad.akten}">${t.zurueck}</a><ol>${akten.map((b, k) => b === a ? `<li><span aria-current="page"><b>${k + 1}</b> ${t.kurzname[b.slug]}</span></li>` : `<li><a href="${b.slug}.html"><b>${k + 1}</b> ${t.kurzname[b.slug]}</a></li>`).join("")}</ol></nav>`;
  const vorher = akten[i - 1], nachher = akten[i + 1];
  const blaettern = `<nav class="blaettern" aria-label="${t.blaettern}">${vorher ? `<a class="zur" rel="prev" href="${vorher.slug}.html"><span>${t.zurueckAkte}</span>${vorher.titel[t.lang]}</a>` : "<span></span>"}${nachher ? `<a class="vor" rel="next" href="${nachher.slug}.html"><span>${t.vor}</span>${nachher.titel[t.lang]}</a>` : `<a class="vor" href="../${t.pfad.akten}"><span>${t.zurueck}</span>${t.reiter}</a>`}</nav>`;
  const inhalt = `${reiter}
<article class="blatt akte-blatt" data-geprueft="${a.geprueft || geprueft}"><header class="akte-kopf"><div><p>${t.kopf(i + 1, datum(a.geprueft || geprueft, t.lang))}</p><h1>${a.titel[t.lang]}</h1><p>${a.herkunft[t.lang]}</p></div><span class="stempel gross ${st}">${t.stempel[st]}</span></header>
${kurzantwort(a, t, st)}
<nav class="vier" aria-label="${t.lage.streifen}"><ol>${a.stufen.map((s, k) => `<li><a href="#frage-${k + 1}"><span>${t.fragenKurz[k]}</span> <b class="w ${wklasse[s.wert]}">${t.wert[s.wert]}</b></a></li>`).join("")}</ol></nav>
<p class="veraltet" hidden>${t.alt}</p>
${tatort(a, t, wurzelpfad)}
${ton(a, t, wurzelpfad)}
<div class="spalten"><div>
<h2 class="mit"><img src="${wurzelpfad}bilder/kopf-epsilon.svg" width="54" height="54" alt="">${t.hLehrling}</h2><p class="einfach">${a.lehrling[t.lang]}</p>
<h2>${t.hAnspruch}</h2><p class="anspruch">${a.anspruch[t.lang]}</p>
<h2 class="mit"><img src="${wurzelpfad}bilder/kopf-inspektor.svg" width="54" height="54" alt="">${t.hErmittler}</h2>
${stufen}
<details class="woerter"><summary>${t.lage.woerter}</summary>${legende(t)}<p class="klein">${t.lage.lean}</p></details>
${labor}
${neben}
</div><aside>
<h2 class="mit"><img src="${wurzelpfad}bilder/kopf-folio.svg" width="54" height="54" alt="">${t.hArchiv}</h2><ol class="zeugen">
${zeugen}
</ol>
<h2>${t.hOffen}</h2><ul class="unklar">${a.offen[t.lang].map((x) => `<li>${x}</li>`).join("")}</ul>
<h2>${t.hVerlauf}</h2>${verlauf(a, t)}
${zettel}
</aside></div></article>
${blaettern}`;
  return seite(t, { titel: `${a.titel[t.lang]} – Beweislage.com`, tiefe: 1, aktiv: "", gegen: o.pfad.akte(a.slug), inhalt, beschreibung: a.lehrling[t.lang], pfad: t.pfad.akte(a.slug), geaendert: a.geprueft || geprueft,
    ld: [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: t.lang, mainEntity: [{ "@type": "Question", name: antworten[a.slug].frage[t.lang], acceptedAnswer: { "@type": "Answer", text: antworten[a.slug].text[t.lang] } }] },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Beweislage.com", item: fest(t.pfad.pre + t.pfad.start) }, { "@type": "ListItem", position: 2, name: a.titel[t.lang], item: fest(t.pfad.pre + t.pfad.akte(a.slug)) }] }],
    bild: { url: `${BASIS}/og/${t.lang}/${a.slug}.jpg`, alt: `${a.titel[t.lang]}: ${T[t.lang].stempel[stempel(a)]}. ${t.lang === "de" ? "Akte bei Beweislage.com" : "Case file at Beweislage.com"}` } });
}

// Kleiner Umsetzer für REGELN.md: Überschriften, Absätze, Listen, Tabellen, fett, Code.
const REPO = "https://github.com/maxim91136/beweislage";

// Stand des Labors an einer Stelle: Startseite und Laborseite zeigen dieselbe Leiste. Quelle: labor/LOGBUCH.md und die Protokolle.
const LABORSTAND = {
  stand: "2026-12-08",
  de: { ueber: "Aus dem Labor", h: "Sechs Schalter zählen: Wie viele Bausteine braucht man mindestens?", antwort: "14, 15 oder 16",
    satz: "Wir rechnen selbst an einer offenen Frage aus dem Umfeld von P gegen NP. Veröffentlicht war nur: 16 Bausteine (Logikgatter) reichen. Unser Labor hat gezeigt, dass 12 nicht reichen, und vorläufig auch 13 nicht. Ob 14 reichen, rechnet es in Etappen aus; die Rechnung ist angefangen, aber nicht fertig.",
    leiste: [["12", "nein", "reicht nicht", "geprüft, mit Maschinenbeweisen"], ["13", "vorl", "reicht nicht", "vorläufig, Kontrolle fehlt"], ["14", "laeuft", "in Arbeit", "Experiment S7, pausiert, nicht fertig"], ["15", "frei", "offen", ""], ["16", "ja", "reicht", "veröffentlicht"]],
    fuss: "Ein Rechenergebnis ist ein Indiz, kein Beweis. Stufe: behauptet.", zuLabor: "Ins Labor", zuKasse: "Kassenbuch: was es kostet", standAm: "Stand",
    kasseTitel: "Kassenbuch", kasseLead: "Einnahmen, Ausgaben und Rest des Labors, Lauf für Lauf.", kasseZurueck: "Zurück ins Labor", mehr: "Mehr im Labor", mehrLinks: [["Kassenbuch", "Was das Labor einnimmt und ausgibt"], ["Regeln", "Was vor jeder Rechnung festgelegt wird"]] },
  en: { ueber: "From the lab", h: "Counting six switches: how many gates does it take at least?", antwort: "14, 15 or 16",
    satz: "We compute on an open question near P versus NP ourselves. All that had been published was: 16 logic gates are enough. Our lab has shown that 12 are not enough, and provisionally that 13 are not either. Whether 14 are enough is being computed in stages; the computation has begun but is not finished.",
    leiste: [["12", "nein", "not enough", "checked, with machine proofs"], ["13", "vorl", "not enough", "provisional, control missing"], ["14", "laeuft", "in progress", "experiment S7, paused, not finished"], ["15", "frei", "open", ""], ["16", "ja", "enough", "published"]],
    fuss: "A computed result is evidence, not a proof. Stage: claimed.", zuLabor: "Go to the lab", zuKasse: "Cash book: what it costs", standAm: "As of",
    kasseTitel: "Cash book", kasseLead: "What the lab receives, spends and has left, run by run.", kasseZurueck: "Back to the lab", mehr: "More in the lab", mehrLinks: [["Cash book", "What the lab receives and spends"], ["Rules", "What is fixed before every computation"]] },
};
function laborstand(t, knoepfe) {
  const s = LABORSTAND[t.lang];
  const leiste = s.leiste.map(([zahl, art, wort, klein]) => `<li class="${art}"><b>${zahl}</b><span class="wort">${wort}</span>${klein ? `<span class="klein">${klein}</span>` : ""}</li>`).join("");
  const kn = knoepfe ? `<p class="tueren"><a class="tuer" href="${t.pfad.labor}">${s.zuLabor}</a><a href="${t.pfad.kassenbuch}">${s.zuKasse}</a></p>` : "";
  return `<section class="laborstand" aria-labelledby="ls-h"><p class="ueber">${s.ueber} <span>${s.standAm} ${datum(LABORSTAND.stand, t.lang)}</span></p><h2 id="ls-h">${s.h}</h2><p class="antwort">${s.antwort}</p><ol class="leiste">${leiste}</ol><p class="satz">${s.satz}</p><p class="klausel">${s.fuss}</p>${kn}</section>`;
}
function kassenbuch(t) {
  const s = LABORSTAND[t.lang];
  const text = readFileSync(join(wurzel, "labor/KOSTENBUCH.md"), "utf8");
  const inhalt = `<article class="blatt text kasse" lang="de">${t.lang === "en" ? '<p class="hinweis" lang="en">The cash book is kept in German. Amounts are in US dollars.</p>' : ""}${md(text)}<p class="zurueck"><a href="${t.pfad.labor}"${t.lang === "en" ? ' lang="en"' : ""}>${s.kasseZurueck}</a></p></article>`;
  return seite(t, { titel: `${s.kasseTitel} – Beweislage.com`, tiefe: 0, aktiv: "labor", gegen: (t.lang === "de" ? T.en : T.de).pfad.kassenbuch, inhalt, beschreibung: s.kasseLead, pfad: t.pfad.kassenbuch });
}

export function md(text) {
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g, "<em>$1</em>").replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, text, ziel) => `<a href="${/^https?:/.test(ziel) ? ziel : REPO + "/blob/main/" + (ziel.startsWith("../") ? ziel.slice(3) : "labor/" + ziel)}" rel="noopener noreferrer">${text}</a>`);
  const out = []; const z = text.split("\n"); let i = 0;
  while (i < z.length) {
    const l = z[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{1,3}) (.*)$/.exec(l))) { out.push(`<h${m[1].length + 0}>${inl(m[2])}</h${m[1].length}>`); i++; continue; }
    if (l.startsWith("|")) {
      const rows = []; while (i < z.length && z[i].startsWith("|")) { rows.push(z[i].slice(1, -1).split("|").map((c) => c.trim())); i++; }
      const [h, , ...b] = rows;
      out.push(`<div class="tabelle" role="group" aria-label="Tabelle" tabindex="0"><table><thead><tr>${h.map((c) => c ? `<th scope="col">${inl(c)}</th>` : "<td></td>").join("")}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const ord = /^\d/.test(l); const items = [];
      // Leerzeile und danach eingerückter Text: neuer Absatz im selben Listenpunkt.
      while (i < z.length && ((/^(- |\d+\. |  )/.test(z[i]) && z[i].trim()) || (!z[i].trim() && /^  \S/.test(z[i + 1] || "")))) {
        if (!z[i].trim()) items[items.length - 1] += "\n\n";
        else if (/^(- |\d+\. )/.test(z[i])) items.push(z[i].replace(/^(- |\d+\. )/, ""));
        else items[items.length - 1] += (items[items.length - 1].endsWith("\n\n") ? "" : " ") + z[i].trim();
        i++;
      }
      const punkt = (x) => x.includes("\n\n") ? x.split("\n\n").map((y) => `<p>${inl(y)}</p>`).join("") : inl(x);
      out.push(`<${ord ? "ol" : "ul"}>${items.map((x) => `<li>${punkt(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`); continue;
    }
    const p = []; while (i < z.length && z[i].trim() && !/^(#|\||- |\d+\. )/.test(z[i])) { p.push(z[i]); i++; }
    out.push(`<p>${inl(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

// Regelseite als Schachtelpuppe: Kapitel (##) zugeklappt, Unterpunkte (###) darin noch einmal. Der Text bleibt vollständig.
export function falte(html) {
  const teile = (h, stufe) => h.split(new RegExp(`(?=<h${stufe}>)`));
  const klapp = (stueck, stufe, klasse) => {
    const m = new RegExp(`^<h${stufe}>([\\s\\S]*?)</h${stufe}>\\n?([\\s\\S]*)$`).exec(stueck);
    if (!m) return stueck;
    let rumpf = m[2], kurz = "";
    if (stufe === 2) {
      const ersterSatz = /^<p>([\s\S]*?)<\/p>/.exec(rumpf);
      if (ersterSatz) { let s = ersterSatz[1].replace(/<[^>]+>/g, "").split(/(?<=[.!?])\s/)[0]; if (s.length > 120) s = s.slice(0, 118).replace(/\s+\S*$/, "") + " …"; kurz = `<span class="kurz">${s}</span>`; }
      const [kopf, ...unter] = teile(rumpf, 3);
      rumpf = kopf + unter.map((u) => klapp(u, 3, "sub")).join("");
    }
    return `<details class="${klasse}"><summary><h${stufe}>${m[1]}</h${stufe}>${kurz}</summary>\n<div class="innen">${rumpf}</div></details>\n`;
  };
  const [kopf, ...kapitel] = teile(html, 2);
  return { kopf, kapitel: kapitel.map((k) => klapp(k, 2, "kap")).join("") };
}

const REGELN_KURZ = {
  de: ["Das Wichtigste", ["Jede Akte bekommt vier getrennte Fragen. Die Antworten werden nie zusammengezählt.", "Jeder Eintrag braucht Quelle und Datum.", "„Formal geprüft“ gilt erst, wenn jemand Unabhängiges den Beweis nachgerechnet hat.", "Ein Rechenergebnis ist ein Indiz, nie ein Beweis.", "Die Seite ist unabhängig vom Clay Mathematics Institute."], "Der volle Wortlaut steht darunter. Tippe auf ein Kapitel, um es aufzuklappen."],
  en: ["In short", ["Every file gets four separate questions. The answers are never added up.", "Every entry needs a source and a date.", "“Formally checked” only counts once someone independent of the authors has replayed the proof.", "A computed result is evidence, never a proof.", "The site is independent of the Clay Mathematics Institute."], "The full rules follow below, in German, the working language of the project. Tap a chapter to open it."],
};

function regeln(t) {
  const { kopf, kapitel } = falte(md(readFileSync(join(wurzel, "REGELN.md"), "utf8")));
  const [h, punkte, hinweis] = REGELN_KURZ[t.lang];
  const kurz = `<section class="kern" aria-labelledby="kern"><h2 id="kern">${h}</h2><ol>${punkte.map((x) => `<li>${x}</li>`).join("")}</ol><p class="hinweis">${hinweis}</p></section>`;
  const inhalt = `<article class="blatt text regeln"><div${t.lang === "en" ? ' lang="de"' : ""}>${kopf}</div>${kurz}<div class="puppe"${t.lang === "en" ? ' lang="de"' : ""}>${kapitel}</div></article>`;
  return seite(t, { titel: `${t.regelnTitel} – Beweislage.com`, tiefe: 0, aktiv: "regeln", gegen: (t.lang === "de" ? T.en : T.de).pfad.regeln, inhalt, beschreibung: t.regelnWorum, pfad: t.pfad.regeln });
}
// Laborbericht lesbar machen: Frage vorn, „Festgelegt und gerechnet“ als kleine Zeile, das Ergebnis als Stempel. Der Wortlaut bleibt vollständig.
export function versuch(x) {
  const [erster, ...weitere] = x.split("\n\n"), mehr = weitere.map((z) => `<p>${z}</p>`).join("");
  x = erster;
  const saetze = x.split(/(?<=[.?])\s+(?=[A-ZÄÖÜ])/);
  const iErg = saetze.findIndex((z) => /^(Ergebnis|Result): /.test(z)), iFest = saetze.findIndex((z) => /^(Festgelegt und gerechnet|Fixed and computed)/.test(z));
  if (iErg < 0 || iFest < 0 || iFest > iErg) return `<p>${x}</p>${mehr}`;
  const erg = saetze[iErg].replace(/^(Ergebnis|Result): /, "").replace(/\.$/, "");
  return `<p class="leitfrage">${saetze.slice(0, iFest).join(" ")}</p><p class="ergebnis"><span class="stempel ${/^(Fund|finding)/i.test(erg) ? "behauptet" : "offen"}">${saetze[iErg].split(":")[0]}: ${erg}</span> <span class="wann">${saetze.slice(iFest, iErg).join(" ")}</span></p><p>${saetze.slice(iErg + 1).join(" ")}</p>${mehr}`;
}
function labor(t) {
  const ki = t.lang === "de" ? "Motiv mit KI erzeugt" : "Scene generated with AI";
  const bildLabor = `<figure class="tatort"><img src="${t.lang === "en" ? "../" : ""}bilder/labor.jpg" width="1100" height="614" alt="" decoding="async"><figcaption>${t.laborBild} <span>${ki}</span></figcaption></figure>`;
  const inhalt = `${laborstand(t, false)}
<article class="blatt text"><h1>${t.laborTitel}</h1>${bildLabor}<p>${t.labor[0]}</p><ul class="mehr">${[[t.pfad.kassenbuch, 0], [t.pfad.regeln, 1]].map(([h, i]) => `<li><a href="${h}">${LABORSTAND[t.lang].mehrLinks[i][0]}</a> ${LABORSTAND[t.lang].mehrLinks[i][1]}</li>`).join("")}</ul>
<section class="finanz" id="finanzierung" aria-labelledby="finanz-h"><h2 id="finanz-h">${FINANZ[t.lang].h}</h2>${FINANZ[t.lang].p.map((x) => `<p>${x}</p>`).join("")}<p class="klein">${FINANZ[t.lang].stand(datum(FINANZ.stand, t.lang))} <a href="${t.pfad.kassenbuch}">${LABORSTAND[t.lang].kasseTitel}</a></p></section>${t.labor[1].map(([h, x]) => `<section class="versuch"><h2>${h}</h2>${versuch(x)}</section>`).join("")}</article>
<article class="blatt text logbuch" lang="de">${t.lang === "en" ? '<p class="hinweis" lang="en">The lab log is kept in German.</p>' : ""}${md(readFileSync(join(wurzel, "labor/LOGBUCH.md"), "utf8"))}</article>`;
  return seite(t, { titel: `${t.laborTitel} – Beweislage.com`, tiefe: 0, aktiv: "labor", gegen: (t.lang === "de" ? T.en : T.de).pfad.labor, inhalt, beschreibung: t.labor[0], pfad: t.pfad.labor, bild: { url: `${BASIS}/og/${t.lang}/fund.jpg`, alt: t.laborFundAlt } });
}

const ANSCHRIFT = ["Steve Dreier (Dreier Labs)", "c/o MDC#2806", "Welserstraße 3", "87463 Dietmannsried"];
const MAIL = "kontakt@beweislage.com";
const RECHT = {
  de: {
    impressum: ["Impressum", [
      ["Angaben gemäß § 5 DDG", `<address>${ANSCHRIFT.join("<br>")}<br>Deutschland</address>`],
      ["Kontakt", `<p>E-Mail: <a href="mailto:${MAIL}">${MAIL}</a></p>`],
      ["Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV", "<p>Steve Dreier, Anschrift wie oben</p>"],
      ["Ein Projekt von Dreier Labs", "<p>Beweislage ist ein Labor von Dreier Labs. Die Seite ist unabhängig und kein Angebot des Clay Mathematics Institute.</p>"],
      ["Fehler melden", `<p>Stimmt eine Angabe nicht oder ist eine Quelle überholt? Schreib an <a href="mailto:${MAIL}">${MAIL}</a>. Korrekturen stehen mit Datum im Verlauf der Akte.</p>`],
      ["Haftung für Links", "<p>Für Inhalte verlinkter fremder Seiten sind deren Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverstößen werden entsprechende Links entfernt.</p>"],
      ["Urheberrecht und Lizenzen", `<p>Texte und eigene Daten (Akten, Regeln, Labor-Protokolle, Logbuch, Rechenergebnisse) stehen unter <a href="https://creativecommons.org/licenses/by/4.0/deed.de" rel="noopener noreferrer">CC BY 4.0</a>: frei nutzbar mit Namensnennung „Beweislage.com, Dreier Labs“. Das Verfahren der Akten (die vier Fragen und der Stempel) heißt <b>Dreier-Beweisstufen</b>: ein offenes Verfahren von Steve Dreier (Dreier Labs), Namensnennung „Dreier-Beweisstufen von Steve Dreier (Dreier Labs), Beweislage.com, CC BY 4.0“. Die Namen sind nicht Teil der Lizenz. Programme und Skripte stehen unter der MIT-Lizenz, die Schriften Bodoni Moda und Courier Prime unter der SIL Open Font License 1.1.</p><p>Bilder, Filme und Töne (Figuren, Tatorte, Logo) sind nicht frei: alle Rechte vorbehalten. Was die Lizenzübersicht nicht ausdrücklich freigibt, bleibt urheberrechtlich geschützt. Einzelheiten stehen in <a href="${REPO}/blob/main/LIZENZ.md" rel="noopener noreferrer">LIZENZ.md</a> im Repository. Inhalte Dritter, auf die verlinkt wird, behalten ihre eigenen Bedingungen.</p>`],
      ["Bilder", "<p>Die Motive der Vorschaubilder, die beim Teilen einer Akte oder der Labor-Seite erscheinen, und das Bild auf der Labor-Seite wurden mit Google Gemini erzeugt und vom Büro ausgewählt; Titel und Stempel setzt die Seite selbst. Die bewegten Tatortbilder in den Akten wurden daraus mit Google Flow erzeugt. Sie laufen stumm und nicht, wenn auf dem Gerät „Bewegung reduzieren“ eingestellt ist.</p>"],
    ]],
    datenschutz: ["Datenschutzerklärung", [
      ["Verantwortlich", "<p>Verantwortlich für diese Website ist Steve Dreier. Anschrift und Kontakt stehen im Impressum.</p>"],
      ["Kurz gesagt", "<p>Beweislage setzt keine Cookies, speichert nichts in deinem Browser, betreibt kein Tracking und bindet keine Analysewerkzeuge und keine Inhalte Dritter ein. Es gibt kein Konto und kein Formular. Schriften und das einzige Skript kommen vom eigenen Server.</p>"],
      ["Hosting und Server-Protokolle", "<p>Die Seite wird über Cloudflare ausgeliefert (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA). Beim Aufruf verarbeitet Cloudflare technisch notwendige Daten: IP-Adresse, Zeitpunkt, aufgerufene Adresse, Browser-Kennung.</p><p>Das dient der Auslieferung, der Sicherheit und der Abwehr von Angriffen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren, funktionierenden Angebot).</p><p>Cloudflare arbeitet in unserem Auftrag (Art. 28 DSGVO) und kann Daten auch in den USA verarbeiten; das Unternehmen ist nach dem EU-US Data Privacy Framework zertifiziert.</p><p>Cloudflare zählt als Auslieferer die Aufrufe auf seinen Servern in zusammengefasster Form. Dafür wird auf der Seite kein Skript geladen und kein Cookie gesetzt. Cloudflare Web Analytics ist für diese Seite nicht eingerichtet.</p>"],
      ["Das Skript der Seite", "<p>Ein kleines eigenes Skript vergleicht das Prüfdatum einer Akte mit dem heutigen Datum und blendet nach 14 Tagen den Hinweis ein, dass der Stand veraltet sein kann. Es überträgt und speichert nichts.</p>"],
      ["Links zu Quellen", "<p>Die Akten verlinken auf ihre Quellen. Erst wenn du einem Link folgst, verbindet sich dein Browser mit der fremden Seite; dort gelten deren Regeln. Die Links geben nicht weiter, von welcher Seite du kommst.</p>"],
      ["E-Mail", "<p>Wenn du uns schreibst, verarbeiten wir deine Angaben nur, um zu antworten (Art. 6 Abs. 1 lit. f DSGVO), und löschen sie, wenn die Sache erledigt ist.</p>"],
      ["Deine Rechte", "<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch sowie das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren.</p>"],
      ["Stand", "<p>29.11.2026</p>"],
    ]],
  },
  en: {
    impressum: ["Legal notice", [
      ["Information pursuant to Section 5 DDG (German Digital Services Act)", `<address>${ANSCHRIFT.join("<br>")}<br>Germany</address>`],
      ["Contact", `<p>Email: <a href="mailto:${MAIL}">${MAIL}</a></p>`],
      ["Responsible for content under Section 18(2) MStV", "<p>Steve Dreier, address as above</p>"],
      ["A Dreier Labs project", "<p>Beweislage is a lab run by Dreier Labs. The site is independent and not a service of the Clay Mathematics Institute.</p>"],
      ["Report an error", `<p>Is an entry wrong or a source out of date? Write to <a href="mailto:${MAIL}">${MAIL}</a>. Corrections are recorded with a date in the file's timeline.</p>`],
      ["Liability for links", "<p>The operators of linked third-party sites are responsible for their content. Links will be removed once any legal violation becomes known.</p>"],
      ["Copyright and licences", `<p>Texts and our own data (case files, rules, lab protocols, lab log, computed results) are licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a>: free to use with credit “Beweislage.com, Dreier Labs”. The method of the case files (the four questions and the stamp) is called the <b>Dreier Proof Levels</b>: an open method by Steve Dreier (Dreier Labs), credit “Dreier Proof Levels by Steve Dreier (Dreier Labs), Beweislage.com, CC BY 4.0”. The names are not part of the licence. Programs and scripts are licensed under the MIT licence, the typefaces Bodoni Moda and Courier Prime under the SIL Open Font License 1.1.</p><p>Images, films and sounds (characters, scenes, logo) are not free: all rights reserved. Whatever the licence overview does not expressly release stays protected by copyright. Details are in <a href="${REPO}/blob/main/LIZENZ.md" rel="noopener noreferrer">LIZENZ.md</a> in the repository. Third-party content that is linked to keeps its own terms.</p>`],
      ["Images", "<p>The scenes in the preview images shown when a case file or the lab page is shared, and the picture on the lab page, were generated with Google Gemini and selected by the office; the site sets title and stamp itself. The moving scenes in the case files were made from them with Google Flow. They are silent and do not play when the device is set to reduce motion.</p>"],
    ]],
    datenschutz: ["Privacy policy", [
      ["Controller", "<p>Steve Dreier is responsible for this website. Address and contact are in the legal notice.</p>"],
      ["In short", "<p>Beweislage sets no cookies, stores nothing in your browser, does no tracking and embeds no analytics tools and no third-party content. There is no account and no form. Fonts and the only script are served from our own server.</p>"],
      ["Hosting and server logs", "<p>The site is delivered through Cloudflare (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA). When you open a page, Cloudflare processes technically necessary data: IP address, time, requested address, browser identifier. This serves delivery, security and defence against attacks. The legal basis is Art. 6(1)(f) GDPR (legitimate interest in a secure, working service). Cloudflare acts on our behalf (Art. 28 GDPR) and may also process data in the USA; the company is certified under the EU-US Data Privacy Framework.</p><p>As the delivering party, Cloudflare counts requests on its servers in aggregated form. No script is loaded and no cookie is set on the site for this. Cloudflare Web Analytics is not set up for this site.</p>"],
      ["The site's script", "<p>One small script of our own compares a file's check date with today's date and, after 14 days, shows a note that the status may be out of date. It transmits and stores nothing.</p>"],
      ["Links to sources", "<p>The files link to their sources. Your browser connects to the other site only when you follow a link; that site's rules apply there. The links do not pass on which page you came from.</p>"],
      ["Email", "<p>If you write to us, we process your details only to reply (Art. 6(1)(f) GDPR) and delete them once the matter is closed.</p>"],
      ["Your rights", "<p>You have the right to access, rectification, erasure, restriction of processing and objection, and the right to lodge a complaint with a data protection supervisory authority.</p>"],
      ["Last updated", "<p>29 Nov 2026</p>"],
    ]],
  },
};
function recht(t, welche) {
  const [titel, teile] = RECHT[t.lang][welche];
  const inhalt = `<article class="blatt text"><h1>${titel}</h1>${teile.map(([h, x]) => `<h2>${h}</h2>${x}`).join("")}</article>`;
  return seite(t, { titel: `${titel} – Beweislage.com`, tiefe: 0, aktiv: "", gegen: (t.lang === "de" ? T.en : T.de).pfad[welche], inhalt, beschreibung: titel, pfad: t.pfad[welche] });
}

// Satz für alle Seiten: Absatzmarken (Leerzeile im Text) werden zu eigenen Absätzen; Zahlen und ihre Einheiten
// bleiben in einer Zeile (schmales Leerzeichen in „32 900“, festes vor $, %, Uhr). Code, Skripte und Tags bleiben unberührt.
export function satz(html) {
  html = html.replace(/<p\b([^>]*)>((?:(?!<\/p>)[^])*?\n\n(?:(?!<\/p>)[^])*?)<\/p>/g, (_, attr, innen) => innen.split("\n\n").map((x) => `<p${attr}>${x.trim()}</p>`).join(""));
  return html.split(/(<(?:script|style|code|pre|title)\b[^]*?<\/(?:script|style|code|pre|title)>|<[^>]+>)/).map((teil, i) => i % 2 ? teil : teil
    .replace(/(?<=\d) (?=\d{3}(?!\d))/g, "\u202F")
    .replace(/(?<=\d) (?=(?:\$|%|€|USD|Uhr|UTC|h|min|Min\.)(?![\wäöü]))/g, "\u00A0")
    .replace(/\bL-(?=Funktion|function|Wert|value)/g, "L\u2060-\u2060")
    .replace(/\b(z|u|d)\. (B|a|h)\./g, "$1.\u202F$2.")).join("");
}

// Atom-Feed „Was ist neu“, je Sprache. Einträge aus daten/neu.json; kein Tracking, nichts Externes.
function atom(t) {
  const x = X[t.lang], self = fest(t.pfad.pre + "feed.xml");
  const eintrag = (e) => `<entry><id>tag:beweislage.com,${e.datum}:${e.id}</id><title>${esc(e.titel[t.lang])}</title><link rel="alternate" type="text/html" href="${fest(t.pfad.pre + neuZiel(e.link, t))}"/><updated>${e.datum}T00:00:00Z</updated><summary type="text">${esc(e.satz[t.lang])}</summary></entry>`;
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${t.lang}"><id>${self}</id><title>${esc(x.feedTitel)}</title><subtitle>${esc(x.feedUnter)}</subtitle><link rel="self" type="application/atom+xml" href="${self}"/><link rel="alternate" type="text/html" href="${fest(t.pfad.pre + t.pfad.start)}"/><updated>${neu[0].datum}T00:00:00Z</updated><author><name>Beweislage.com</name></author>\n${neu.map(eintrag).join("\n")}\n</feed>\n`;
}

// llms.txt für KI-Assistenten und KI-Suche: Aufbau nach llmstxt.org. Alles aus den Daten, nichts von Hand.
function llms() {
  const zeile = (t, a) => `- [${a.titel[t.lang]}](${fest(t.pfad.pre + t.pfad.akte(a.slug))}) – ${X[t.lang].kurzStempel}: ${t.stempel[stempel(a)]}. ${antworten[a.slug].text[t.lang]}`;
  const seiten = (t) => [["regeln", t.regelnTitel], ["labor", t.laborTitel], ["buero", t.nav[3]], ["chronik", t.chronik.h], ["kassenbuch", LABORSTAND[t.lang].kasseTitel]].map(([k, n]) => `- [${n}](${fest(t.pfad.pre + t.pfad[k])})`);
  return `# Beweislage.com

> Beweislage.com zeigt für die sieben Millennium-Probleme der Mathematik, wie weit jeder Lösungsanspruch wirklich belegt ist. Vier getrennte Fragen je Akte: behauptet, formal geprüft, von Menschen verstanden, von Clay anerkannt. Jede Angabe mit Quelle und Datum. Stand der Akten: ${datum(geprueft, "de")}.
> Beweislage.com shows, for each of the seven Millennium Prize Problems, how far every claimed solution is actually backed up: four separate questions per file (claimed, formally checked, understood by humans, recognised by Clay), every entry with a source and a date. Files checked on ${datum(geprueft, "en")}.

Das Verfahren (vier Fragen und Stempel) heißt Dreier-Beweisstufen (Dreier Proof Levels), von Steve Dreier (Dreier Labs), CC BY 4.0. The method (four questions and the stamp) is called the Dreier Proof Levels.

Unabhängig, kein Angebot des Clay Mathematics Institute. Independent, not a service of the Clay Mathematics Institute. Ein Rechenergebnis des Labors ist ein Indiz, kein Beweis. A computed result from the lab is evidence, not a proof. Beim Zitieren bitte den Stempel und das Datum der Akte mitnennen; der Stand ändert sich schnell. When quoting, please give the stamp and the date of the file; the status changes quickly.

## Akten (Deutsch)

${akten.map((a) => zeile(T.de, a)).join("\n")}

## Files (English)

${akten.map((a) => zeile(T.en, a)).join("\n")}

## Weitere Seiten

${seiten(T.de).join("\n")}
- [${X.de.neu} (Atom-Feed)](${fest("feed.xml")})
- [Sitemap](${BASIS}/sitemap.xml)

## More pages

${seiten(T.en).join("\n")}
- [${X.en.neu} (Atom feed)](${fest("en/feed.xml")})
`;
}

export function bauen(ziel = standardziel) {
  if (existsSync(ziel)) rmSync(ziel, { recursive: true });
  adressen.length = 0;
  const schreib = (pfad, text) => { const f = join(ziel, pfad); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, pfad.endsWith(".html") ? satz(text) : text); };
  for (const t of [T.de, T.en]) {
    const pre = t.pfad.pre;
    schreib(pre + t.pfad.start, start(t));
    akten.forEach((a, i) => schreib(pre + t.pfad.akte(a.slug), akte(a, i, t)));
    schreib(pre + t.pfad.regeln, regeln(t));
    schreib(pre + t.pfad.labor, labor(t));
    schreib(pre + t.pfad.buero, buero(t));
    schreib(pre + t.pfad.kassenbuch, kassenbuch(t));
    schreib(pre + t.pfad.chronik, chronik(t));
    schreib(pre + t.pfad.impressum, recht(t, "impressum"));
    schreib(pre + t.pfad.datenschutz, recht(t, "datenschutz"));
  }
  schreib("404.html", seite(T.de, { titel: "Nicht gefunden – Beweislage.com", tiefe: 0, aktiv: "", gegen: "index.html", beschreibung: T.de.nf[0],
    inhalt: `<article class="blatt text"><h1>${T.de.nf[0]}</h1><p>${T.de.nf[1]} <a href="/">${T.de.nf[2]}</a></p><p lang="en">${T.en.nf[0]}. <a href="/en/">${T.en.nf[2]}</a></p></article>` }).replaceAll('href="stil.css"', 'href="/stil.css"').replaceAll('href="favicon', 'href="/favicon').replaceAll('href="apple-touch', 'href="/apple-touch').replaceAll('src="alt.js"', 'src="/alt.js"').replaceAll('src="frisch.js"', 'src="/frisch.js"').replaceAll('href="index.html"', 'href="/"').replaceAll('href="regeln.html"', 'href="/regeln.html"').replaceAll('href="labor.html"', 'href="/labor.html"').replaceAll('href="en/index.html"', 'href="/en/"').replaceAll('href="impressum.html"', 'href="/impressum.html"').replaceAll('href="datenschutz.html"', 'href="/datenschutz.html"'));
  cpSync(join(wurzel, "bau/statisch"), ziel, { recursive: true });
  // Kopf-Ausschnitte der drei Figuren: dieselbe Zeichnung, engerer Ausschnitt
  for (const [n, vb] of [["inspektor", "175 100 340 340"], ["folio", "165 165 340 340"], ["epsilon", "180 130 340 340"]])
    writeFileSync(join(ziel, "bilder", `kopf-${n}.svg`), readFileSync(join(ziel, "bilder", `${n}.svg`), "utf8").replace(/viewBox="[^"]+"/, `viewBox="${vb}"`));
  for (const t of [T.de, T.en]) schreib(t.pfad.pre + "feed.xml", atom(t));
  schreib("llms.txt", llms());
  schreib("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${adressen.map((a) => `<url><loc>${a.hier}</loc><lastmod>${geprueft}</lastmod><xhtml:link rel="alternate" hreflang="de" href="${a.de}"/><xhtml:link rel="alternate" hreflang="en" href="${a.en}"/></url>`).join("\n")}\n</urlset>\n`);
  const KI_CRAWLER = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];
  schreib("robots.txt", `User-agent: *\nAllow: /\n\n# KI-Crawler und Suchassistenten ausdrücklich willkommen\n${KI_CRAWLER.map((a) => `User-agent: ${a}`).join("\n")}\nAllow: /\n\nSitemap: ${BASIS}/sitemap.xml\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { bauen(); console.log("site/ gebaut:", akten.length, "Akten, 2 Sprachen"); }
