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
 * Annahme: Die Kommaverschiebung um drei Stellen (d,ddd) ist in den
 * 9 Grundtakten enthalten; sie wird als drei Divisionen durch 10 gerechnet.
 */

import { div10, times10 } from './arithmetic';
import { type Word, isInfinity, isZero, normalize, significand, MANT_BITS } from './word';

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
  if (n === 0) return normalize(sign, 0, 0);
  let x = normalize(sign, n, 0);
  const shift = exponent - 3;
  for (let i = 0; i < Math.abs(shift); i++) {
    x = shift > 0 ? times10(x) : div10(x);
  }
  return x;
}

export interface DisplayValue {
  kind: 'number' | 'zero' | 'infinity' | 'overflow';
  sign: 0 | 1;
  /** fünf Ziffern, die erste 0 oder 1; Komma nach der zweiten */
  digits: [number, number, number, number, number];
  exponent: number;
  cycles: number;
}

/** Wandelt R1 für das Lampenfeld in eine Dezimalzahl. */
export function wordToDisplay(w: Word): DisplayValue {
  const blank: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  if (isZero(w)) return { kind: 'zero', sign: w.sign, digits: blank, exponent: 0, cycles: 9 };
  if (isInfinity(w)) return { kind: 'infinity', sign: w.sign, digits: blank, exponent: 0, cycles: 9 };

  let x = w;
  let k = 0;
  // Auf 1 ≤ x < 10 bringen, solange der Exponentenbereich reicht.
  while (k < DEC_EXP_MAX && magnitudeAtLeast(x, 10)) {
    x = div10(x);
    k++;
  }
  while (k > DEC_EXP_MIN && !magnitudeAtLeast(x, 1)) {
    x = times10(x);
    k--;
  }
  // Ziffern: floor(x · 1000) als ganze Zahl d₀d₁d₂d₃d₄, Komma nach d₁.
  const scaled = significand(x) * 1000;
  const shift = x.exp - MANT_BITS;
  const n = shift >= 0 ? scaled * 2 ** shift : Math.floor(scaled / 2 ** -shift);
  if (n > 19999) {
    return { kind: 'overflow', sign: w.sign, digits: [1, 9, 9, 9, 9], exponent: k, cycles: conversionCycles(k) };
  }
  const s = String(n).padStart(5, '0');
  const digits = [...s].map(Number) as [number, number, number, number, number];
  return { kind: 'number', sign: w.sign, digits, exponent: k, cycles: conversionCycles(k) };
}

/** |x| ≥ c für kleine ganze Zahlen c, exakt auf dem Binärwert. */
function magnitudeAtLeast(x: Word, c: number): boolean {
  const shift = x.exp - MANT_BITS;
  const sig = significand(x);
  return shift >= 0 ? sig * 2 ** shift >= c : sig >= c * 2 ** -shift;
}

export function formatDisplay(d: DisplayValue): string {
  const sign = d.sign ? '−' : '+';
  if (d.kind === 'zero') return '0';
  if (d.kind === 'infinity') return `${sign}∞`;
  const [a, b, c, e, f] = d.digits;
  const exp = d.exponent >= 0 ? `+${d.exponent}` : `${d.exponent}`;
  return `${sign}${a}${b},${c}${e}${f} · 10^${exp}${d.kind === 'overflow' ? ' (Überlauf)' : ''}`;
}
