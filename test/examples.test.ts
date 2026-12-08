import { describe, expect, it } from 'vitest';
import { type DecimalInput, Z3, assemble, formatDisplay } from '../src/core';
import { EXAMPLES } from '../src/ui/examples';

const num = (digits: [number, number, number, number], exponent = 0, sign: 0 | 1 = 0): DecimalInput => ({
  sign,
  digits,
  exponent,
});

/** Lässt ein Beispiel mit den gegebenen Eingaben bis zur ersten Anzeige laufen. */
function runExample(id: string, inputs: DecimalInput[]) {
  const ex = EXAMPLES.find((e) => e.id === id)!;
  const z = new Z3(assemble(ex.source), { loop: ex.loop });
  for (let guard = 0; guard < 100; guard++) {
    const s = z.run();
    if (s === 'waitingForInput') z.input(inputs.shift()!);
    else return z;
  }
  return z;
}

describe('Beispielprogramme', () => {
  it('lassen sich alle stanzen', () => {
    for (const ex of EXAMPLES) expect(() => assemble(ex.source), ex.id).not.toThrow();
  });

  it('Addition: 3 + 4 = 7', () => {
    const z = runExample('add', [num([3, 0, 0, 0]), num([4, 0, 0, 0])]);
    expect(z.state).toBe('showingOutput');
    expect(formatDisplay(z.display!)).toBe('+07,000 · 10^+0');
  });

  it('Kette: (2 + 3) · 4 = 20', () => {
    const z = runExample('chain', [num([2, 0, 0, 0]), num([3, 0, 0, 0]), num([4, 0, 0, 0])]);
    expect(formatDisplay(z.display!)).toBe('+02,000 · 10^+1');
  });

  it('Pythagoras: 3, 4 → 5', () => {
    const z = runExample('pythagoras', [num([3, 0, 0, 0]), num([4, 0, 0, 0])]);
    expect(formatDisplay(z.display!)).toBe('+05,000 · 10^+0');
  });

  it('Polynom: 2·3² + 1·3 + 4 = 25', () => {
    const z = runExample('quadratic', [num([3, 0, 0, 0]), num([2, 0, 0, 0]), num([1, 0, 0, 0]), num([4, 0, 0, 0])]);
    expect(formatDisplay(z.display!)).toBe('+02,500 · 10^+1');
  });

  it('Kreisfläche: r = 2, π = 3,142 → 12,56', () => {
    const z = runExample('circle', [num([2, 0, 0, 0]), num([3, 1, 4, 2])]);
    expect(z.display!.exponent).toBe(1);
    expect(z.display!.digits.slice(0, 4)).toEqual([0, 1, 2, 5]);
  });

  it('Kreisfläche: r = 1, π = 3,141 → 3,141', () => {
    const z = runExample('circle', [num([1, 0, 0, 0]), num([3, 1, 4, 1])]);
    expect(formatDisplay(z.display!)).toBe('+03,141 · 10^+0');
  });

  it('Quadratwurzel: √2', () => {
    const z = runExample('sqrt', [num([2, 0, 0, 0])]);
    expect(formatDisplay(z.display!)).toBe('+01,414 · 10^+0');
  });

  it('Ausnahme: 0 / 0 hält an', () => {
    const z = runExample('exception', []);
    expect(z.state).toBe('halted');
    expect(z.exception).toBe('undefined');
  });

  it('Ringstreifen: laufende Summe', () => {
    const z = runExample('running-sum', [num([1, 5, 0, 0])]);
    expect(formatDisplay(z.display!)).toBe('+01,500 · 10^+0');
    z.acknowledge();
    z.run();
    z.input(num([2, 5, 0, 0]));
    z.run();
    expect(formatDisplay(z.display!)).toBe('+04,000 · 10^+0');
  });
});
