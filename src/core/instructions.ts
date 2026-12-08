/**
 * Befehlssatz der Z3 und Codierung auf dem Lochstreifen (Rojas 1997, Tabelle 1).
 *
 * Jeder Befehl belegt eine Zeile mit 8 Lochpositionen. Der Opcode ist 2 oder
 * 5 Bit lang; Speicherbefehle tragen in den unteren 6 Bit die Adresse.
 *
 *   Lu   01 110000   Tastatur lesen
 *   Ld   01 111000   Ergebnis anzeigen
 *   Pr z 11 zzzzzz   Speicherzelle z laden
 *   Ps z 10 zzzzzz   in Speicherzelle z schreiben
 *   Lm   01 001000   Multiplikation
 *   Li   01 010000   Division
 *   Lw   01 011000   Quadratwurzel
 *   Ls1  01 100000   Addition
 *   Ls2  01 101000   Subtraktion
 */

export type Op = 'Lu' | 'Ld' | 'Pr' | 'Ps' | 'Lm' | 'Li' | 'Lw' | 'Ls1' | 'Ls2';

export type Instruction =
  | { readonly op: 'Pr' | 'Ps'; readonly address: number }
  | { readonly op: Exclude<Op, 'Pr' | 'Ps'> };

export const MEMORY_SIZE = 64;

const ARITH_CODES: Record<Exclude<Op, 'Pr' | 'Ps'>, number> = {
  Lm: 0b01_001_000,
  Li: 0b01_010_000,
  Lw: 0b01_011_000,
  Ls1: 0b01_100_000,
  Ls2: 0b01_101_000,
  Lu: 0b01_110_000,
  Ld: 0b01_111_000,
};

const BY_CODE = new Map<number, Exclude<Op, 'Pr' | 'Ps'>>(
  Object.entries(ARITH_CODES).map(([op, code]) => [code, op as Exclude<Op, 'Pr' | 'Ps'>]),
);

/** Kurzbeschreibung je Befehl (Deutsch); Übersetzungen liegen in der Oberfläche. */
export const DESCRIPTION: Record<Op, string> = {
  Lu: 'Tastatur lesen',
  Ld: 'Ergebnis anzeigen',
  Pr: 'Speicher lesen',
  Ps: 'Speicher schreiben',
  Lm: 'Multiplikation',
  Li: 'Division',
  Lw: 'Quadratwurzel',
  Ls1: 'Addition',
  Ls2: 'Subtraktion',
};

export function encodeInstruction(ins: Instruction): number {
  if (ins.op === 'Pr' || ins.op === 'Ps') {
    checkAddress(ins.address);
    return (ins.op === 'Pr' ? 0b11 << 6 : 0b10 << 6) | ins.address;
  }
  return ARITH_CODES[ins.op];
}

/** Liest eine Lochstreifenzeile. Unbekannte Muster ergeben `null`. */
export function decodeInstruction(code: number): Instruction | null {
  if (!Number.isInteger(code) || code < 0 || code > 0xff) return null;
  const top = code >> 6;
  if (top === 0b11) return { op: 'Pr', address: code & 0x3f };
  if (top === 0b10) return { op: 'Ps', address: code & 0x3f };
  const op = BY_CODE.get(code);
  return op ? { op } : null;
}

export function formatInstruction(ins: Instruction): string {
  return 'address' in ins ? `${ins.op} ${ins.address}` : ins.op;
}

/** Lochmuster als Text, z. B. "●●○○○○●○" (● = Loch, höchstes Bit links). */
export function holePattern(code: number): string {
  return code
    .toString(2)
    .padStart(8, '0')
    .replace(/1/g, '●')
    .replace(/0/g, '○');
}

function checkAddress(a: number): void {
  if (!Number.isInteger(a) || a < 0 || a >= MEMORY_SIZE) {
    throw new RangeError(`Adresse ${a} liegt nicht in 0 … ${MEMORY_SIZE - 1}`);
  }
}

export class ParseError extends Error {
  constructor(
    message: string,
    readonly line: number,
  ) {
    super(`Zeile ${line}: ${message}`);
  }
}

const OP_NAMES = new Map<string, Op>(
  (['Lu', 'Ld', 'Pr', 'Ps', 'Lm', 'Li', 'Lw', 'Ls1', 'Ls2'] as Op[]).map((o) => [o.toLowerCase(), o]),
);

/**
 * Liest ein Programm in Mnemonics. Ein Befehl pro Zeile, Kommentare nach
 * ";" oder "#". Adressen dezimal: "Pr 3", "Pr z3" und "Pr3" sind erlaubt.
 */
export function parseProgram(source: string): Instruction[] {
  const out: Instruction[] = [];
  source.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/[;#].*$/, '').trim();
    if (!line) return;
    const m = /^(ls[12]|[a-z]{2})\s*z?\s*(\d+)?$/i.exec(line);
    if (!m) throw new ParseError(`unverständlich: "${raw.trim()}"`, i + 1);
    const op = OP_NAMES.get(m[1]!.toLowerCase());
    if (!op) throw new ParseError(`unbekannter Befehl "${m[1]}"`, i + 1);
    if (op === 'Pr' || op === 'Ps') {
      if (m[2] === undefined) throw new ParseError(`${op} braucht eine Adresse 0 … 63`, i + 1);
      const address = Number(m[2]);
      if (address >= MEMORY_SIZE) throw new ParseError(`Adresse ${address} zu groß (0 … 63)`, i + 1);
      out.push({ op, address });
    } else {
      if (m[2] !== undefined) throw new ParseError(`${op} hat keine Adresse`, i + 1);
      out.push({ op });
    }
  });
  return out;
}

export function assemble(source: string): number[] {
  return parseProgram(source).map(encodeInstruction);
}
