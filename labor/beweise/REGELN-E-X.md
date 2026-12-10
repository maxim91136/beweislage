# Warum die Regeln E und X nichts ausschließen – Beweisentwurf

**Stand:** Entwurf des Labors, 04.12.2026, überarbeitet nach der unabhängigen Prüfung (Claude Fable als Gutachter, Prüfung von Commit `8bc2188`, Befunde siehe unten). **Von Menschen geprüft: nein. Formal geprüft (Lean): nein.** Bis beides geschehen ist, gilt dieser Text als Behauptung mit Begründung, nicht als Beweis im Sinne der vier Stufen.

**Wozu:** Die Rechnungen S3, S4 und S7 benutzen die selbst hergeleiteten Regeln E und X; die Kontrollen S3K und S5 rechneten deshalb ohne sie neu, was sehr teuer ist. Ist der folgende Beweis richtig, braucht eine Kontrolle die Rechnung ohne Regeln nicht mehr, sondern nur noch Beweisprotokolle für dieselbe Formel. Der Text schließt außerdem eine Lücke, die alle bisherigen Aussagen der Form „mit k Gattern geht nicht, also mindestens k + 1“ betrifft (Schritt 1).

## Begriffe

**Schaltkreismodell:** zweistellige Gatter mit beliebiger der 16 Verknüpfungen, Ausgänge unnegiert an Knoten; gezählt werden die Gatter.

Eine **Kette** über n Eingängen x₀ … x_{n−1} ist eine Folge von Gattern g_n, …, g_{n+k−1}. Gatter g_i verknüpft zwei verschiedene frühere Knoten j < l < i mit einer Verknüpfung f_i: {0,1}² → {0,1}; erstes Argument ist der kleinere Knoten j. Als **3-Bit-Zahl** schreiben wir f_i als 4·f(0,1) + 2·f(1,0) + f(1,1), wie der Code (`_gleiches_paar`). Damit gilt UND (1) < j∧¬l (2) < ¬j∧l (4) < XOR (6) < ODER (7). **Spiegeln** einer Verknüpfung (Argumente vertauschen) tauscht f(0,1) und f(1,0), also die Werte 2 und 4; es ist nicht ordnungstreu, aber (N) und (X) bleiben erhalten. Die Formel aus S1 (`labor/s1/s1.py`, `kodierung`) verlangt genau k Gatter und zusätzlich:

- **(N) normal und echt:** f_i(0,0) = 0, und f_i ist weder konstant noch nur von einem Argument abhängig. Es bleiben fünf Verknüpfungen: UND, j∧¬l, ¬j∧l, ODER, XOR.
- **(V) verwendet:** Jedes Gatter wird von einem späteren Gatter verwendet oder ist ein Ausgang.
- **(Z) Ziele:** Jedes Ausgangsbit von SUM_n liegt an einem Gatter. Alle Bits von SUM_n sind normal (Wert 0 bei lauter Nullen), Bit 0 ist die Parität.
- **(R) Reihenfolge:** Verwendet g_{i+1} das Gatter g_i nicht, so ist sein Paar (l, j), größerer Knoten zuerst verglichen, nicht kleiner als das von g_i; bei gleichem Paar ist die Verknüpfung (als 3-Bit-Zahl) größer.
- **(S) erstes Gatter:** g_n verknüpft x₀ und x₁.
- **(D) keine Doppelten:** Keine zwei Gatter haben dasselbe Paar und dieselbe Verknüpfung. (D) steht nicht als eigene Klausel im Code, wird aber gebraucht, weil (R) bei gleichem Paar *echt* größer verlangt (`_gleiches_paar` verbietet Gleichheit). Ohne (D) ist (R) nicht immer erreichbar: Ein Volladdierer, der x₀⊕x₁ zweimal baut und beide Kopien verwendet, erfüllt (N), (V), (Z), aber kein Vertreter seiner Klasse erfüllt (R) (Gegenbeispiel der unabhängigen Prüfung). Der Satz im Docstring von `_reihenfolge`, jede Kette lasse sich so umordnen, gilt deshalb nur für Ketten mit (D).

Dazu kommen die beiden Regeln aus `labor/s3/formel.py`:

- **(E)** Wird x_{e+1} zum ersten Mal in g_p verwendet, dann wurde x_e in einem Gatter g_q mit q ≤ p verwendet.
- **(X)** Wird ein Eingang x_e von genau einem Gatter verwendet, so ist dieses Gatter ein XOR.

**Zu zeigen (Satz):** Gibt es für SUM_n (n ≥ 2) irgendeinen Schaltkreis aus zweistelligen Gattern mit höchstens k Gattern, dann gibt es eine Kette mit genau k Gattern, die (N), (V), (Z), (R), (S), (E) und (X) erfüllt. Folglich: Ist die Formel mit allen Regeln für k unerfüllbar, braucht SUM_n mindestens k + 1 Gatter.

## Schritt 0: Ein kleinster Schaltkreis lässt sich normal und echt machen

Sei m ≤ k die kleinste Gatterzahl, mit der SUM_n geht, und C ein solcher Schaltkreis. Standard (Knuth, TAOCP 7.1.2): Der Reihe nach wird jeder Knoten, der bei lauter Nullen den Wert 1 hat, durch sein Gegenteil ersetzt, und jede Verwendung passt ihre Verknüpfung an; weil alle Ziele normal sind, braucht kein Ausgang eine Umkehrung. Die Gatterzahl bleibt. In einem kleinsten Schaltkreis gilt: Kein Gatter ist konstant oder nur von einem Argument abhängig, jedes Gatter wird verwendet, kein Knoten berechnet eine konstante Funktion der Eingänge, und keine zwei Gatter haben dasselbe Paar und dieselbe Verknüpfung (sonst zusammenlegen). Andernfalls ließe sich ein Gatter entfernen; dieses Entfernen ist rekursiv, weil nach dem Umlenken ein Gatter h(a, a) entstehen kann, das wieder entfällt. Für n ≥ 2 liegt dabei kein Ausgang an einem Eingang oder einer Konstanten, weil jedes Bit von SUM_n von mindestens zwei Eingängen abhängt bzw. nicht konstant ist. C erfüllt also (N), (V), (Z), (D), und kein Knoten ist konstant.

## Schritt 1: Auffüllen auf genau k Gatter (Monotonie)

Die Formel verlangt *genau* k Gatter, die alle verwendet werden. Dass „mit k geht nicht“ auch „mit weniger geht nicht“ bedeutet, ist nicht selbstverständlich; das wurde in S3 bis S5 stillschweigend vorausgesetzt. Es gilt aber:

*Lemma 1.* Erfüllt eine Kette mit m Gattern (N), (V), (Z), (D) und hat keinen konstanten Knoten, so gibt es eine mit m + 1 Gattern mit denselben Eigenschaften.

*Beweis.* Ein Schaltkreis nur aus XOR-Gattern berechnet nur Funktionen, die über GF(2) linear sind; Bit 1 von SUM_n (n ≥ 2) ist es nicht. Also gibt es ein Gatter p = f(a, b) mit f ∈ {UND, a∧¬b, ¬a∧b, ODER}. Für UND und a∧¬b gilt p ⇒ a, also UND(p, a) = p; für ¬a∧b gilt p ⇒ b, also UND(p, b) = p; für ODER gilt a ⇒ p, also ODER(p, a) = p. Füge direkt hinter p ein neues Gatter p′ mit dieser Verknüpfung ein und lenke alle bisherigen Verwendungen von p (und einen Ausgang an p) auf p′ um. p′ berechnet dieselbe Funktion wie p, also bleiben alle Ausgänge gleich. p wird jetzt von p′ verwendet, p′ wie p vorher: (V) gilt. p′ ist normal und echt: (N) gilt. Neue konstante Knoten entstehen nicht. (D) bleibt: p′ ist nach dem Umlenken der einzige Verwender von p, sein Paar kommt also sonst nirgends vor; die umgelenkten Gatter unterschieden sich vorher untereinander und tun es weiter. Weil p′ direkt hinter p steht, bleibt die Argumentreihenfolge (kleinerer Knoten zuerst) der umgelenkten Gatter erhalten. ∎

Wiederholt angewandt ergibt das eine Kette D mit genau k Gattern, (N), (V), (Z), (D), ohne konstanten Knoten.

## Schritt 2: Regel X gilt in D

*Lemma 2.* In einer Kette mit (N) ohne konstanten Knoten, die die Parität von x₀ … x_{n−1} berechnet: Wird x_e von genau einem Gatter p verwendet, so ist p ein XOR.

*Beweis.* p verknüpft x_e mit einem Knoten y. y hängt nicht von x_e ab, denn jeder Weg von x_e führt durch p, und y liegt vor p. Ändert man nur x_e, so ändern sich höchstens p und was von p abhängt. Die Parität ändert sich bei jeder Belegung β der übrigen Eingänge, wenn x_e kippt. Also muss p bei jeder β von x_e abhängen: f(0, y(β)) ≠ f(1, y(β)) (Reihenfolge der Argumente sinngemäß). y ist nicht konstant, nimmt also beide Werte an; damit hängt f für beide Werte von y vom Argument x_e ab. Unter den fünf normalen echten Verknüpfungen erfüllt das nur XOR. ∎

Lemma 2 wird direkt auf die Kette K aus Schritt 3 angewandt: K hat (N), berechnet die Parität und hat keinen konstanten Knoten (Umbenennen und Umordnen erzeugen keinen).

## Schritt 3: Eine Kette mit (R), (S) und (E) (kleinster Vertreter)

Betrachte alle Ketten, die aus D durch (a) Umbenennen der Eingänge und (b) Umordnen der Gatter entstehen, wobei jede Reihenfolge erlaubt ist, in der jedes Gatter nach seinen beiden Argumenten kommt. Ändert sich dabei, welches Argument eines Gatters der kleinere Knoten ist, wird seine Tabelle gespiegelt, damit es dieselbe Funktion berechnet; das gilt beim Umbenennen ebenso wie beim Umordnen (ein späteres Gatter kann beide getauschten Nachbarn verwenden). SUM_n ändert sich beim Umbenennen der Eingänge nicht, also erfüllen alle diese Ketten (Z), ebenso (N), (V), (D) und, weil kein Knoten konstant wird, die Voraussetzungen von Lemma 2. Jedem Gatter g_i ordnen wir den Schlüssel (l, j, f_i) zu (größerer Knoten, kleinerer Knoten, Verknüpfung als 3-Bit-Zahl), der Kette die Folge der Schlüssel. Sei K die Kette mit der lexikographisch kleinsten Folge. Es gibt sie, weil die Menge endlich ist.

- **(R):** Verwendet g_{i+1} das Gatter g_i nicht, so darf man die beiden tauschen. Wäre der Schlüssel von g_{i+1} kleiner, wäre die getauschte Kette kleiner (alle früheren Schlüssel gleich, an Stelle i kleiner; die Schlüssel der beiden getauschten Gatter selbst ändern sich nicht, denn ihre Argumente liegen vor Stelle i, also wird nichts gespiegelt). Widerspruch. Also ist der Schlüssel von g_{i+1} mindestens so groß wie der von g_i. Gleich kann er nicht sein, denn das hieße gleiches Paar und gleiche Verknüpfung, was (D) ausschließt. Also ist er echt größer, wie `_gleiches_paar` verlangt. (Die Nummern späterer Gatter ändern sich beim Tausch nicht, weil nur zwei benachbarte Plätze getauscht werden; Verweise auf g_i und g_{i+1} werden mitgetauscht, betreffen aber erst spätere Schlüssel.)
- **(S):** Das erste Gatter kann nur zwei Eingänge verknüpfen. Durch Umbenennen werden es x₀ und x₁, Schlüssel (1, 0, ·), der kleinstmögliche. Also hat K ihn.
- **(E):** Angenommen, x_b wird in K zum ersten Mal in g_t verwendet, und es gibt a < b, sodass x_a in keinem Gatter vor oder gleich g_t vorkommt. Vertausche die Namen x_a und x_b. Alle Schlüssel vor g_t bleiben gleich (dort kommen weder x_a noch x_b vor). In g_t wird x_b durch x_a ersetzt; das andere Argument c ist weder x_a noch x_b. Fall c < a: (b, c) wird zu (a, c), kleiner. Fall a < c < b: (b, c) wird zu (c, a), kleiner, weil c < b. Fall c > b: (c, b) wird zu (c, a), kleiner. Die neue Kette ist also kleiner. Widerspruch. Weil der Widerspruch für jedes a < b gilt, insbesondere für a = b − 1, gilt (E).

Bei (S) und (E) entscheidet schon das Paar über den kleineren Schlüssel; dass Spiegeln die Ordnung der Verknüpfungen nicht erhält, spielt dort keine Rolle. K erfüllt außerdem (X) nach Lemma 2. K erfüllt damit alle Bedingungen. Das beweist den Satz. ∎

## Was noch zu prüfen ist

1. **Abgleich mit dem Code:** Von der unabhängigen Prüfung durchgeführt, ohne Abweichung: (N) mit den drei Klauseln in `_gatter`, (V), (Z) (der Code verlangt genau ein Gatter je Ausgang, unschädlich), (R) samt gleichem Paar strikt (alle 25 Paare per SAT geprüft), (S), (E) (die Klausel gilt für jede Verwendung von x_{e+1}, gleichwertig), (X) als Tabelle (1, 1, 0). Die unabhängige Prüfung hat außerdem die Konstruktion für n = 2, 3, 4 nachgebaut (alle kleinsten Ketten, aufgefüllt, kleinster Vertreter) und gegen die Klauseln geprüft: alle Fälle bestanden; nicht geprüft für n = 5, 6.
2. **Zerlegung:** `labor/s3/s3.py` (`kinder`) nutzt (R) und (E) zum Aufzählen. Weil zu jeder Zerlegung eine Restfrage „geht nicht“ ergeben muss, hängt die Vollständigkeit nicht an `kinder`; trotzdem gegenlesen.
3. **Gegenlesen durch Menschen** und, wenn möglich, **Formalisierung in Lean**.
4. **Lücke aus Schritt 1 nachtragen:** Die Aussagen „mindestens 13“ (S3, S3K, S5) und „vorläufig mindestens 14“ (S4) hängen an Lemma 1. Auch S5 ist nicht regelfrei: Es enthält weiter (R), (S) und „genau k“; Lemma 1 und die Invariante (D) betreffen also auch diese Kontrolle.
5. **Was weder dieser Beweis noch drat-trim abdeckt:** dass `kodierung` eine Kette richtig in Klauseln übersetzt (`_rechnen`, `_ziel`). drat-trim prüft nur, dass die Klauselmenge unerfüllbar ist. Diese Übersetzung ist bisher nur an bekannten Werten getestet (P1, SUM_3 = 5, SUM_4 = 9, SUM_5 = 11).

Ist das alles bestätigt, braucht eine Kontrolle von S4 oder S7 keine Rechnung ohne Regeln mehr, sondern nur Beweisprotokolle (DRAT) für dieselbe Formel, geprüft mit drat-trim: grob das Zwei- bis Dreifache der ursprünglichen Rechnung.

## Unabhängige Prüfung (04.12.2026)

Urteil: „Der Satz hält nach meinem Nachvollzug, der Entwurf beweist ihn aber so noch nicht.“ Befunde und wie sie eingearbeitet sind:

| Befund | Eingearbeitet |
|---|---|
| (R) verlangt bei gleichem Paar „echt größer“, der Beweis lieferte nur „nicht kleiner“; Gegenbeispiel Volladdierer mit doppeltem XOR | Invariante (D), in Schritt 0, Lemma 1 und Schritt 3 nachgeführt |
| Spiegeln auch beim Umordnen | Schritt 3 |
| Bitreihenfolge der Verknüpfung nicht definiert; Spiegeln nicht ordnungstreu | Begriffe; Schluss von Schritt 3 |
| Normalisieren der Reihe nach; Entfernen rekursiv; n ≥ 2 | Schritt 0 |
| Schaltkreismodell nicht genannt | Begriffe |
| Umweg in Schritt 2 überflüssig, (N) als Voraussetzung von Lemma 2 | Schritt 2 |
| S5 ist nicht regelfrei; DRAT prüft nur die Klauselmenge | „Was noch zu prüfen ist“, Punkte 4 und 5 |

Das Prüfskript der unabhängigen Prüfung liegt unverändert als [`nachvollzug.py`](nachvollzug.py) bei. Aufruf vom Repo-Wurzelverzeichnis: `python3 -I labor/beweise/nachvollzug.py .` (braucht python-sat mit CaDiCaL 1.5.3, Laufzeit unter einer Minute, fester Zufallswert 4122026). Es prüft vier Dinge: (A) die Klauseln des Codes erlauben genau die fünf Verknüpfungen und bei gleichem Paar genau „echt größer“; (B) die Formel mit allen Regeln findet für n = 2, 3, 4 das bekannte kleinste k und jedes größere; (D) das Gegenbeispiel mit doppeltem Gatter hat keinen Vertreter mit (R); (C) die Konstruktion des Beweises (auffüllen, kleinster Vertreter) liefert für n = 2, 3, 4 stets eine Kette, die die Code-Formel erfüllt. Das Labor hat es am 04.12.2026 auf Commit nach `89beb94` selbst laufen lassen, alle Teile bestanden; die Ausgabe steht in [`nachvollzug-ausgabe.txt`](nachvollzug-ausgabe.txt). Das ist ein Indiz für kleine n, kein Beweis für n = 6.
