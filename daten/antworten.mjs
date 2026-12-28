// Kurzantwort je Akte: die Frage, die Leute wirklich stellen, und ein Absatz, der nur wiedergibt,
// was die vier Stufen der Akte (daten/akten.mjs) belegen. Neue Tatsache hier: nein. Erst in die Akte, dann hierher.
// Der Stempel und das Datum darunter kommen aus den Daten, nicht aus diesem Text (Regeln, Abschnitt 5).
export const antworten = {
  riemann: {
    frage: { de: "Ist die Riemannsche Vermutung bewiesen?", en: "Has the Riemann hypothesis been proved?" },
    text: {
      de: "Anerkannt ist das noch nicht. Ein Beweis ist behauptet (20.11.2026) und als Lean-Code maschinell bescheinigt (21.11.2026, Lean FRO und Mathlib Initiative). Dass Fachleute ihn verstanden haben, ist noch nicht belegt: Eine schriftliche Fassung liegt vor, begutachtet erschienen ist nichts. Seit dem 12.12.2026 liegt ein zweiter Anspruch von OpenAI vor, zur erweiterten Fassung, die die klassische einschließt; auch er ist nicht begutachtet. Clay führt das Problem weiter als „Active“, einen Preisentscheid gibt es nicht.",
      en: "Not recognised yet. A proof is claimed (20 Nov 2026) and has been certified by machine as Lean code (21 Nov 2026, Lean FRO and Mathlib Initiative). That experts have understood it is not documented yet: a written account exists, but nothing has appeared in a refereed journal. Since 12 Dec 2026 there is a second claim by OpenAI, on the extended version, which includes the classical one; it has not been refereed either. Clay still lists the problem as “Active”; there is no prize decision.",
    },
  },
  "navier-stokes": {
    frage: { de: "Ist das Navier–Stokes-Problem gelöst?", en: "Has the Navier–Stokes problem been solved?" },
    text: {
      de: "Anerkannt ist das noch nicht. Behauptet wird es zweimal: von OpenAI für den Fall mit äußerer Kraft (08.09.2026) und von Buckmaster und Alpöge für den Fall ohne Kraft (20.11.2026). Eine Lean-Prüfung nennt nur OpenAI, eine unabhängige Nachrechnung ist nicht belegt; begutachtet erschienen ist nichts. Clay nannte das Problem im September 2026 „offenbar“ gelöst, vergeben ist kein Preis, der Status lautet „Active“.",
      en: "Not recognised yet. It is claimed twice: by OpenAI for the case with an external force (8 Sep 2026) and by Buckmaster and Alpöge for the case without one (20 Nov 2026). Only OpenAI cites a Lean check, and no independent replay is documented; nothing has appeared in a refereed journal. In September 2026 Clay called the problem “apparently” settled; no prize has been awarded and the status is “Active”.",
    },
  },
  "yang-mills": {
    frage: { de: "Ist das Yang–Mills-Problem gelöst?", en: "Has the Yang–Mills problem been solved?" },
    text: {
      de: "Nein. OpenAI beansprucht nur die Existenz der Theorie in vier Dimensionen, nicht die Massenlücke; das Clay-Problem verlangt beides. Eine Gruppe unter David Gross hat den Lean-Code geprüft, aber OpenAI hat sie selbst darum gebeten, und sie sagt, den Beweis noch nicht vollständig zu verstehen. Clay führt das Problem als „Unsolved“.",
      en: "No. OpenAI claims only the existence of the theory in four dimensions, not the mass gap; the Clay problem asks for both. A group chaired by David Gross has checked the Lean code, but OpenAI itself asked that group to do so, and the group says it does not yet fully understand the proof. Clay lists the problem as “Unsolved”.",
    },
  },
  "p-gegen-np": {
    frage: { de: "Ist P gegen NP gelöst?", en: "Has P versus NP been solved?" },
    text: {
      de: "Nein. Niemand mit einsehbarem Text beansprucht, das Problem entschieden zu haben, und Clay führt es als „Unsolved“. Die Meldungen vom Herbst 2026 betreffen verwandte Fragen und stehen in der Akte als Nebenakten. Eigene Rechenergebnisse des Labors zu kleinen Teilfragen ändern daran nichts.",
      en: "No. Nobody with a text one can inspect claims to have settled it, and Clay lists the problem as “Unsolved”. The news from autumn 2026 concerns related questions and appears in the file as side files. The lab’s own computed results on small side questions change nothing about that.",
    },
  },
  "birch-swinnerton-dyer": {
    frage: { de: "Ist die Birch-und-Swinnerton-Dyer-Vermutung bewiesen?", en: "Has the Birch and Swinnerton-Dyer conjecture been proved?" },
    text: {
      de: "Anerkannt ist das noch nicht. OpenAI beansprucht seit dem 19.12.2026 die Rangvermutung für alle elliptischen Kurven über den rationalen Zahlen; das ist die Preisfrage von Clay. Ein Computerprogramm hat den formalen Beweis Schritt für Schritt bestätigt, unabhängig nachgerechnet von Andrew Sutherland (MIT, 20.12.2026). Ob dabei genau die Preisfrage geprüft wurde, ist nicht belegt. Von Fachleuten begutachtet erschienen ist nichts, und Clay führt das Problem als „Active“, ohne Preisentscheid. Seit dem 27.12.2026 beansprucht OpenAI zusätzlich die genauere Formel; dafür ist keine abgeschlossene unabhängige Nachrechnung belegt.",
      en: "Not recognised yet. Since 19 Dec 2026 OpenAI claims the rank conjecture for all elliptic curves over the rational numbers, which is Clay’s prize question. A computer program confirmed the formal proof step by step, replayed independently by Andrew Sutherland (MIT, 20 Dec 2026). Whether that check covers exactly the prize question is not documented. Nothing has appeared in a refereed journal, and Clay lists the problem as “Active”, with no prize decision. Since 27 Dec 2026 OpenAI also claims the finer formula; no completed independent replay of that is documented.",
    },
  },
  hodge: {
    frage: { de: "Ist die Hodge-Vermutung bewiesen?", en: "Has the Hodge conjecture been proved?" },
    text: {
      de: "Nein. Auf die volle Vermutung erhebt niemand Anspruch. OpenAI beansprucht einen Spezialfall (abelsche Varietäten mit komplexer Multiplikation). Eine Lean-Formalisierung führt OpenAI selbst; eine unabhängige Nachrechnung ist nicht belegt. Begutachtet erschienen ist nichts, und Clay führt das Problem als „Unsolved“.",
      en: "No. Nobody claims the full conjecture. OpenAI claims a special case (abelian varieties with complex multiplication). OpenAI lists a Lean formalization itself; no independent replay is documented. Nothing has appeared in a refereed journal, and Clay lists the problem as “Unsolved”.",
    },
  },
  poincare: {
    frage: { de: "Ist die Poincaré-Vermutung bewiesen?", en: "Has the Poincaré conjecture been proved?" },
    text: {
      de: "Ja. Grigori Perelman hat den Beweis 2002 und 2003 ins Netz gestellt, mehrere Gruppen haben ihn ausgearbeitet und begutachtet veröffentlicht, und Clay hat ihm am 18.03.2010 den Preis zuerkannt (er hat ihn abgelehnt). Die maschinelle Prüfung kam erst 2026: Lean-Formalisierungen liegen vor, eine unabhängige Bestätigung ist nicht belegt.",
      en: "Yes. Grigori Perelman posted the proof online in 2002 and 2003, several groups worked it out and published it in refereed form, and on 18 Mar 2010 Clay awarded him the prize (he declined it). Machine checking came only in 2026: Lean formalizations exist, but an independent confirmation is not documented.",
    },
  },
};
