import { describe, expect, it } from 'vitest';
import { type ArithResult, add, div, isqrt, mul, sqrt, sub } from '../src/core/arithmetic';
import { INFINITY, ZERO, fromNumber, infinity, kindOf, toNumber } from '../src/core/word';

const n = fromNumber;
const val = (r: ArithResult): number => {
  if (!r.ok) throw new Error('unbestimmt');
  return toNumber(r.value);
};
/** relative Genauigkeit von 15 Bit */
const close = (a: number, b: number) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(2 ** -13);

describe('Addition und Subtraktion', () => {
  it('rechnet exakt darstellbare Werte exakt', () => {
    expect(val(add(n(3), n(4)))).toBe(7);
    expect(val(sub(n(3), n(4)))).toBe(-1);
    expect(val(add(n(-2.5), n(1.25)))).toBe(-1.25);
    expect(val(sub(n(-2), n(-2)))).toBe(0);
  });

  it('meldet eine negative Mantissendifferenz (Ls2 braucht dann 5 Takte)', () => {
    const r = sub(n(3), n(4));
    expect(r.ok && r.negativeDifference).toBe(true);
    const r2 = sub(n(4), n(3));
    expect(r2.ok && r2.negativeDifference).toBe(false);
  });

  it('verliert den kleineren Summanden bei großem Exponentenabstand', () => {
    expect(val(add(n(1), n(2 ** -20)))).toBe(1);
  });

  it('behandelt Null und Unendlich', () => {
    expect(val(add(ZERO, n(5)))).toBe(5);
    expect(val(sub(ZERO, n(5)))).toBe(-5);
    expect(val(add(INFINITY, n(5)))).toBe(Infinity);
    expect(val(sub(n(5), INFINITY))).toBe(-Infinity);
    expect(add(INFINITY, infinity(0)).ok).toBe(true);
    expect(sub(INFINITY, INFINITY).ok).toBe(false); // ∞ − ∞ unbestimmt
  });

  it('läuft über nach Unendlich', () => {
    const big = n(1.9 * 2 ** 62);
    const r = add(big, big);
    expect(r.ok && kindOf(r.value)).toBe('infinity');
  });
});

describe('Multiplikation', () => {
  it('rechnet', () => {
    expect(val(mul(n(3), n(4)))).toBe(12);
    expect(val(mul(n(-1.5), n(2)))).toBe(-3);
    close(val(mul(n(3.1416), n(2.7183))), 3.1416 * 2.7183);
  });
  it('0 · ∞ ist unbestimmt, sonst Sonderwerte', () => {
    expect(mul(ZERO, INFINITY).ok).toBe(false);
    expect(val(mul(ZERO, n(7)))).toBe(0);
    expect(val(mul(INFINITY, n(-7)))).toBe(-Infinity);
  });
  it('unterläuft nach Null', () => {
    const r = mul(n(2 ** -40), n(2 ** -40));
    expect(r.ok && kindOf(r.value)).toBe('zero');
  });
});

describe('Division', () => {
  it('rechnet', () => {
    expect(val(div(n(12), n(4)))).toBe(3);
    close(val(div(n(1), n(3))), 1 / 3);
    close(val(div(n(-22), n(7))), -22 / 7);
  });
  it('kennt die Sonderfälle', () => {
    expect(div(ZERO, ZERO).ok).toBe(false);
    expect(div(INFINITY, INFINITY).ok).toBe(false);
    expect(val(div(n(5), ZERO))).toBe(Infinity);
    expect(val(div(n(5), INFINITY))).toBe(0);
  });
  it('schneidet ab: 1/3 liegt knapp unter dem wahren Wert', () => {
    expect(val(div(n(1), n(3)))).toBeLessThan(1 / 3);
  });
});

describe('Quadratwurzel', () => {
  it('rechnet für gerade und ungerade Exponenten', () => {
    expect(val(sqrt(n(16)))).toBe(4);
    expect(val(sqrt(n(0.25)))).toBe(0.5);
    close(val(sqrt(n(2))), Math.SQRT2);
    close(val(sqrt(n(8))), Math.sqrt(8));
    close(val(sqrt(n(1e-10))), 1e-5);
  });
  it('Sonderfälle', () => {
    expect(val(sqrt(ZERO))).toBe(0);
    expect(val(sqrt(INFINITY))).toBe(Infinity);
    expect(sqrt(n(-4)).ok).toBe(false);
  });
  it('isqrt', () => {
    expect(isqrt(0)).toBe(0);
    expect(isqrt(15)).toBe(3);
    expect(isqrt(16)).toBe(4);
    expect(isqrt(2 ** 34 - 1)).toBe(2 ** 17 - 1);
  });
});
