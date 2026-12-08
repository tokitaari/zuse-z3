/**
 * Gleitkomma-Rechenwerk der Z3.
 *
 * Grundlage: Rojas (1997), Abschnitte „Addition and Subtraction",
 * „Multiplication", „Division", „Square Root" und Ausnahmebehandlung.
 *
 * Annahmen, wo die Quelle nichts Genaues sagt (in der Spezifikation vermerkt):
 * - Ergebnisse werden auf 15 signifikante Bit abgeschnitten, nicht gerundet.
 * - Beim Ausrichten für Addition/Subtraktion führt das Rechenwerk 2 Schutzbits
 *   mit (Register Ba/Bb sind breiter als ein Speicherwort). Ab mehr als 17
 *   Stellen Unterschied wird der kleinere Summand zu Null.
 * - Die Wurzel aus einer negativen Zahl gilt als „unbestimmt".
 */

import {
  MANT_BITS,
  type Word,
  infinity,
  isInfinity,
  isZero,
  normalize,
  significand,
  zero,
} from './word';

/** Ergebnis einer Operation: entweder ein Wort oder eine Ausnahme. */
export type ArithResult =
  | { readonly ok: true; readonly value: Word; readonly negativeDifference?: boolean }
  | { readonly ok: false; readonly exception: 'undefined' };

const ok = (value: Word, negativeDifference = false): ArithResult => ({
  ok: true,
  value,
  negativeDifference,
});
const undef: ArithResult = Object.freeze({ ok: false, exception: 'undefined' });

/** Schutzbits beim Ausrichten der Mantissen. */
const GUARD = 2;
/** Ab dieser Exponentendifferenz wird der kleinere Summand zu Null. */
const MAX_ALIGN_SHIFT = 17;

const flip = (s: 0 | 1): 0 | 1 => (s ? 0 : 1);

/** R1 + R2 (Ls1) */
export function add(a: Word, b: Word): ArithResult {
  return addSigned(a, b.sign, b);
}

/** R1 − R2 (Ls2) */
export function sub(a: Word, b: Word): ArithResult {
  return addSigned(a, flip(b.sign), b);
}

function addSigned(a: Word, bSign: 0 | 1, b: Word): ArithResult {
  // Sonderwerte
  if (isInfinity(a) && isInfinity(b)) {
    return a.sign === bSign ? ok(infinity(a.sign)) : undef;
  }
  if (isInfinity(a)) return ok(infinity(a.sign));
  if (isInfinity(b)) return ok(infinity(bSign));
  if (isZero(b)) return ok(isZero(a) ? zero() : a);
  if (isZero(a)) return ok({ ...b, sign: bSign });

  // Größeren Exponenten nach vorn
  let [xs, xe, xm, ys, ye, ym] = [a.sign, a.exp, significand(a), bSign, b.exp, significand(b)] as [
    0 | 1, number, number, 0 | 1, number, number,
  ];
  // Bei gleichem Exponenten entscheidet die größere Mantisse.
  const swapped = ye > xe || (ye === xe && ym > xm);
  if (swapped) {
    [xs, xe, xm, ys, ye, ym] = [ys, ye, ym, xs, xe, xm];
  }
  const d = xe - ye;
  const X = xm * 2 ** GUARD;
  const Y = d > MAX_ALIGN_SHIFT ? 0 : Math.floor((ym * 2 ** GUARD) / 2 ** d);

  const scale = xe - MANT_BITS - GUARD;
  if (xs === ys) {
    return ok(normalize(xs, X + Y, scale));
  }
  const diff = X - Y;
  if (diff === 0) return ok(zero());
  // „Negative Differenz": |R2| > |R1|, das Rechenwerk muss das Ergebnis
  // umkehren und braucht dafür einen zusätzlichen Takt.
  return ok(normalize(xs, diff, scale), swapped);
}

/** R1 · R2 (Lm) */
export function mul(a: Word, b: Word): ArithResult {
  const sign = (a.sign ^ b.sign) as 0 | 1;
  if ((isZero(a) && isInfinity(b)) || (isInfinity(a) && isZero(b))) return undef;
  if (isZero(a) || isZero(b)) return ok(zero(sign));
  if (isInfinity(a) || isInfinity(b)) return ok(infinity(sign));
  const p = significand(a) * significand(b);
  return ok(normalize(sign, p, a.exp + b.exp - 2 * MANT_BITS));
}

/** R1 / R2 (Li) */
export function div(a: Word, b: Word): ArithResult {
  const sign = (a.sign ^ b.sign) as 0 | 1;
  if (isZero(a) && isZero(b)) return undef;
  if (isInfinity(a) && isInfinity(b)) return undef;
  if (isZero(b) || isInfinity(a)) return ok(infinity(sign));
  if (isZero(a) || isInfinity(b)) return ok(zero(sign));
  // Restoring-Division wie im Rechenwerk: 17 Quotientenbits, Rest verworfen.
  const q = Math.floor((significand(a) * 2 ** 17) / significand(b));
  return ok(normalize(sign, q, a.exp - b.exp - 17));
}

/** √R1 (Lw) */
export function sqrt(a: Word): ArithResult {
  if (isZero(a)) return ok(zero());
  if (a.sign === 1) return undef;
  if (isInfinity(a)) return ok(infinity(0));
  // Ungerader Exponent: Mantisse eine Stelle nach links, Exponent minus eins.
  let sig = significand(a);
  let e = a.exp - MANT_BITS;
  if (((e % 2) + 2) % 2 !== 0) {
    sig *= 2;
    e -= 1;
  }
  // √(sig · 2^e) = √(sig · 2^18) · 2^((e − 18) / 2); Bit für Bit wie im Rechenwerk.
  const r = isqrt(sig * 2 ** 18);
  return ok(normalize(0, r, (e - 18) / 2));
}

/** Ganzzahlige Quadratwurzel (abgerundet), Bit für Bit. */
export function isqrt(n: number): number {
  let r = 0;
  let bit = 1;
  while (bit * 4 <= n) bit *= 4;
  let rem = n;
  while (bit >= 1) {
    if (rem >= r + bit) {
      rem -= r + bit;
      r = Math.floor(r / 2) + bit;
    } else {
      r = Math.floor(r / 2);
    }
    bit /= 4;
  }
  return r;
}

/** Multiplikation mit 10 (für die Dezimalwandlung): 2·x + 8·x. */
export function times10(a: Word): Word {
  if (isZero(a) || isInfinity(a)) return a;
  return normalize(a.sign, significand(a) * 10, a.exp - MANT_BITS);
}

/** Division durch 10 (für die Dezimalwandlung), abgeschnitten. */
export function div10(a: Word): Word {
  if (isZero(a) || isInfinity(a)) return a;
  return normalize(a.sign, Math.floor((significand(a) * 2 ** 17) / 10), a.exp - MANT_BITS - 17);
}
