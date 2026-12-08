/** Beispielprogramme für den Lochstreifen-Editor. */

export interface Example {
  id: string;
  title: { de: string; en: string };
  hint: { de: string; en: string };
  source: string;
  loop?: boolean;
}

export const EXAMPLES: Example[] = [
  {
    id: 'add',
    title: { de: 'Addition: a + b', en: 'Addition: a + b' },
    hint: {
      de: 'Gib zwei Zahlen ein; die Z3 zeigt die Summe.',
      en: 'Enter two numbers; the Z3 shows the sum.',
    },
    source: 'Lu      ; a\nLu      ; b\nLs1     ; a + b\nLd      ; anzeigen / show\n',
  },
  {
    id: 'chain',
    title: { de: 'Kette: (a + b) · c', en: 'Chain: (a + b) · c' },
    hint: {
      de: 'Zeigt, wie R1 nach einer Rechnung stehen bleibt und die nächste Zahl nach R2 geht.',
      en: 'Shows how R1 keeps the result and the next number goes to R2.',
    },
    source: 'Lu      ; a\nLu      ; b\nLs1     ; a + b → R1\nLu      ; c → R2\nLm      ; (a + b) · c\nLd\n',
  },
  {
    id: 'sqrt',
    title: { de: 'Quadratwurzel', en: 'Square root' },
    hint: {
      de: 'Lw zieht die Wurzel aus R1 und braucht dafür 20 Takte, fast 4 Sekunden.',
      en: 'Lw takes the square root of R1 in 20 cycles, almost 4 seconds.',
    },
    source: 'Lu      ; x\nLw      ; √x\nLd\n',
  },
  {
    id: 'quadratic',
    title: { de: 'Polynom: a·x² + b·x + c', en: 'Polynomial: a·x² + b·x + c' },
    hint: {
      de: 'Horner-Schema mit Speicher: x wird in Zelle 1 abgelegt und zweimal wieder geholt. Eingabe: x, a, b, c.',
      en: "Horner's scheme with memory: x is stored in cell 1 and fetched twice. Input: x, a, b, c.",
    },
    source:
      'Lu      ; x\nPs 1    ; x → Zelle/cell 1\nLu      ; a\nPr 1    ; x\nLm      ; a·x\nLu      ; b\nLs1     ; a·x + b\nPr 1    ; x\nLm      ; (a·x + b)·x\nLu      ; c\nLs1     ; … + c\nLd\n',
  },
  {
    id: 'pythagoras',
    title: { de: 'Pythagoras: √(a² + b²)', en: 'Pythagoras: √(a² + b²)' },
    hint: {
      de: 'Länge der Hypotenuse. a und b werden je zweimal gebraucht und deshalb zwischengespeichert. Eingabe: a, b (z. B. 3 und 4 ergibt 5).',
      en: 'Length of the hypotenuse. a and b are needed twice each, so they are stored. Input: a, b (e.g. 3 and 4 gives 5).',
    },
    source:
      'Lu      ; a\nPs 1\nLu      ; b\nPs 2\nPr 1\nPr 1\nLm      ; a²\nPs 3\nPr 2\nPr 2\nLm      ; b²\nPr 3\nLs1     ; a² + b²\nLw      ; √\nLd\n',
  },
  {
    id: 'circle',
    title: { de: 'Kreisfläche: π · r²', en: 'Circle area: π · r²' },
    hint: {
      de: 'Die Z3 kennt keine Konstanten auf dem Streifen; π tippst du als 3,142 ein. Eingabe: r, dann π.',
      en: 'The Z3 has no constants on the tape; type π as 3.142. Input: r, then π.',
    },
    source: 'Lu      ; r\nPs 1\nPr 1\nPr 1\nLm      ; r²\nLu      ; π ≈ 3,142\nLm      ; π · r²\nLd\n',
  },
  {
    id: 'exception',
    title: { de: 'Ausnahme: 0 / 0', en: 'Exception: 0 / 0' },
    hint: {
      de: 'Die leeren Zellen 0 und 1 enthalten Null. 0/0 ist unbestimmt: Die Lampe leuchtet, die Maschine hält an.',
      en: 'Empty cells 0 and 1 contain zero. 0/0 is undefined: the lamp lights up and the machine stops.',
    },
    source: 'Pr 0\nPr 1\nLi      ; 0 / 0\nLd\n',
  },
  {
    id: 'running-sum',
    title: { de: 'Ringstreifen: laufende Summe', en: 'Tape loop: running total' },
    hint: {
      de: 'Der Streifen ist zum Ring geklebt: Bei jedem Umlauf gibst du eine Zahl ein, die Z3 addiert sie zur Summe in Zelle 0 und zeigt die neue Summe. Halt beendet die Schleife.',
      en: 'The tape is glued into a ring: on each pass you enter a number, the Z3 adds it to the total in cell 0 and shows the new total. Stop ends the loop.',
    },
    source: 'Lu      ; x\nPr 0    ; Summe / total\nLs1\nPs 0\nPr 0\nLd\n',
    loop: true,
  },
];
