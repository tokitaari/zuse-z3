# Zuse Z3 Simulator

**Deutsch** · [English](#english)

**Ausprobieren:** https://tokitaari.github.io/zuse-z3/

Eine originalgetreue Simulation der Zuse Z3 von 1941 im Browser, mit der Ein-/Ausgabe-Konsole im Stil des Originals. Gedacht für Schüler, Studenten und alle, die verstehen möchten, wie der erste funktionsfähige programmgesteuerte Rechner der Welt arbeitete.

## Stand

- [x] Rechenkern: 22-Bit-Gleitkomma, alle neun Befehle, Taktzählung, Lochstreifen, Dezimalwandlung, Ausnahmen
- [x] Konsole (Tastatur, Lampenfeld, Bedienung, Lochstreifen mit Editor), Deutsch und Englisch, mit Erklärungen in zwei Stufen
- [x] Beispielprogramme, Einstiegsanleitung, Veröffentlichung über GitHub Pages

## Bedienung

1. Unter **Beispiele** ein Programm wählen oder eigenes ins Feld **Programm** schreiben (ein Befehl pro Zeile, Kommentare nach `;`) und **Streifen stanzen**.
2. **Start** drücken. Bei `Lu` wartet die Z3: je Ziffernspalte eine Taste, Exponent und Vorzeichen wählen, **Eingabe**.
3. Bei `Ld` zeigt das Lampenfeld das Ergebnis; mit **Weiter** läuft die Maschine weiter.
4. **Einzelschritt** führt einen Befehl aus, **Innenleben zeigen** blendet Register und Speicher ein, jeder **?**-Knopf erklärt ein Bauteil.

Beim ersten Besuch öffnet sich die Anleitung **Erste Schritte** (3 + 4 wie 1941).

## Die Z3 in Kürze

| | |
| --- | --- |
| Zahlenformat | 22 Bit: 1 Vorzeichen, 7 Bit Exponent (Zweierkomplement), 14 Bit Mantisse mit impliziter führender 1 |
| Sonderwerte | Null (Exponent −64), Unendlich (Exponent 63), „unbestimmt“ hält die Maschine an |
| Speicher | 64 Worte |
| Takt | ca. 5,3 Hz |
| Befehle | `Pr z` laden, `Ps z` speichern, `Ls1` +, `Ls2` −, `Lm` ·, `Li` /, `Lw` √, `Lu` Tastatur, `Ld` Anzeige |

Quelle: Raúl Rojas, [*Konrad Zuse's Legacy: The Architecture of the Z1 and Z3*](https://www.inf.fu-berlin.de/inst/ag-ki/rojas_home/documents/1996/Konrad_Zuses_Legacy.pdf), IEEE Annals of the History of Computing 19(2), 1997.

## Entwicklung

```sh
npm install
npm test        # Tests des Rechenkerns
npm run dev     # Entwicklungsserver
npm run build   # statische Seite in dist/
```

Der Rechenkern liegt in `src/core/` und läuft ohne Browser:

```ts
import { Z3, assemble, fromNumber, toNumber } from './src/core';

const z3 = new Z3(assemble('Pr 0\nPr 1\nLs1\nPs 2'));
z3.memory[0] = fromNumber(3);
z3.memory[1] = fromNumber(4);
z3.run();
toNumber(z3.memory[2]); // 7, nach 5 Takten
```

### Annahmen

Wo die Quellen keine Einzelheiten nennen, trifft der Simulator diese Annahmen:

- Ergebnisse der Rechenbefehle werden auf 15 signifikante Bit abgeschnitten, nicht gerundet.
- Beim Ausrichten für Addition und Subtraktion werden 2 Schutzbits mitgeführt.
- Die Wurzel aus einer negativen Zahl gilt als „unbestimmt“.
- Tastatureingaben werden als d,ddd · 10^e gelesen; die Kommaverschiebung ist in den 9 Grundtakten enthalten.
- Die Dezimalwandlung läuft in den breiteren Registern des Rechenwerks; beim Ablegen auf 15 Bit und bei der Anzeige wird gerundet, sodass eine eingetippte Zahl unverändert wieder angezeigt wird.
- Aussehen der Konsole nach dem Nachbau von 1961 (Deutsches Museum), Funktion nach dem Original von 1941.

---

## English

A faithful browser simulation of Konrad Zuse's Z3 (1941), including its input/output console. Aimed at pupils, students and anyone curious how the world's first working programmable computer operated.

The core simulator (`src/core/`) implements the 22-bit floating-point format, all nine instructions, cycle counting, punched tape, decimal conversion and exception handling, following [Rojas (1997)](https://www.inf.fu-berlin.de/inst/ag-ki/rojas_home/documents/1996/Konrad_Zuses_Legacy.pdf). The console (keyboard, lamp display, controls, punched tape with editor) has German and English texts and explanations at two levels of depth.

**Try it:** https://tokitaari.github.io/zuse-z3/ — the guide *First steps* opens on your first visit.

Run `npm install`, then `npm test`, `npm run dev` or `npm run build`.

## Lizenz / License

MIT
