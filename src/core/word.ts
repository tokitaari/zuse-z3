/**
 * Das 22-Bit-Gleitkommawort der Z3.
 *
 * Aufbau nach Rojas (1997): 1 Vorzeichenbit, 7 Bit Exponent im
 * Zweierkomplement (-64 … 63) und 14 Bit Mantisse. Die führende 1 der
 * Mantisse wird nicht gespeichert, die Mantisse hat also effektiv 15 Bit.
 *
 *   Wert = (-1)^s · 1,m₁m₂…m₁₄ · 2^e
 *
 * Sonderwerte:
 *   e = -64  → Null (Mantisse beliebig)
 *   e =  63  → Unendlich
 */

export const EXP_BITS = 7;
export const MANT_BITS = 14;
/** Anzahl signifikanter Bits inklusive der impliziten führenden 1. */
export const SIG_BITS = MANT_BITS + 1;
export const EXP_MIN = -64;
export const EXP_MAX = 63;
/** Exponent, der Null kennzeichnet. */
export const EXP_ZERO = EXP_MIN;
/** Exponent, der Unendlich kennzeichnet. */
export const EXP_INF = EXP_MAX;

const MANT_MASK = (1 << MANT_BITS) - 1;
const HIDDEN = 1 << MANT_BITS;

export interface Word {
  /** 0 = positiv, 1 = negativ */
  readonly sign: 0 | 1;
  /** Exponent -64 … 63 */
  readonly exp: number;
  /** gespeicherte Mantissenbits (ohne führende 1), 0 … 2^14-1 */
  readonly mant: number;
}

export type WordKind = 'zero' | 'infinity' | 'number';

export const ZERO: Word = Object.freeze({ sign: 0, exp: EXP_ZERO, mant: 0 });
export const INFINITY: Word = Object.freeze({ sign: 0, exp: EXP_INF, mant: 0 });

export function makeWord(sign: 0 | 1, exp: number, mant: number): Word {
  if (!Number.isInteger(exp) || exp < EXP_MIN || exp > EXP_MAX) {
    throw new RangeError(`Exponent ${exp} liegt nicht in ${EXP_MIN}…${EXP_MAX}`);
  }
  if (!Number.isInteger(mant) || mant < 0 || mant > MANT_MASK) {
    throw new RangeError(`Mantisse ${mant} passt nicht in ${MANT_BITS} Bit`);
  }
  return Object.freeze({ sign, exp, mant });
}

export function kindOf(w: Word): WordKind {
  if (w.exp === EXP_ZERO) return 'zero';
  if (w.exp === EXP_INF) return 'infinity';
  return 'number';
}

export const isZero = (w: Word): boolean => w.exp === EXP_ZERO;
export const isInfinity = (w: Word): boolean => w.exp === EXP_INF;

/** Signifikand mit führender 1 als Ganzzahl, 2^14 … 2^15-1. */
export const significand = (w: Word): number => HIDDEN | w.mant;

export function infinity(sign: 0 | 1): Word {
  return makeWord(sign, EXP_INF, 0);
}

export function zero(sign: 0 | 1 = 0): Word {
  return makeWord(sign, EXP_ZERO, 0);
}

/**
 * Normalisiert eine Ganzzahl `sig` mit Skalierung 2^scale zu einem Z3-Wort.
 * Überzählige Bits werden abgeschnitten (nicht gerundet). Über- und
 * Unterlauf führen wie in der Z3 zu Unendlich bzw. Null.
 *
 *   Wert = sign · sig · 2^scale
 */
export function normalize(sign: 0 | 1, sig: number, scale: number): Word {
  if (!Number.isSafeInteger(sig) || sig < 0) {
    throw new RangeError(`ungültiger Signifikand ${sig}`);
  }
  if (sig === 0) return zero(sign);
  const len = bitLength(sig);
  let s: number;
  if (len > SIG_BITS) {
    s = Math.floor(sig / 2 ** (len - SIG_BITS));
  } else {
    s = sig * 2 ** (SIG_BITS - len);
  }
  const exp = scale + len - 1;
  if (exp >= EXP_INF) return infinity(sign);
  if (exp <= EXP_ZERO) return zero(sign);
  return makeWord(sign, exp, s & MANT_MASK);
}

export function bitLength(n: number): number {
  let len = 0;
  while (n >= 1) {
    n = Math.floor(n / 2);
    len++;
  }
  return len;
}

/** Exakter Zahlenwert eines Wortes als JavaScript-Zahl (für Anzeige und Tests). */
export function toNumber(w: Word): number {
  const k = kindOf(w);
  const s = w.sign ? -1 : 1;
  if (k === 'zero') return s * 0;
  if (k === 'infinity') return s * Infinity;
  return s * significand(w) * 2 ** (w.exp - MANT_BITS);
}

/**
 * Wandelt eine JavaScript-Zahl in ein Z3-Wort (abgeschnitten).
 * Nur für Tests und Werkzeuge gedacht; die Maschine selbst rechnet
 * Eingaben über die Dezimalwandlung um.
 */
export function fromNumber(x: number): Word {
  if (Number.isNaN(x)) throw new RangeError('NaN hat kein Z3-Gegenstück');
  const sign: 0 | 1 = x < 0 || Object.is(x, -0) ? 1 : 0;
  const a = Math.abs(x);
  if (a === 0) return zero(sign);
  if (!Number.isFinite(a)) return infinity(sign);
  const e = Math.floor(Math.log2(a));
  // 40 Nachkommabits: genug, damit das Abschneiden auf 15 Bit exakt ist,
  // auch wenn log2 an Zweierpotenzgrenzen um eins danebenliegt.
  const sig = Math.floor(a * 2 ** (40 - e));
  return normalize(sign, sig, e - 40);
}

/** Packt ein Wort in die 22 Bit des Speichers: [s | e(7) | m(14)]. */
export function encode(w: Word): number {
  const e = w.exp & ((1 << EXP_BITS) - 1);
  return (w.sign << (EXP_BITS + MANT_BITS)) | (e << MANT_BITS) | w.mant;
}

export function decode(bits: number): Word {
  if (!Number.isInteger(bits) || bits < 0 || bits >= 1 << 22) {
    throw new RangeError(`${bits} ist kein 22-Bit-Wort`);
  }
  const sign = ((bits >> (EXP_BITS + MANT_BITS)) & 1) as 0 | 1;
  let e = (bits >> MANT_BITS) & ((1 << EXP_BITS) - 1);
  if (e >= 1 << (EXP_BITS - 1)) e -= 1 << EXP_BITS;
  return makeWord(sign, e, bits & MANT_MASK);
}

/** Bitdarstellung als lesbarer Text, z. B. "0 0000011 01000000000000". */
export function toBitString(w: Word): string {
  const bits = encode(w).toString(2).padStart(22, '0');
  return `${bits.slice(0, 1)} ${bits.slice(1, 8)} ${bits.slice(8)}`;
}

export function equals(a: Word, b: Word): boolean {
  const ka = kindOf(a);
  if (ka !== kindOf(b)) return false;
  if (ka === 'zero') return true;
  return a.sign === b.sign && (ka === 'infinity' || (a.exp === b.exp && a.mant === b.mant));
}
