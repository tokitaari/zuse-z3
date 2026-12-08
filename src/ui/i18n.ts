/**
 * Texte der Oberfläche auf Deutsch und Englisch.
 * Erklärungen haben zwei Stufen: `short` für Einsteiger, `deep` zum Vertiefen.
 */

export type Lang = 'de' | 'en';

type Pair = { de: string; en: string };

export const UI = {
  title: { de: 'Zuse Z3 – Simulator', en: 'Zuse Z3 – Simulator' },
  subtitle: {
    de: 'Der erste funktionsfähige programmgesteuerte Rechner der Welt, Berlin 1941',
    en: "The world's first working programmable computer, Berlin 1941",
  },
  keyboard: { de: 'Tastatur', en: 'Keyboard' },
  lamps: { de: 'Lampenfeld', en: 'Lamp display' },
  exponent: { de: 'Exponent', en: 'Exponent' },
  sign: { de: 'Vorzeichen', en: 'Sign' },
  enter: { de: 'Eingabe', en: 'Enter' },
  acknowledge: { de: 'Weiter', en: 'Continue' },
  clearKeys: { de: 'Löschen', en: 'Clear' },
  controls: { de: 'Bedienung', en: 'Controls' },
  start: { de: 'Start', en: 'Start' },
  stop: { de: 'Halt', en: 'Stop' },
  stepBtn: { de: 'Einzelschritt', en: 'Single step' },
  reset: { de: 'Zurücksetzen', en: 'Reset' },
  speed: { de: 'Tempo', en: 'Speed' },
  speedOriginal: { de: 'Original (5,33 Hz)', en: 'Original (5.33 Hz)' },
  speedFast: { de: 'Schnell (×20)', en: 'Fast (×20)' },
  speedInstant: { de: 'Sofort', en: 'Instant' },
  loop: { de: 'Ringstreifen', en: 'Tape loop' },
  tape: { de: 'Lochstreifen', en: 'Punched tape' },
  editor: { de: 'Programm', en: 'Program' },
  punch: { de: 'Streifen stanzen', en: 'Punch tape' },
  registers: { de: 'Register', en: 'Registers' },
  memory: { de: 'Speicher', en: 'Memory' },
  showInternals: { de: 'Innenleben zeigen', en: 'Show internals' },
  cycles: { de: 'Takte', en: 'Cycles' },
  time: { de: 'Zeit auf der Z3', en: 'Time on the Z3' },
  help: { de: 'Erklärung', en: 'Explanation' },
  more: { de: 'Genauer', en: 'In depth' },
  less: { de: 'Kürzer', en: 'Shorter' },
  close: { de: 'Schließen', en: 'Close' },
  lampZero: { de: 'Null', en: 'Zero' },
  lampInf: { de: '∞', en: '∞' },
  lampUndef: { de: 'unbestimmt', en: 'undefined' },
  lampOverflow: { de: 'zu groß', en: 'too large' },
  stateReady: { de: 'bereit', en: 'ready' },
  stateRunning: { de: 'läuft', en: 'running' },
  stateWaitingForInput: { de: 'wartet auf Eingabe (Lu)', en: 'waiting for input (Lu)' },
  stateShowingOutput: { de: 'zeigt Ergebnis (Ld) – ablesen und „Weiter“', en: 'showing result (Ld) – read it, then "Continue"' },
  stateHalted: { de: 'angehalten: Ausnahme', en: 'halted: exception' },
  stateFinished: { de: 'Streifenende', en: 'end of tape' },
  stateInvalid: { de: 'angehalten: ungültiges Lochmuster', en: 'halted: invalid hole pattern' },
  parseError: { de: 'Fehler im Programm', en: 'Program error' },
  emptyCell: { de: 'leer', en: 'empty' },
  examples: { de: 'Beispiele', en: 'Examples' },
  firstSteps: { de: 'Erste Schritte', en: 'First steps' },
} satisfies Record<string, Pair>;

export type UiKey = keyof typeof UI;

export interface Topic {
  title: Pair;
  short: Pair;
  deep: Pair;
}

/** Erklärtexte, aufrufbar über die ?-Knöpfe. HTML ist erlaubt (eigene Inhalte). */
export const TOPICS: Record<string, Topic> = {
  firstSteps: {
    title: { de: 'Erste Schritte: 3 + 4 wie 1941', en: 'First steps: 3 + 4 like in 1941' },
    short: {
      de: '<ol><li>Rechts unter <b>Beispiele</b> ist „Addition: a + b“ gewählt. Der Lochstreifen daneben enthält vier Befehle: <code>Lu Lu Ls1 Ld</code>.</li><li>Drück <b>Start</b>. Die Z3 liest <code>Lu</code> und wartet: Die Tastatur leuchtet gelb auf.</li><li>Tippe <b>3 0 0 0</b> (eine Taste je Spalte), Exponent <b>0</b>, dann <b>Eingabe</b>. Das bedeutet 3,000.</li><li>Beim zweiten <code>Lu</code> tippst du <b>4 0 0 0</b> und <b>Eingabe</b>.</li><li>Die Z3 addiert und zeigt bei <code>Ld</code> das Ergebnis im Lampenfeld: 07,000 · 10⁰ = 7. Drück <b>Weiter</b>.</li></ol><p>Unten siehst du, wie viele Takte das gedauert hat und wie lange die echte Z3 gebraucht hätte. Jeder <b>?</b>-Knopf erklärt ein Teil der Maschine.</p>',
      en: '<ol><li>On the right under <b>Examples</b>, "Addition: a + b" is selected. The punched tape next to it holds four instructions: <code>Lu Lu Ls1 Ld</code>.</li><li>Press <b>Start</b>. The Z3 reads <code>Lu</code> and waits: the keyboard is highlighted in yellow.</li><li>Type <b>3 0 0 0</b> (one key per column), exponent <b>0</b>, then <b>Enter</b>. That means 3.000.</li><li>At the second <code>Lu</code> type <b>4 0 0 0</b> and <b>Enter</b>.</li><li>The Z3 adds and, at <code>Ld</code>, shows the result on the lamps: 07.000 · 10⁰ = 7. Press <b>Continue</b>.</li></ol><p>Below you see how many cycles this took and how long the real Z3 would have needed. Every <b>?</b> button explains a part of the machine.</p>',
    },
    deep: {
      de: '<p>Danach lohnt sich: <b>Einzelschritt</b> statt Start, um jeden Befehl einzeln zu sehen, und <b>Innenleben zeigen</b>, um R1, R2 und den Speicher zu beobachten. Das Beispiel „Polynom“ zeigt, wie man mit nur zwei Registern und dem Speicher größere Formeln rechnet; „Ausnahme: 0 / 0“ zeigt die Ausnahmelampen.</p><p>Eigene Programme schreibst du in das Feld <b>Programm</b>, ein Befehl pro Zeile, Kommentare nach <code>;</code>. <b>Streifen stanzen</b> übernimmt sie auf den Lochstreifen.</p>',
      en: '<p>Next, try <b>Single step</b> instead of Start to see each instruction on its own, and <b>Show internals</b> to watch R1, R2 and memory. The "Polynomial" example shows how to compute larger formulas with just two registers and memory; "Exception: 0 / 0" shows the exception lamps.</p><p>Write your own programs in the <b>Program</b> box, one instruction per line, comments after <code>;</code>. <b>Punch tape</b> transfers them to the tape.</p>',
    },
  },
  overview: {
    title: { de: 'Was ist die Z3?', en: 'What is the Z3?' },
    short: {
      de: '<p>Konrad Zuse baute die Z3 in seiner Berliner Wohnung und stellte sie am 12. Mai 1941 vor. Sie rechnete mit rund 2000 Telefonrelais, die bei jeder Rechnung hörbar klackerten. Ein Programm las sie von gelochtem Kinofilm, Zahlen tippte man an dieser Konsole ein.</p><p>Das Original wurde 1943 bei einem Bombenangriff zerstört. Was du hier siehst, ist eine Nachbildung, die genauso rechnet wie das Original.</p>',
      en: '<p>Konrad Zuse built the Z3 in his Berlin flat and presented it on 12 May 1941. It computed with about 2,000 telephone relays that clicked audibly on every calculation. It read its program from punched movie film; numbers were typed in at this console.</p><p>The original was destroyed in a bombing raid in 1943. What you see here is a replica that computes exactly like the original.</p>',
    },
    deep: {
      de: '<p>Die Z3 hat die Bausteine heutiger Rechner: ein Rechenwerk (ca. 600 Relais), einen Speicher (64 Worte, ca. 1400 Relais), ein Leitwerk, das Befehle vom Lochstreifen liest, und Ein-/Ausgabe. Sie rechnet binär und in Gleitkomma, was erst Jahrzehnte später Standard wurde.</p><p>Es fehlt ihr ein bedingter Sprung. Ein Programm läuft daher immer gleich ab; Schleifen entstehen, indem man den Filmstreifen zu einem Ring klebt. Raúl Rojas zeigte 1998, dass die Z3 mit Tricks trotzdem im Prinzip Turing-vollständig ist.</p><p>Diese Simulation folgt R. Rojas: <a href="https://www.inf.fu-berlin.de/inst/ag-ki/rojas_home/documents/1996/Konrad_Zuses_Legacy.pdf" target="_blank" rel="noopener"><em>Konrad Zuse\'s Legacy: The Architecture of the Z1 and Z3</em></a>, IEEE Annals of the History of Computing 19(2), 1997. Das Aussehen der Konsole orientiert sich am Nachbau von 1961 im Deutschen Museum; die Funktion folgt dem Original von 1941.</p>',
      en: '<p>The Z3 has the building blocks of today\'s computers: an arithmetic unit (about 600 relays), memory (64 words, about 1,400 relays), a control unit reading instructions from punched tape, and input/output. It computes in binary floating point, which became standard only decades later.</p><p>It lacks a conditional branch, so a program always runs the same way; loops are made by gluing the film strip into a ring. In 1998 Raúl Rojas showed that, with tricks, the Z3 is in principle Turing complete.</p><p>This simulation follows R. Rojas: <a href="https://www.inf.fu-berlin.de/inst/ag-ki/rojas_home/documents/1996/Konrad_Zuses_Legacy.pdf" target="_blank" rel="noopener"><em>Konrad Zuse\'s Legacy: The Architecture of the Z1 and Z3</em></a>, IEEE Annals of the History of Computing 19(2), 1997. The console looks like the 1961 replica in the Deutsches Museum; its function follows the 1941 original.</p>',
    },
  },
  keyboard: {
    title: { de: 'Die Tastatur', en: 'The keyboard' },
    short: {
      de: '<p>Wenn die Maschine den Befehl <b>Lu</b> liest, hält sie an und wartet auf eine Zahl. In jeder der vier Spalten drückst du eine Ziffer, dann wählst du den Exponenten und das Vorzeichen und drückst <b>Eingabe</b>.</p><p>Beispiel: 2 5 0 0 mit Exponent +1 bedeutet 2,500 · 10¹ = 25.</p>',
      en: '<p>When the machine reads the instruction <b>Lu</b>, it stops and waits for a number. Press one digit in each of the four columns, choose the exponent and sign, then press <b>Enter</b>.</p><p>Example: 2 5 0 0 with exponent +1 means 2.500 · 10¹ = 25.</p>',
    },
    deep: {
      de: '<p>Die Tastatur der Z3 erinnert an eine Registrierkasse: Je Spalte rastet genau eine Ziffer ein. Die vier Ziffern bilden die Mantisse d,ddd, die Exponententasten −8 bis +8 die Zehnerpotenz. Eingebbar sind also 1 · 10⁻⁸ bis 9,999 · 10⁸.</p><p>Die Z3 wandelt die Dezimalzahl selbst in ihr Binärformat um: Ziffer für Ziffer wird mit 10 multipliziert und addiert, danach je Exponentenstufe noch einmal mit 10 oder 0,1 multipliziert. Das dauert 9 + 4·|e| Takte, bei Exponent −8 also 41 Takte oder fast 8 Sekunden.</p><p>Der Münchner Nachbau von 1961 hat mehr Exponententasten; die Simulation bleibt beim Original von 1941.</p>',
      en: '<p>The Z3 keyboard resembles a cash register: exactly one digit latches in each column. The four digits form the mantissa d.ddd, the exponent keys −8 to +8 the power of ten. So 1 · 10⁻⁸ to 9.999 · 10⁸ can be entered.</p><p>The Z3 converts the decimal number into binary itself: digit by digit it multiplies by 10 and adds, then multiplies by 10 or 0.1 once per exponent step. This takes 9 + 4·|e| cycles, so 41 cycles or almost 8 seconds for exponent −8.</p><p>The 1961 Munich replica has more exponent keys; the simulation keeps to the 1941 original.</p>',
    },
  },
  lamps: {
    title: { de: 'Das Lampenfeld', en: 'The lamp display' },
    short: {
      de: '<p>Beim Befehl <b>Ld</b> zeigt die Z3 ihr Ergebnis mit Lampen: In jeder Spalte leuchtet eine Ziffer. Dazu leuchten Exponent und Vorzeichen. Die Maschine wartet, bis du das Ergebnis abgeschrieben und <b>Weiter</b> gedrückt hast. Einen Drucker hatte die Z3 nicht.</p>',
      en: '<p>On the instruction <b>Ld</b> the Z3 shows its result with lamps: one digit lights up in each column, plus exponent and sign. The machine waits until you have written down the result and pressed <b>Continue</b>. The Z3 had no printer.</p>',
    },
    deep: {
      de: '<p>Die Anzeige hat fünf Stellen. Die erste kann nur 0 oder 1 zeigen, das Komma sitzt nach der zweiten. Größter Wert ist 19,999 · 10⁸, kleinster 00,001 · 10⁻⁸. Für die Ausgabe teilt oder multipliziert die Z3 so lange mit 10, bis die Zahl zwischen 1 und 10 liegt; das kostet wieder 9 + 4·|e| Takte.</p><p>Links liegen die Ausnahmelampen: Null, Unendlich und „unbestimmt“. Die Rechenbefehle schneiden ab, statt zu runden. Nach mehreren Rechnungen kann die letzte Stelle deshalb um eins zu klein sein, z. B. 0,9999 statt 1,000. Eine eingetippte Zahl wird aber immer unverändert wieder angezeigt.</p>',
      en: '<p>The display has five digits. The first can only show 0 or 1, and the decimal point sits after the second. The largest value is 19.999 · 10⁸, the smallest 00.001 · 10⁻⁸. For output the Z3 divides or multiplies by 10 until the number lies between 1 and 10, again costing 9 + 4·|e| cycles.</p><p>On the left are the exception lamps: zero, infinity and "undefined". Arithmetic instructions truncate rather than round, so after several operations the last digit may be one too small, e.g. 0.9999 instead of 1.000. A number you type in, however, is always shown back unchanged.</p>',
    },
  },
  tape: {
    title: { de: 'Der Lochstreifen', en: 'The punched tape' },
    short: {
      de: '<p>Das Programm steht auf einem Streifen aus altem 35-mm-Kinofilm. Jede Zeile mit 8 Lochpositionen ist ein Befehl. Die Z3 liest die Zeilen nacheinander und führt sie aus. Zahlen stehen nicht auf dem Streifen, die kommen von der Tastatur.</p><p>Schreib dein Programm in das Feld und drück <b>Streifen stanzen</b>.</p>',
      en: '<p>The program is punched into a strip of old 35 mm movie film. Each row of 8 hole positions is one instruction. The Z3 reads the rows one after another and executes them. Numbers are not on the tape; they come from the keyboard.</p><p>Write your program in the box and press <b>Punch tape</b>.</p>',
    },
    deep: {
      de: '<p>Ein Loch steht für eine 1. Rechenbefehle beginnen mit 01 und haben einen 5-Bit-Code (z. B. Lm = 01 001 000). Speicherbefehle beginnen mit 11 (Pr, laden) oder 10 (Ps, speichern); die übrigen 6 Bit sind die Adresse 0 bis 63.</p><p>Es gibt keinen Sprungbefehl. Für eine Schleife klebte man Anfang und Ende des Streifens zusammen (Schalter <b>Ringstreifen</b>). Ein solches Programm läuft, bis man es anhält.</p>',
      en: '<p>A hole stands for a 1. Arithmetic instructions start with 01 and have a 5-bit code (e.g. Lm = 01 001 000). Memory instructions start with 11 (Pr, load) or 10 (Ps, store); the remaining 6 bits are the address 0 to 63.</p><p>There is no jump instruction. For a loop, the start and end of the tape were glued together (switch <b>Tape loop</b>). Such a program runs until stopped.</p>',
    },
  },
  instructions: {
    title: { de: 'Die neun Befehle', en: 'The nine instructions' },
    short: {
      de: '<table><tr><td><b>Lu</b></td><td>Zahl von der Tastatur lesen</td></tr><tr><td><b>Ld</b></td><td>Ergebnis im Lampenfeld zeigen</td></tr><tr><td><b>Pr z</b></td><td>Zahl aus Speicherzelle z holen</td></tr><tr><td><b>Ps z</b></td><td>Ergebnis in Speicherzelle z ablegen</td></tr><tr><td><b>Ls1</b></td><td>addieren</td></tr><tr><td><b>Ls2</b></td><td>subtrahieren</td></tr><tr><td><b>Lm</b></td><td>multiplizieren</td></tr><tr><td><b>Li</b></td><td>dividieren</td></tr><tr><td><b>Lw</b></td><td>Quadratwurzel</td></tr></table><p>Beispiel für 3 + 4: <code>Lu</code>, <code>Lu</code>, <code>Ls1</code>, <code>Ld</code>.</p>',
      en: '<table><tr><td><b>Lu</b></td><td>read a number from the keyboard</td></tr><tr><td><b>Ld</b></td><td>show the result on the lamps</td></tr><tr><td><b>Pr z</b></td><td>fetch a number from memory cell z</td></tr><tr><td><b>Ps z</b></td><td>store the result in memory cell z</td></tr><tr><td><b>Ls1</b></td><td>add</td></tr><tr><td><b>Ls2</b></td><td>subtract</td></tr><tr><td><b>Lm</b></td><td>multiply</td></tr><tr><td><b>Li</b></td><td>divide</td></tr><tr><td><b>Lw</b></td><td>square root</td></tr></table><p>Example for 3 + 4: <code>Lu</code>, <code>Lu</code>, <code>Ls1</code>, <code>Ld</code>.</p>',
    },
    deep: {
      de: '<p>Die Z3 hat zwei Rechenregister R1 und R2. Der erste Ladebefehl (Pr oder Lu) füllt R1, der zweite R2. Ein Rechenbefehl verknüpft beide, legt das Ergebnis in R1 und löscht R2; der nächste Ladebefehl füllt dann R2. So lassen sich Ketten wie ((a + b) · c) / d ohne Zwischenspeichern rechnen. Ps und Ld lesen R1 und leeren es.</p><table><tr><th>Befehl</th><th>Takte</th><th>Code</th></tr><tr><td>Pr z</td><td>1</td><td>11 zzzzzz</td></tr><tr><td>Ps z</td><td>0–1</td><td>10 zzzzzz</td></tr><tr><td>Ls1</td><td>3</td><td>01 100 000</td></tr><tr><td>Ls2</td><td>4–5</td><td>01 101 000</td></tr><tr><td>Lm</td><td>16</td><td>01 001 000</td></tr><tr><td>Li</td><td>18</td><td>01 010 000</td></tr><tr><td>Lw</td><td>20</td><td>01 011 000</td></tr><tr><td>Lu</td><td>9–41</td><td>01 110 000</td></tr><tr><td>Ld</td><td>9–41</td><td>01 111 000</td></tr></table><p>Ps kostet 0 Takte, wenn es direkt auf eine Rechnung folgt: Das Rückschreiben überlappt mit dem letzten Rechentakt, eine frühe Form von Fließbandverarbeitung. Ls2 braucht einen Takt mehr, wenn das Ergebnis negativ wird und umgekehrt werden muss.</p>',
      en: '<p>The Z3 has two arithmetic registers, R1 and R2. The first load (Pr or Lu) fills R1, the second R2. An arithmetic instruction combines both, puts the result in R1 and clears R2; the next load then fills R2. Chains like ((a + b) · c) / d can thus be computed without storing intermediate results. Ps and Ld read R1 and clear it.</p><table><tr><th>Instruction</th><th>Cycles</th><th>Code</th></tr><tr><td>Pr z</td><td>1</td><td>11 zzzzzz</td></tr><tr><td>Ps z</td><td>0–1</td><td>10 zzzzzz</td></tr><tr><td>Ls1</td><td>3</td><td>01 100 000</td></tr><tr><td>Ls2</td><td>4–5</td><td>01 101 000</td></tr><tr><td>Lm</td><td>16</td><td>01 001 000</td></tr><tr><td>Li</td><td>18</td><td>01 010 000</td></tr><tr><td>Lw</td><td>20</td><td>01 011 000</td></tr><tr><td>Lu</td><td>9–41</td><td>01 110 000</td></tr><tr><td>Ld</td><td>9–41</td><td>01 111 000</td></tr></table><p>Ps costs 0 cycles directly after a calculation: the write-back overlaps the last arithmetic cycle, an early form of pipelining. Ls2 needs one more cycle when the result turns negative and must be inverted.</p>',
    },
  },
  numbers: {
    title: { de: 'Wie die Z3 Zahlen speichert', en: 'How the Z3 stores numbers' },
    short: {
      de: '<p>Die Z3 speichert Zahlen wie in der wissenschaftlichen Schreibweise, nur mit Zweierpotenzen: 12 = 1,5 · 2³. Gespeichert werden das Vorzeichen, der Exponent (hier 3) und die Nachkommastellen der Mantisse (hier ,1 im Zweiersystem). So passen sehr große und sehr kleine Zahlen in 22 Bit.</p>',
      en: '<p>The Z3 stores numbers like scientific notation, but with powers of two: 12 = 1.5 · 2³. It stores the sign, the exponent (here 3) and the fraction digits of the mantissa (here .1 in binary). This way both very large and very small numbers fit into 22 bits.</p>',
    },
    deep: {
      de: '<p>Ein Wort hat 22 Bit: 1 Vorzeichenbit, 7 Bit Exponent im Zweierkomplement (−64 bis 63) und 14 Bit Mantisse. Die führende 1 der Mantisse wird nicht gespeichert, weil sie immer 1 ist. Das spart ein Bit und gibt 15 Bit Genauigkeit, gut 4 Dezimalstellen. Derselbe Trick steckt im heutigen IEEE-754-Standard.</p><p>Zwei Exponenten haben eine Sonderbedeutung: −64 heißt Null, 63 heißt Unendlich. Was zu groß wird, wird zu ∞, was zu klein wird, zu 0. Unsinnige Rechnungen wie 0/0, ∞ − ∞, ∞/∞ oder 0 · ∞ lassen die Lampe „unbestimmt“ aufleuchten und halten die Maschine an. Diese Ausnahmebehandlung in Hardware führte die Industrie erst 1985 mit IEEE 754 allgemein ein.</p>',
      en: '<p>A word has 22 bits: 1 sign bit, a 7-bit exponent in two\'s complement (−64 to 63) and a 14-bit mantissa. The leading 1 of the mantissa is not stored because it is always 1. This saves a bit and gives 15 bits of precision, a little over 4 decimal digits. Today\'s IEEE 754 standard uses the same trick.</p><p>Two exponents have special meaning: −64 means zero, 63 means infinity. Results that are too large become ∞, those too small become 0. Meaningless operations such as 0/0, ∞ − ∞, ∞/∞ or 0 · ∞ light the "undefined" lamp and stop the machine. Industry adopted such hardware exception handling broadly only in 1985 with IEEE 754.</p>',
    },
  },
  timing: {
    title: { de: 'Takt und Geschwindigkeit', en: 'Clock and speed' },
    short: {
      de: '<p>Ein Elektromotor dreht eine Taktwalze gut fünfmal pro Sekunde. Bei jeder Umdrehung macht die Z3 einen Rechenschritt. Eine Addition dauert so etwa eine halbe Sekunde, eine Multiplikation rund drei Sekunden. Im Tempo „Original“ erlebst du genau diese Geschwindigkeit.</p>',
      en: '<p>An electric motor turns a clock drum a little over five times per second. With each turn the Z3 performs one step. An addition thus takes about half a second, a multiplication about three seconds. In "Original" speed you experience exactly this pace.</p>',
    },
    deep: {
      de: '<p>Zuse nannte einen Takt „Spiel“. Jeder Takt hat fünf Phasen (I bis V): In Phase I wird der Befehl entschlüsselt, in I bis III rechnet das Addierwerk, in IV und V werden Werte zwischen Registern verschoben. Das Lesen des nächsten Befehls überlappt mit dem Rückschreiben des aktuellen.</p><p>Multiplikation, Division und Wurzel steuern eigene Schrittschaltwerke mit drehendem Kontaktarm. Der Zähler unten zeigt, wie lange dein Programm auf der echten Z3 gedauert hätte. Ein heutiger Prozessor schafft in derselben Zeit Milliarden Rechnungen.</p>',
      en: '<p>Zuse called one cycle a "Spiel". Each cycle has five stages (I to V): stage I decodes the instruction, the adder works in I to III, and IV and V move values between registers. Fetching the next instruction overlaps writing back the current one.</p><p>Multiplication, division and square root are controlled by their own stepping switches with a rotating contact arm. The counter below shows how long your program would have taken on the real Z3. A modern processor does billions of operations in the same time.</p>',
    },
  },
  registers: {
    title: { de: 'Register und Speicher', en: 'Registers and memory' },
    short: {
      de: '<p>R1 und R2 sind die beiden Zahlen, mit denen das Rechenwerk gerade rechnet. Der Speicher hat 64 Fächer, in denen Zwischenergebnisse liegen können. Auf der echten Z3 konnte man das nicht sehen; hier darfst du hineinschauen.</p>',
      en: '<p>R1 and R2 are the two numbers the arithmetic unit is currently working with. Memory has 64 slots for intermediate results. On the real Z3 you could not see these; here you may look inside.</p>',
    },
    deep: {
      de: '<p>Jede Speicherzelle besteht aus 22 Relais, eines je Bit. Die Bitdarstellung zeigt Vorzeichen | Exponent | Mantisse. Im Rechenwerk sind die Register breiter (bis 19 Bit für die Mantisse), damit beim Rechnen Zwischenbits nicht verloren gehen; gespeichert wird aber nur das 22-Bit-Wort.</p>',
      en: '<p>Each memory cell consists of 22 relays, one per bit. The bit view shows sign | exponent | mantissa. Inside the arithmetic unit the registers are wider (up to 19 bits for the mantissa) so that intermediate bits are not lost during computation; only the 22-bit word is stored.</p>',
    },
  },
};

let current: Lang = (localStorage.getItem('z3-lang') as Lang | null) ?? (navigator.language.startsWith('de') ? 'de' : 'en');

export function lang(): Lang {
  return current;
}

export function setLang(l: Lang): void {
  current = l;
  localStorage.setItem('z3-lang', l);
  document.documentElement.lang = l;
}

export function t(key: UiKey): string {
  return UI[key][current];
}

export function tp(p: Pair): string {
  return p[current];
}
