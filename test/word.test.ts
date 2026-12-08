import { describe, expect, it } from 'vitest';
import {
  decode,
  encode,
  fromNumber,
  kindOf,
  makeWord,
  normalize,
  toBitString,
  toNumber,
} from '../src/core/word';

describe('22-Bit-Wort', () => {
  it('stellt 1 als Exponent 0, Mantisse 0 dar', () => {
    const one = fromNumber(1);
    expect(one).toMatchObject({ sign: 0, exp: 0, mant: 0 });
    expect(toNumber(one)).toBe(1);
  });

  it('stellt 3 als 1,1₂ · 2¹ dar', () => {
    expect(fromNumber(3)).toMatchObject({ exp: 1, mant: 1 << 13 });
  });

  it('kennt Null und Unendlich über den Exponenten', () => {
    expect(kindOf(makeWord(0, -64, 123))).toBe('zero');
    expect(kindOf(makeWord(1, 63, 0))).toBe('infinity');
    expect(toNumber(makeWord(1, 63, 0))).toBe(-Infinity);
  });

  it('hat den Wertebereich 2^-63 … 1,999 · 2^62', () => {
    expect(toNumber(fromNumber(2 ** -63))).toBe(2 ** -63);
    expect(kindOf(fromNumber(2 ** -64))).toBe('zero');
    expect(toNumber(fromNumber(2 ** 62 * 1.99993896484375))).toBe(2 ** 62 * 1.99993896484375);
    expect(kindOf(fromNumber(2 ** 63))).toBe('infinity');
  });

  it('schneidet überzählige Bits ab statt zu runden', () => {
    // 1 + 2^-14 ist darstellbar, 1 + 2^-15 nicht → abgeschnitten auf 1
    expect(toNumber(fromNumber(1 + 2 ** -14))).toBe(1 + 2 ** -14);
    expect(toNumber(fromNumber(1 + 2 ** -15))).toBe(1);
    expect(toNumber(fromNumber(-(1 + 2 ** -15)))).toBe(-1);
  });

  it('packt und entpackt 22 Bit verlustfrei', () => {
    for (const x of [1, -1, 0.1, 3.14159, -2.5e-10, 1e18]) {
      const w = fromNumber(x);
      expect(decode(encode(w))).toEqual(w);
    }
    expect(encode(makeWord(1, -1, 0))).toBe(0b1_1111111_00000000000000);
    expect(toBitString(fromNumber(1))).toBe('0 0000000 00000000000000');
  });

  it('normalisiert beliebige Ganzzahlen', () => {
    expect(toNumber(normalize(0, 10, 0))).toBe(10);
    expect(toNumber(normalize(0, 1, -3))).toBe(0.125);
  });
});
