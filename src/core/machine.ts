/**
 * Die Z3 als Zustandsmaschine: Speicher, Register R1/R2, Lochstreifenleser,
 * Taktzähler und Ausnahmebehandlung.
 *
 * Programmiermodell nach Rojas (1997):
 * - Der erste Ladebefehl (Pr oder Lu) füllt R1, der nächste R2.
 * - Rechenbefehle legen ihr Ergebnis in R1 ab und löschen R2; der nächste
 *   Ladebefehl füllt dann wieder R2.
 * - Ps und Ld lesen R1 und löschen es; der nächste Ladebefehl füllt R1.
 * - Lu und Ld halten die Maschine an, bis an der Konsole eine Zahl
 *   eingegeben bzw. die Anzeige quittiert wurde.
 * - Unbestimmte Operationen (0/0, ∞−∞, ∞/∞, 0·∞) lassen die Ausnahmelampe
 *   aufleuchten und halten die Maschine an.
 *
 * Taktzahlen (Rojas 1997): Pr 1, Ps 0–1, Ls1 3, Ls2 4–5, Lm 16, Li 18,
 * Lw 20, Lu/Ld 9–41. Ps kostet 0 Takte direkt nach einem Rechenbefehl,
 * Ls2 einen Takt mehr, wenn die Differenz der Mantissen negativ ist.
 */

import { type ArithResult, add, div, mul, sqrt, sub } from './arithmetic';
import {
  type DecimalInput,
  type DisplayValue,
  conversionCycles,
  decimalToWord,
  wordToDisplay,
} from './decimal';
import { type Instruction, MEMORY_SIZE, decodeInstruction } from './instructions';
import { type Word, ZERO } from './word';

/** Taktfrequenz der Z3 in Hertz (Taktwalze, ca. 5,3 Umdrehungen je Sekunde). */
export const CLOCK_HZ = 5.33;

export type MachineState =
  | 'ready' // bereit, nächster Befehl kann gelesen werden
  | 'waitingForInput' // Lu: wartet auf Eingabe an der Tastatur
  | 'showingOutput' // Ld: Ergebnis leuchtet, wartet auf Quittung
  | 'halted' // Ausnahme „unbestimmt“, Maschine steht
  | 'finished'; // Ende des Lochstreifens erreicht

export interface StepRecord {
  readonly position: number;
  readonly code: number;
  readonly instruction: Instruction | null;
  readonly cycles: number;
  readonly r1: Word;
  readonly r2: Word;
}

export interface MachineOptions {
  /** Streifenenden zusammengeklebt: nach dem letzten Befehl folgt wieder der erste. */
  loop?: boolean;
}

export class Z3 {
  readonly memory: Word[] = Array.from({ length: MEMORY_SIZE }, () => ZERO);
  r1: Word = ZERO;
  r2: Word = ZERO;
  /** true, wenn R1 belegt ist und der nächste Ladebefehl nach R2 geht */
  r1Loaded = false;
  tape: number[] = [];
  position = 0;
  loop: boolean;
  cycles = 0;
  state: MachineState = 'ready';
  /** Ausnahmelampe „unbestimmt“ */
  exception: 'undefined' | 'invalidCode' | null = null;
  display: DisplayValue | null = null;
  readonly history: StepRecord[] = [];
  private lastWasArithmetic = false;

  constructor(tape: number[] = [], options: MachineOptions = {}) {
    this.tape = [...tape];
    this.loop = options.loop ?? false;
    if (this.tape.length === 0) this.state = 'finished';
  }

  /** Neuer Lochstreifen, Register und Zähler zurücksetzen; Speicher bleibt. */
  loadTape(tape: number[], options: MachineOptions = {}): void {
    this.tape = [...tape];
    this.loop = options.loop ?? this.loop;
    this.reset();
  }

  /** Register, Leser und Zähler zurücksetzen (Speicher bleibt erhalten). */
  reset(): void {
    this.r1 = ZERO;
    this.r2 = ZERO;
    this.r1Loaded = false;
    this.position = 0;
    this.cycles = 0;
    this.exception = null;
    this.display = null;
    this.history.length = 0;
    this.lastWasArithmetic = false;
    this.pendingEnd = false;
    this.state = this.tape.length === 0 ? 'finished' : 'ready';
  }

  clearMemory(): void {
    this.memory.fill(ZERO);
  }

  /** Simulierte Laufzeit des Originals in Sekunden. */
  get elapsedSeconds(): number {
    return this.cycles / CLOCK_HZ;
  }

  get currentInstruction(): Instruction | null {
    const code = this.tape[this.position];
    return code === undefined ? null : decodeInstruction(code);
  }

  /**
   * Führt den nächsten Befehl aus. Liefert die Anzahl der Takte oder
   * `null`, wenn die Maschine nicht bereit ist (wartet, steht oder fertig).
   */
  step(): number | null {
    if (this.state !== 'ready') return null;
    const pos = this.position;
    const code = this.tape[pos]!;
    const ins = decodeInstruction(code);
    if (!ins) {
      this.exception = 'invalidCode';
      this.state = 'halted';
      return null;
    }

    let cycles = 0;
    let arithmetic = false;
    switch (ins.op) {
      case 'Pr':
        cycles = 1;
        this.load(this.memory[ins.address]!);
        break;
      case 'Ps':
        cycles = this.lastWasArithmetic ? 0 : 1;
        this.memory[ins.address] = this.r1;
        this.r1 = ZERO;
        this.r1Loaded = false;
        break;
      case 'Ls1':
        cycles = 3;
        arithmetic = this.apply(add(this.r1, this.r2));
        break;
      case 'Ls2': {
        const res = sub(this.r1, this.r2);
        cycles = res.ok && res.negativeDifference ? 5 : 4;
        arithmetic = this.apply(res);
        break;
      }
      case 'Lm':
        cycles = 16;
        arithmetic = this.apply(mul(this.r1, this.r2));
        break;
      case 'Li':
        cycles = 18;
        arithmetic = this.apply(div(this.r1, this.r2));
        break;
      case 'Lw':
        cycles = 20;
        arithmetic = this.apply(sqrt(this.r1));
        break;
      case 'Lu':
        // Takte werden gezählt, sobald die Eingabe bekannt ist.
        this.state = 'waitingForInput';
        break;
      case 'Ld':
        this.display = wordToDisplay(this.r1);
        cycles = this.display.cycles;
        this.r1 = ZERO;
        this.r1Loaded = false;
        this.state = 'showingOutput';
        break;
    }

    this.lastWasArithmetic = arithmetic;
    this.cycles += cycles;
    this.history.push({ position: pos, code, instruction: ins, cycles, r1: this.r1, r2: this.r2 });
    if (this.state === 'ready' || this.state === 'showingOutput' || this.state === 'waitingForInput') {
      this.advance();
    }
    return cycles;
  }

  /** Eingabe an der Tastatur nach einem Lu-Befehl. */
  input(value: DecimalInput): void {
    if (this.state !== 'waitingForInput') throw new Error('Die Maschine wartet nicht auf eine Eingabe');
    const word = decimalToWord(value);
    const cycles = conversionCycles(value.exponent);
    this.cycles += cycles;
    const last = this.history[this.history.length - 1];
    this.load(word);
    if (last) this.history[this.history.length - 1] = { ...last, cycles, r1: this.r1, r2: this.r2 };
    this.state = this.atEnd() ? 'finished' : 'ready';
  }

  /** Quittung der Anzeige nach einem Ld-Befehl: die Maschine läuft weiter. */
  acknowledge(): void {
    if (this.state !== 'showingOutput') throw new Error('Es wird kein Ergebnis angezeigt');
    this.state = this.atEnd() ? 'finished' : 'ready';
  }

  /**
   * Läuft, bis die Maschine wartet, steht oder fertig ist, höchstens
   * `maxSteps` Befehle (Schutz gegen Endlosschleifen bei Ringstreifen).
   */
  run(maxSteps = 10_000): MachineState {
    for (let i = 0; i < maxSteps && this.state === 'ready'; i++) this.step();
    return this.state;
  }

  private load(w: Word): void {
    if (this.r1Loaded) {
      this.r2 = w;
    } else {
      this.r1 = w;
      this.r1Loaded = true;
    }
  }

  /** Übernimmt ein Rechenergebnis; true, wenn es ein Rechenbefehl war. */
  private apply(res: ArithResult): boolean {
    if (!res.ok) {
      this.exception = 'undefined';
      this.state = 'halted';
      return true;
    }
    this.r1 = res.value;
    this.r2 = ZERO;
    this.r1Loaded = true;
    return true;
  }

  private pendingEnd = false;

  private advance(): void {
    this.position++;
    if (this.position >= this.tape.length) {
      if (this.loop) {
        this.position = 0;
      } else {
        this.pendingEnd = true;
        if (this.state === 'ready') this.state = 'finished';
      }
    }
  }

  private atEnd(): boolean {
    return this.pendingEnd;
  }
}
