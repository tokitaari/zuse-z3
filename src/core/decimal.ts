/**
 * Dezimale Ein- und Ausgabe der Z3 (Befehle Lu und Ld).
 *
 * Tastatur (Rojas 1997): vier Ziffernspalten, je Spalte genau eine Taste
 * 0 … 9, dazu eine Reihe Exponententasten -8 … +8. Eingebbar sind
 * 1 · 10^-8 bis 9,999 · 10^8. Die Ziffern werden als d,ddd gelesen.
 *
 * Lampenfeld: fünf Stellen, die erste nur 0 oder 1, Komma nach der zweiten
 * Stelle (größter Wert 19,999, kleinster 00,001), Exponent -8 … +8,
 * Vorzeichen.
 *
 * Wandlung (Rojas): Die vier Ziffern werden nacheinander gelesen und durch
 * fortgesetztes Multiplizieren mit 10 zu einer Binärzahl. Danach wird je
 * Dezimalexponent einmal mit 10 bzw. 0,1 multipliziert. Dauer: 9 + 4·|e|
 * Takte (e = 0: 9 Takte, e = -8: 41 Takte).
 *
 * Annahme: Die Wandlung läuft in den breiteren Registern des Rechenwerks
 * (bis 19 Bit) und verliert dabei praktisch nichts; beim Ablegen auf 15 Bit
 * und bei der Anzeige wird gerundet, damit eine eingetippte Zahl unverändert
 * wieder angezeigt wird. Rojas (1997) nennt hierzu keine Einzelheiten. Die Kommaverschiebung (d,ddd) ist in den
 * 9 Grundtakten enthalten.
 */

import { type Word, isInfinity, isZero, normalize, significand, MANT_BITS, SIG_BITS } from './word';

export const DEC_EXP_MIN = -8;
export const DEC_EXP_MAX = 8;

export interface DecimalInput {
  sign: 0 | 1;
  /** vier Ziffern d,ddd */
  digits: readonly [number, number, number, number];
  /** Dezimalexponent -8 … +8 */
  exponent: number;
}

export function conversionCycles(decimalExponent: number): number {
  return 9 + 4 * Math.abs(decimalExponent);
}

export function decimalToWord(input: DecimalInput): Word {
  const { sign, digits, exponent } = input;
  if (exponent < DEC_EXP_MIN || exponent > DEC_EXP_MAX || !Number.isInteger(exponent)) {
    throw new RangeError(`Dezimalexponent ${exponent} liegt nicht in -8 … +8`);
  }
  let n = 0;
  for (const d of digits) {
    if (!Number.isInteger(d) || d < 0 || d > 9) throw new RangeError(`ungültige Ziffer ${d}`);
    n = n * 10 + d;
  }
  // Wert = n · 10^(e−3), in den breiten Registern exakt gerechnet und
  // beim Ablegen in R1/R2 auf 15 Bit gerundet.
  const shift = exponent - 3;
  if (n === 0) return normalize(sign, 0, 0);
  if (shift >= 0) return roundToWord(sign, BigInt(n) * 10n ** BigInt(shift), 0);
  const den = 10n ** BigInt(-shift);
  // Doppelte Genauigkeit plus ein Bit für die Rundung
  const q = (BigInt(n) << BigInt(GUARD_BITS)) / den;
  return roundToWord(sign, q, -GUARD_BITS);
}

/** Zusätzliche Binärstellen für die Dezimalwandlung. */
const GUARD_BITS = 64;

/** Rundet sig · 2^scale auf 15 signifikante Bit (halbe Einheit aufrunden). */
function roundToWord(sign: 0 | 1, sig: bigint, scale: number): Word {
  const len = sig.toString(2).length;
  const drop = len - SIG_BITS;
  if (drop <= 0) return normalize(sign, Number(sig), scale);
  const rounded = (sig + (1n << BigInt(drop - 1))) >> BigInt(drop);
  return normalize(sign, Number(rounded), scale + drop);
}

export interface DisplayValue {
  kind: 'number' | 'zero' | 'infinity' | 'overflow';
  sign: 0 | 1;
  /** fünf Ziffern, die erste 0 oder 1; Komma nach der zweiten */
  digits: [number, number, number, number, number];
  exponent: number;
  cycles: number;
}

/**
 * Wandelt R1 für das Lampenfeld in eine Dezimalzahl: Exponent k so, dass
 * 1 ≤ |x| / 10^k < 10 (begrenzt auf -8 … +8), dann auf drei
 * Nachkommastellen gerundet (rundet das auf 10,000, steigt der Exponent um eins;
 * nur bei +8 zeigt die fünfte Stelle 10,000 bis 19,999). Gerechnet wird exakt auf dem Binärwert des Wortes.
 */
export function wordToDisplay(w: Word): DisplayValue {
  const blank: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  if (isZero(w)) return { kind: 'zero', sign: w.sign, digits: blank, exponent: 0, cycles: 9 };
  if (isInfinity(w)) return { kind: 'infinity', sign: w.sign, digits: blank, exponent: 0, cycles: 9 };

  // |x| = num / den exakt als Bruch
  const e = w.exp - MANT_BITS;
  const num = BigInt(significand(w)) << BigInt(Math.max(e, 0));
  const den = 1n << BigInt(Math.max(-e, 0));

  // |x| ≥ 10^q ?
  const atLeast = (q: number) =>
    num * 10n ** BigInt(Math.max(-q, 0)) >= den * 10n ** BigInt(Math.max(q, 0));
  let k = 0;
  while (k < DEC_EXP_MAX && atLeast(k + 1)) k++;
  while (k > DEC_EXP_MIN && !atLeast(k)) k--;

  // n = round(|x| · 10^(3−k)): letzte angezeigte Stelle gerundet
  const scaled = (kk: number) => {
    const p = 3 - kk;
    const top = p >= 0 ? num * 10n ** BigInt(p) : num;
    const bottom = p >= 0 ? den : den * 10n ** BigInt(-p);
    return (2n * top + bottom) / (2n * bottom);
  };
  let n = scaled(k);
  // 9,9996 rundet auf 10,000: eine Zehnerpotenz höher, wenn der Bereich reicht
  if (n >= 10000n && k < DEC_EXP_MAX) {
    k++;
    n = scaled(k);
  }
  const cycles = conversionCycles(k);
  if (n > 19999n) {
    return { kind: 'overflow', sign: w.sign, digits: [1, 9, 9, 9, 9], exponent: k, cycles };
  }
  const digits = [...n.toString().padStart(5, '0')].map(Number) as [number, number, number, number, number];
  return { kind: 'number', sign: w.sign, digits, exponent: k, cycles };
}

export function formatDisplay(d: DisplayValue): string {
  const sign = d.sign ? '−' : '+';
  if (d.kind === 'zero') return '0';
  if (d.kind === 'infinity') return `${sign}∞`;
  const [a, b, c, e, f] = d.digits;
  const exp = d.exponent >= 0 ? `+${d.exponent}` : `${d.exponent}`;
  return `${sign}${a}${b},${c}${e}${f} · 10^${exp}${d.kind === 'overflow' ? ' (Überlauf)' : ''}`;
}
