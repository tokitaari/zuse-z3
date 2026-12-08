import { describe, expect, it } from 'vitest';
import { conversionCycles, decimalToWord, formatDisplay, wordToDisplay } from '../src/core/decimal';
import { INFINITY, ZERO, fromNumber, toNumber } from '../src/core/word';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('Dezimaleingabe', () => {
  it('liest d,ddd · 10^e', () => {
    expect(toNumber(decimalToWord({ sign: 0, digits: [1, 0, 0, 0], exponent: 0 }))).toBe(1);
    expect(toNumber(decimalToWord({ sign: 0, digits: [2, 5, 0, 0], exponent: 1 }))).toBe(25);
    expect(toNumber(decimalToWord({ sign: 1, digits: [3, 0, 0, 0], exponent: 0 }))).toBe(-3);
    expect(rel(toNumber(decimalToWord({ sign: 0, digits: [3, 1, 4, 2], exponent: 0 })), 3.142)).toBeLessThan(2 ** -12);
  });
  it('deckt 1 · 10^-8 bis 9,999 · 10^8 ab', () => {
    expect(rel(toNumber(decimalToWord({ sign: 0, digits: [1, 0, 0, 0], exponent: -8 })), 1e-8)).toBeLessThan(2 ** -11);
    expect(rel(toNumber(decimalToWord({ sign: 0, digits: [9, 9, 9, 9], exponent: 8 })), 9.999e8)).toBeLessThan(2 ** -12);
    expect(() => decimalToWord({ sign: 0, digits: [1, 0, 0, 0], exponent: 9 })).toThrow();
  });
  it('braucht 9 + 4·|e| Takte', () => {
    expect(conversionCycles(0)).toBe(9);
    expect(conversionCycles(-8)).toBe(41);
    expect(conversionCycles(8)).toBe(41);
  });
});

describe('Lampenfeld', () => {
  it('zeigt 7 als 07,000 · 10^0', () => {
    const d = wordToDisplay(fromNumber(7));
    expect(d.digits).toEqual([0, 7, 0, 0, 0]);
    expect(d.exponent).toBe(0);
    expect(formatDisplay(d)).toBe('+07,000 · 10^+0');
  });
  it('normalisiert auf eine Vorkommastelle', () => {
    const d = wordToDisplay(fromNumber(1234));
    expect(d.exponent).toBe(3);
    expect(d.digits.slice(0, 3)).toEqual([0, 1, 2]);
  });
  it('nutzt die fünfte Stelle oberhalb von 10^8', () => {
    const d = wordToDisplay(fromNumber(1.5e9));
    expect(d.exponent).toBe(8);
    // 15,000 · 10^8; acht Divisionen durch 10 mit Abschneiden kosten ein paar Einheiten
    const shown = Number(d.digits.join(''));
    expect(d.digits[0]).toBe(1);
    expect(Math.abs(shown - 15000)).toBeLessThan(10);
    expect(d.kind).toBe('number');
  });
  it('zeigt führende Nullen unterhalb von 10^-8', () => {
    const d = wordToDisplay(fromNumber(5e-10));
    expect(d.exponent).toBe(-8);
    expect([[0, 0, 0, 5, 0], [0, 0, 0, 4, 9]]).toContainEqual(d.digits);
  });
  it('zeigt exakt darstellbare Summen ohne Abschneidefehler', () => {
    const a = decimalToWord({ sign: 0, digits: [2, 0, 0, 0], exponent: 0 });
    const b = decimalToWord({ sign: 0, digits: [3, 0, 0, 0], exponent: 1 });
    expect(toNumber(a) + toNumber(b)).toBe(32);
    expect(wordToDisplay(fromNumber(32)).digits).toEqual([0, 3, 2, 0, 0]);
  });
  it('zeigt 1/3 als 03,333 · 10^-1', () => {
    const d = wordToDisplay(fromNumber(1 / 3));
    expect(d.exponent).toBe(-1);
    expect(d.digits).toEqual([0, 3, 3, 3, 3]);
  });
  it('zeigt jede eingetippte Zahl unverändert wieder an (Lu → Ld)', () => {
    for (const e of [-8, -3, 0, 4, 8]) {
      for (let n = 1000; n <= 9999; n++) {
        const digits = [...String(n)].map(Number) as [number, number, number, number];
        const d = wordToDisplay(decimalToWord({ sign: 0, digits, exponent: e }));
        expect(d.exponent).toBe(e);
        expect(d.digits.join('')).toBe('0' + n);
      }
    }
  });
  it('π = 3,141 bleibt 3,141', () => {
    const d = wordToDisplay(decimalToWord({ sign: 0, digits: [3, 1, 4, 1], exponent: 0 }));
    expect(formatDisplay(d)).toBe('+03,141 · 10^+0');
  });
  it('meldet Überlauf, Null und Unendlich', () => {
    expect(wordToDisplay(fromNumber(5e9)).kind).toBe('overflow');
    expect(wordToDisplay(ZERO).kind).toBe('zero');
    expect(wordToDisplay(INFINITY).kind).toBe('infinity');
  });
  it('Ein- und Ausgabe passen zusammen', () => {
    const w = decimalToWord({ sign: 0, digits: [4, 2, 0, 0], exponent: 2 });
    const d = wordToDisplay(w);
    expect(d.exponent).toBe(2);
    // Abschneiden kann die letzte Stelle um eins drücken
    expect([[0, 4, 2, 0, 0], [0, 4, 1, 9, 9]]).toContainEqual(d.digits);
  });
});
