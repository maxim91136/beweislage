# Warum die Regeln E und X nichts ausschließen – Beweisentwurf

**Stand:** Entwurf von DL 17, 04.12.2026. **Von Menschen geprüft: nein. Formal geprüft (Lean): nein.** Bis beides geschehen ist, gilt dieser Text als Behauptung mit Begründung, nicht als Beweis im Sinne der vier Stufen.

**Wozu:** Die Rechnungen S3, S4 und S7 benutzen die selbst hergeleiteten Regeln E und X; die Kontrollen S3K und S5 rechneten deshalb ohne sie neu, was sehr teuer ist. Ist der folgende Beweis richtig, braucht eine Kontrolle die Rechnung ohne Regeln nicht mehr, sondern nur noch Beweisprotokolle für dieselbe Formel. Der Text schließt außerdem eine Lücke, die alle bisherigen Aussagen der Form „mit k Gattern geht nicht, also mindestens k + 1“ betrifft (Schritt 1).

## Begriffe

Eine **Kette** über n Eingängen x₀ … x_{n−1} ist eine Folge von Gattern g_n, …, g_{n+k−1}. Gatter g_i verknüpft zwei verschiedene frühere Knoten j < l < i mit einer Verknüpfung f_i: {0,1}² → {0,1}. Die Formel aus S1 (`labor/s1/s1.py`, `kodierung`) verlangt genau k Gatter und zusätzlich:

- **(N) normal und echt:** f_i(0,0) = 0, und f_i ist weder konstant noch nur von einem Argument abhängig. Es bleiben fünf Verknüpfungen: UND, j∧¬l, ¬j∧l, ODER, XOR.
- **(V) verwendet:** Jedes Gatter wird von einem späteren Gatter verwendet oder ist ein Ausgang.
- **(Z) Ziele:** Jedes Ausgangsbit von SUM_n liegt an einem Gatter. Alle Bits von SUM_n sind normal (Wert 0 bei lauter Nullen), Bit 0 ist die Parität.
- **(R) Reihenfolge:** Verwendet g_{i+1} das Gatter g_i nicht, so ist sein Paar (l, j), größerer Knoten zuerst verglichen, nicht kleiner als das von g_i; bei gleichem Paar ist die Verknüpfung (als 3-Bit-Zahl) größer.
- **(S) erstes Gatter:** g_n verknüpft x₀ und x₁.

Dazu kommen die beiden Regeln aus `labor/s3/formel.py`:

- **(E)** Wird x_{e+1} zum ersten Mal in g_p verwendet, dann wurde x_e in einem Gatter g_q mit q ≤ p verwendet.
- **(X)** Wird ein Eingang x_e von genau einem Gatter verwendet, so ist dieses Gatter ein XOR.

**Zu zeigen (Satz):** Gibt es für SUM_n (n ≥ 2) irgendeinen Schaltkreis aus zweistelligen Gattern mit höchstens k Gattern, dann gibt es eine Kette mit genau k Gattern, die (N), (V), (Z), (R), (S), (E) und (X) erfüllt. Folglich: Ist die Formel mit allen Regeln für k unerfüllbar, braucht SUM_n mindestens k + 1 Gatter.

## Schritt 0: Ein kleinster Schaltkreis lässt sich normal und echt machen

Sei m ≤ k die kleinste Gatterzahl, mit der SUM_n geht, und C ein solcher Schaltkreis. Standard (Knuth, TAOCP 7.1.2): Jedes Gatter mit f(0,0) = 1 wird durch sein Gegenteil ersetzt, und jede Verwendung passt ihre Verknüpfung an; weil alle Ziele normal sind, braucht kein Ausgang eine Umkehrung. Die Gatterzahl bleibt. In einem kleinsten Schaltkreis ist kein Gatter konstant oder nur von einem Argument abhängig, und jedes Gatter wird verwendet; sonst ließe es sich entfernen. Außerdem berechnet kein Gatter eine konstante Funktion der Eingänge (sonst entfernen und seine Verwendungen vereinfachen). C erfüllt also (N), (V), (Z), und kein Knoten ist konstant.

## Schritt 1: Auffüllen auf genau k Gatter (Monotonie)

Die Formel verlangt *genau* k Gatter, die alle verwendet werden. Dass „mit k geht nicht“ auch „mit weniger geht nicht“ bedeutet, ist nicht selbstverständlich; das wurde in S3 bis S5 stillschweigend vorausgesetzt. Es gilt aber:

*Lemma 1.* Erfüllt eine Kette mit m Gattern (N), (V), (Z) und hat keinen konstanten Knoten, so gibt es eine mit m + 1 Gattern mit denselben Eigenschaften.

*Beweis.* Ein Schaltkreis nur aus XOR-Gattern berechnet nur Funktionen, die über GF(2) linear sind; Bit 1 von SUM_n (n ≥ 2) ist es nicht. Also gibt es ein Gatter p = f(a, b) mit f ∈ {UND, a∧¬b, ¬a∧b, ODER}. Für UND und a∧¬b gilt p ⇒ a, also UND(p, a) = p; für ¬a∧b gilt p ⇒ b, also UND(p, b) = p; für ODER gilt a ⇒ p, also ODER(p, a) = p. Füge direkt hinter p ein neues Gatter p′ mit dieser Verknüpfung ein und lenke alle bisherigen Verwendungen von p (und einen Ausgang an p) auf p′ um. p′ berechnet dieselbe Funktion wie p, also bleiben alle Ausgänge gleich. p wird jetzt von p′ verwendet, p′ wie p vorher: (V) gilt. p′ ist normal und echt: (N) gilt. Neue konstante Knoten entstehen nicht. ∎

Wiederholt angewandt ergibt das eine Kette D mit genau k Gattern, (N), (V), (Z), ohne konstanten Knoten.

## Schritt 2: Regel X gilt in D

*Lemma 2.* In einer Kette ohne konstanten Knoten, die die Parität von x₀ … x_{n−1} berechnet: Wird x_e von genau einem Gatter p verwendet, so ist p ein XOR.

*Beweis.* p verknüpft x_e mit einem Knoten y. y hängt nicht von x_e ab, denn jeder Weg von x_e führt durch p, und y liegt vor p. Ändert man nur x_e, so ändern sich höchstens p und was von p abhängt. Die Parität ändert sich bei jeder Belegung β der übrigen Eingänge, wenn x_e kippt. Also muss p bei jeder β von x_e abhängen: f(0, y(β)) ≠ f(1, y(β)) (Reihenfolge der Argumente sinngemäß). y ist nicht konstant, nimmt also beide Werte an; damit hängt f für beide Werte von y vom Argument x_e ab. Unter den fünf normalen echten Verknüpfungen erfüllt das nur XOR. ∎

Die Bedingung „Eingang wird von genau einem Gatter verwendet“ und die Verknüpfung eines Gatters ändern sich nicht, wenn man Eingänge umbenennt oder unabhängige Gatter umordnet. (X) bleibt in Schritt 3 also erhalten. Das Auffüllen in Schritt 1 kann die Zahl der Verwendungen eines Eingangs nur erhöhen (p′ verwendet a oder b zusätzlich); ein Eingang, der danach genau einmal verwendet wird, wurde schon vorher genau einmal verwendet, mit demselben Gatter. Daher genügt es, Lemma 2 auf D anzuwenden: D hat keinen konstanten Knoten.

## Schritt 3: Eine Kette mit (R), (S) und (E) (kleinster Vertreter)

Betrachte alle Ketten, die aus D durch (a) Umbenennen der Eingänge und (b) Umordnen der Gatter entstehen, wobei jede Reihenfolge erlaubt ist, in der jedes Gatter nach seinen beiden Argumenten kommt. Die Verknüpfung wird beim Umbenennen so angepasst, dass das Gatter dieselbe Funktion berechnet (vertauschte Argumente: Tabelle spiegeln). SUM_n ändert sich beim Umbenennen der Eingänge nicht, also erfüllen alle diese Ketten (Z), ebenso (N), (V) und (X). Jedem Gatter g_i ordnen wir den Schlüssel (l, j, f_i) zu (größerer Knoten, kleinerer Knoten, Verknüpfung als 3-Bit-Zahl), der Kette die Folge der Schlüssel. Sei K die Kette mit der lexikographisch kleinsten Folge. Es gibt sie, weil die Menge endlich ist.

- **(R):** Verwendet g_{i+1} das Gatter g_i nicht, so darf man die beiden tauschen. Wäre der Schlüssel von g_{i+1} kleiner, wäre die getauschte Kette kleiner (alle früheren Schlüssel gleich, an Stelle i kleiner). Widerspruch. (Die Nummern späterer Gatter ändern sich beim Tausch nicht, weil nur zwei benachbarte Plätze getauscht werden; Verweise auf g_i und g_{i+1} werden mitgetauscht, betreffen aber erst spätere Schlüssel.)
- **(S):** Das erste Gatter kann nur zwei Eingänge verknüpfen. Durch Umbenennen werden es x₀ und x₁, Schlüssel (1, 0, ·), der kleinstmögliche. Also hat K ihn.
- **(E):** Angenommen, x_b wird in K zum ersten Mal in g_t verwendet, und es gibt a < b, sodass x_a in keinem Gatter vor oder gleich g_t vorkommt. Vertausche die Namen x_a und x_b. Alle Schlüssel vor g_t bleiben gleich (dort kommen weder x_a noch x_b vor). In g_t wird x_b durch x_a ersetzt; das andere Argument c ist weder x_a noch x_b. Fall c < a: (b, c) wird zu (a, c), kleiner. Fall a < c < b: (b, c) wird zu (c, a), kleiner, weil c < b. Fall c > b: (c, b) wird zu (c, a), kleiner. Die neue Kette ist also kleiner. Widerspruch. Weil der Widerspruch für jedes a < b gilt, insbesondere für a = b − 1, gilt (E).

K erfüllt damit alle sieben Bedingungen. Das beweist den Satz. ∎

## Was noch zu prüfen ist

1. **Abgleich mit dem Code:** Entsprechen (R), (E), (X) genau den Klauseln in `labor/s1/s1.py` (`_reihenfolge`, `_gleiches_paar`) und `labor/s3/formel.py`? Besonders: Vergleicht `_gleiches_paar` die Verknüpfung in derselben Bitreihenfolge wie hier, und passt die Spiegelung der Tabelle beim Umbenennen dazu?
2. **Zerlegung:** `labor/s3/s3.py` (`kinder`) nutzt (R) und (E) zum Aufzählen. Weil zu jeder Zerlegung eine Restfrage „geht nicht“ ergeben muss, hängt die Vollständigkeit nicht an `kinder`; trotzdem gegenlesen.
3. **Gegenlesen durch Menschen** und, wenn möglich, **Formalisierung in Lean**.
4. **Lücke aus Schritt 1 nachtragen:** Die Aussagen „mindestens 13“ (S3, S3K, S5) und „vorläufig mindestens 14“ (S4) hängen an Lemma 1. Es ist kurz und elementar; bis zur Prüfung sollte es bei den Ergebnissen als Begründung genannt werden.

Ist das alles bestätigt, braucht eine Kontrolle von S4 oder S7 keine Rechnung ohne Regeln mehr, sondern nur Beweisprotokolle (DRAT) für dieselbe Formel, geprüft mit drat-trim: grob das Zwei- bis Dreifache der ursprünglichen Rechnung.
