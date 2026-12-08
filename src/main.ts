// Platzhalter bis zur Konsole (Schritt 3): rechnet ein kleines Programm vor.
import { Z3, assemble, fromNumber, toNumber } from './core';

const z = new Z3(assemble('Pr 0\nPr 1\nLs1\nPr 2\nLm\nPs 3'));
z.memory[0] = fromNumber(3);
z.memory[1] = fromNumber(4);
z.memory[2] = fromNumber(5);
z.run();

const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `
  <h1>Zuse Z3 Simulator</h1>
  <p>(3 + 4) · 5 = ${toNumber(z.memory[3]!)} in ${z.cycles} Takten
  (${z.elapsedSeconds.toFixed(1)} s auf der Original-Z3).</p>
  <p>Die Konsole folgt in Schritt 3.</p>`;

