import { describe, expect, it } from 'vitest';
import { assemble, decodeInstruction, encodeInstruction, holePattern, parseProgram } from '../src/core/instructions';
import { Z3 } from '../src/core/machine';
import { fromNumber, toNumber } from '../src/core/word';

describe('Befehlscodierung (Rojas 1997, Tabelle 1)', () => {
  it('stimmt mit der Tabelle überein', () => {
    expect(encodeInstruction({ op: 'Lu' })).toBe(0b01110000);
    expect(encodeInstruction({ op: 'Ld' })).toBe(0b01111000);
    expect(encodeInstruction({ op: 'Pr', address: 5 })).toBe(0b11000101);
    expect(encodeInstruction({ op: 'Ps', address: 63 })).toBe(0b10111111);
    expect(encodeInstruction({ op: 'Lm' })).toBe(0b01001000);
    expect(encodeInstruction({ op: 'Li' })).toBe(0b01010000);
    expect(encodeInstruction({ op: 'Lw' })).toBe(0b01011000);
    expect(encodeInstruction({ op: 'Ls1' })).toBe(0b01100000);
    expect(encodeInstruction({ op: 'Ls2' })).toBe(0b01101000);
  });
  it('decodiert rückwärts und erkennt ungültige Muster', () => {
    for (let c = 0; c < 256; c++) {
      const ins = decodeInstruction(c);
      if (ins) expect(encodeInstruction(ins)).toBe(c);
    }
    expect(decodeInstruction(0)).toBeNull();
    expect(decodeInstruction(0b01000000)).toBeNull();
  });
  it('liest Mnemonics', () => {
    expect(parseProgram('Pr 1\npr z2 ; Kommentar\nLs1\n# nur Kommentar\nPs12\nLd')).toEqual([
      { op: 'Pr', address: 1 },
      { op: 'Pr', address: 2 },
      { op: 'Ls1' },
      { op: 'Ps', address: 12 },
      { op: 'Ld' },
    ]);
    expect(() => parseProgram('Pr 64')).toThrow(/Zeile 1/);
    expect(() => parseProgram('Lm 3')).toThrow();
    expect(() => parseProgram('Xy')).toThrow();
    expect(holePattern(0b11000101)).toBe('●●○○○●○●');
  });
});

describe('Maschine', () => {
  it('rechnet (a + b) · c aus dem Speicher und zählt Takte', () => {
    const z = new Z3(assemble('Pr 0\nPr 1\nLs1\nPr 2\nLm\nPs 3'));
    z.memory[0] = fromNumber(3);
    z.memory[1] = fromNumber(4);
    z.memory[2] = fromNumber(5);
    expect(z.run()).toBe('finished');
    expect(toNumber(z.memory[3]!)).toBe(35);
    // 1 + 1 + 3 + 1 + 16 + 0 (Ps direkt nach Rechnung)
    expect(z.cycles).toBe(22);
    expect(z.elapsedSeconds).toBeCloseTo(22 / 5.33, 5);
  });

  it('Ps ohne vorausgehende Rechnung kostet einen Takt', () => {
    const z = new Z3(assemble('Pr 0\nPs 1'));
    z.memory[0] = fromNumber(2);
    z.run();
    expect(z.cycles).toBe(2);
    expect(toNumber(z.memory[1]!)).toBe(2);
  });

  it('Ls2 braucht 5 Takte bei negativer Differenz', () => {
    const z = new Z3(assemble('Pr 0\nPr 1\nLs2'));
    z.memory[0] = fromNumber(3);
    z.memory[1] = fromNumber(4);
    z.run();
    expect(z.cycles).toBe(1 + 1 + 5);
    expect(toNumber(z.r1)).toBe(-1);
  });

  it('wartet bei Lu auf die Tastatur und bei Ld auf die Quittung', () => {
    const z = new Z3(assemble('Lu\nLu\nLs1\nLd'));
    expect(z.run()).toBe('waitingForInput');
    z.input({ sign: 0, digits: [2, 0, 0, 0], exponent: 0 });
    expect(z.run()).toBe('waitingForInput');
    z.input({ sign: 0, digits: [3, 0, 0, 0], exponent: 1 });
    expect(z.run()).toBe('showingOutput');
    // 2 + 30 = 32 → 03,200 · 10^1 (letzte Stelle kann durch Abschneiden fallen)
    expect(z.display?.exponent).toBe(1);
    expect([[0, 3, 2, 0, 0], [0, 3, 1, 9, 9]]).toContainEqual(z.display?.digits);
    z.acknowledge();
    expect(z.state).toBe('finished');
    // 9 + 13 + 3 + 13
    expect(z.cycles).toBe(9 + 13 + 3 + 13);
  });

  it('hält bei 0/0 mit Ausnahmelampe an', () => {
    const z = new Z3(assemble('Pr 0\nPr 1\nLi\nPs 2'));
    expect(z.run()).toBe('halted');
    expect(z.exception).toBe('undefined');
    expect(z.position).toBe(2);
  });

  it('läuft als Ringstreifen weiter', () => {
    // Zelle 0 wird bei jedem Umlauf verdoppelt
    const z = new Z3(assemble('Pr 0\nPr 0\nLs1\nPs 0'), { loop: true });
    z.memory[0] = fromNumber(1);
    z.run(4 * 10);
    expect(toNumber(z.memory[0]!)).toBe(1024);
    expect(z.state).toBe('ready');
  });

  it('nach Rechnung geht der nächste Ladebefehl nach R2', () => {
    const z = new Z3(assemble('Pr 0\nPr 1\nLs1\nPr 2\nLs1\nPs 3'));
    z.memory[0] = fromNumber(1);
    z.memory[1] = fromNumber(2);
    z.memory[2] = fromNumber(3);
    z.run();
    expect(toNumber(z.memory[3]!)).toBe(6);
  });

  it('stoppt bei ungültigem Lochmuster', () => {
    const z = new Z3([0]);
    expect(z.run()).toBe('halted');
    expect(z.exception).toBe('invalidCode');
  });
});
