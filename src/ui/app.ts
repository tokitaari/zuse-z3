/**
 * Oberfläche: Konsole (Tastatur, Lampenfeld, Bedienung), Lochstreifen mit
 * Editor, Innenleben (Register, Speicher) und Erklärungen.
 */

import {
  CLOCK_HZ,
  type DisplayValue,
  ParseError,
  Z3,
  assemble,
  decodeInstruction,
  formatInstruction,
  holePattern,
  kindOf,
  toBitString,
  toNumber,
  type Word,
} from '../core';
import { EXAMPLES } from './examples';
import { type Lang, TOPICS, lang, setLang, t, tp } from './i18n';

type Speed = 'original' | 'fast' | 'instant';
const SPEED_FACTOR: Record<Speed, number> = { original: 1, fast: 20, instant: Infinity };

interface KeyState {
  digits: (number | null)[];
  exponent: number;
  sign: 0 | 1;
}

export class App {
  private z3 = new Z3();
  private source = EXAMPLES[0]!.source;
  private exampleId = EXAMPLES[0]!.id;
  private parseError: string | null = null;
  private keys: KeyState = { digits: [null, null, null, null], exponent: 0, sign: 0 };
  private running = false;
  private timer: number | null = null;
  private speed: Speed = 'original';
  private internals = false;
  private lastDisplay: DisplayValue | null = null;
  private helpTopic: string | null = null;
  private helpDeep = false;

  constructor(private root: HTMLElement) {
    setLang(lang());
    this.punch();
    if (!localStorage.getItem('z3-seen')) {
      this.helpTopic = 'firstSteps';
      localStorage.setItem('z3-seen', '1');
    }
    this.render();
    root.addEventListener('click', (e) => this.onClick(e));
    root.addEventListener('change', (e) => this.onChange(e));
    root.addEventListener('input', (e) => this.onInput(e));
  }

  // ---------- Ablauf ----------

  private punch(): void {
    try {
      const tape = assemble(this.source);
      const ex = EXAMPLES.find((x) => x.id === this.exampleId);
      this.stop();
      this.z3.loadTape(tape, { loop: this.z3.loop || !!ex?.loop });
      this.parseError = null;
      this.lastDisplay = null;
    } catch (err) {
      this.parseError = err instanceof ParseError ? err.message : String(err);
    }
  }

  private start(): void {
    if (this.z3.state === 'finished' || this.z3.state === 'halted') this.z3.reset();
    this.running = true;
    this.tick();
  }

  private stop(): void {
    this.running = false;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
  }

  /** Einen Befehl ausführen und den nächsten nach der Originaldauer planen. */
  private tick(): void {
    this.timer = null;
    if (!this.running) return;
    if (this.speed === 'instant') {
      // Bis zum nächsten Halt (Lu, Ld, Ende) ohne Pause, Ringstreifen begrenzt
      let guard = 0;
      while (this.z3.state === 'ready' && guard++ < 5000) this.z3.step();
      this.afterStep();
      if (this.z3.state === 'ready') this.timer = window.setTimeout(() => this.tick(), 50);
      return;
    }
    if (this.z3.state !== 'ready') {
      this.afterStep();
      return;
    }
    const cycles = this.z3.step() ?? 0;
    this.afterStep();
    const ms = (Math.max(cycles, 1) * 1000) / CLOCK_HZ / SPEED_FACTOR[this.speed];
    if (this.z3.state === 'ready') this.timer = window.setTimeout(() => this.tick(), ms);
  }

  private singleStep(): void {
    this.stop();
    if (this.z3.state === 'finished' || this.z3.state === 'halted') this.z3.reset();
    this.z3.step();
    this.afterStep();
  }

  private afterStep(): void {
    if (this.z3.state === 'showingOutput') this.lastDisplay = this.z3.display;
    if (this.z3.state === 'halted' || this.z3.state === 'finished') this.running = false;
    this.render();
  }

  private enterNumber(): void {
    if (this.z3.state !== 'waitingForInput') return;
    const d = this.keys.digits.map((x) => x ?? 0) as [number, number, number, number];
    this.z3.input({ sign: this.keys.sign, digits: d, exponent: this.keys.exponent });
    this.keys = { digits: [null, null, null, null], exponent: 0, sign: 0 };
    this.lastDisplay = null;
    this.continueAfterWait();
  }

  private acknowledge(): void {
    if (this.z3.state !== 'showingOutput') return;
    this.z3.acknowledge();
    this.continueAfterWait();
  }

  private continueAfterWait(): void {
    if (this.running && this.z3.state === 'ready') {
      // Die Wandlungstakte von Lu/Ld vergehen vor dem nächsten Befehl
      const last = this.z3.history[this.z3.history.length - 1];
      const ms = this.speed === 'instant' ? 0 : ((last?.cycles ?? 1) * 1000) / CLOCK_HZ / SPEED_FACTOR[this.speed];
      this.timer = window.setTimeout(() => this.tick(), ms);
    }
    this.render();
  }

  // ---------- Ereignisse ----------

  private onClick(e: Event): void {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]');
    if (!el) return;
    const a = el.dataset.action!;
    const v = el.dataset.value ?? '';
    switch (a) {
      case 'digit': {
        const [col, digit] = v.split(':').map(Number) as [number, number];
        this.keys.digits[col] = this.keys.digits[col] === digit ? null : digit;
        break;
      }
      case 'exp':
        this.keys.exponent = Number(v);
        break;
      case 'sign':
        this.keys.sign = v === '1' ? 1 : 0;
        break;
      case 'clear':
        this.keys = { digits: [null, null, null, null], exponent: 0, sign: 0 };
        break;
      case 'enter':
        this.enterNumber();
        return;
      case 'ack':
        this.acknowledge();
        return;
      case 'start':
        this.start();
        return;
      case 'stop':
        this.stop();
        break;
      case 'step':
        this.singleStep();
        return;
      case 'reset':
        this.stop();
        this.z3.reset();
        this.z3.clearMemory();
        this.lastDisplay = null;
        break;
      case 'punch':
        this.punch();
        break;
      case 'lang':
        setLang(v as Lang);
        break;
      case 'help':
        this.helpTopic = v;
        this.helpDeep = false;
        break;
      case 'help-depth':
        this.helpDeep = !this.helpDeep;
        break;
      case 'help-close':
        this.helpTopic = null;
        break;
      case 'internals':
        this.internals = !this.internals;
        break;
      default:
        return;
    }
    this.render();
  }

  private onChange(e: Event): void {
    const el = e.target as HTMLInputElement | HTMLSelectElement;
    if (el.name === 'speed') {
      this.speed = el.value as Speed;
      if (this.running) {
        if (this.timer !== null) window.clearTimeout(this.timer);
        this.tick();
      }
    } else if (el.name === 'loop') {
      this.z3.loop = (el as HTMLInputElement).checked;
    } else if (el.name === 'example') {
      const ex = EXAMPLES.find((x) => x.id === el.value);
      if (ex) {
        this.exampleId = ex.id;
        this.source = ex.source;
        this.z3.loop = !!ex.loop;
        this.z3.clearMemory();
        this.punch();
      }
    }
    this.render();
  }

  private onInput(e: Event): void {
    const el = e.target as HTMLTextAreaElement;
    if (el.name === 'source') this.source = el.value;
  }

  // ---------- Darstellung ----------

  private render(): void {
    const focus = document.activeElement as HTMLTextAreaElement | null;
    const editing = focus?.name === 'source';
    const sel = editing ? [focus.selectionStart, focus.selectionEnd] : null;

    this.root.innerHTML = `
      <header class="top">
        <div>
          <h1>${t('title')} ${this.helpBtn('overview')}</h1>
          <p class="subtitle">${t('subtitle')}</p>
        </div>
        <div class="top-actions">
        <button class="btn small" data-action="help" data-value="firstSteps">${t('firstSteps')}</button>
        <div class="langs" role="group" aria-label="Sprache / Language">
          ${(['de', 'en'] as Lang[])
            .map((l) => `<button data-action="lang" data-value="${l}" aria-pressed="${lang() === l}">${l.toUpperCase()}</button>`)
            .join('')}
        </div>
        </div>
      </header>
      <div class="layout">
        <section class="console" aria-label="Konsole">
          <div class="panel-row">
            ${this.renderKeyboard()}
            ${this.renderLamps()}
          </div>
          ${this.renderControls()}
        </section>
        ${this.renderTape()}
      </div>
      ${this.internals ? this.renderInternals() : ''}
      ${this.renderHelp()}
    `;

    if (editing && sel) {
      const ta = this.root.querySelector<HTMLTextAreaElement>('textarea[name=source]');
      ta?.focus();
      ta?.setSelectionRange(sel[0]!, sel[1]!);
    }
    const cur = this.root.querySelector('.tape-row.current');
    cur?.scrollIntoView({ block: 'nearest' });
  }

  private helpBtn(topic: string): string {
    const name = TOPICS[topic] ? tp(TOPICS[topic].title) : t('help');
    return `<button class="help" data-action="help" data-value="${topic}" title="${name}" aria-label="${t('help')}: ${name}">?</button>`;
  }

  private renderKeyboard(): string {
    const waiting = this.z3.state === 'waitingForInput';
    const cols = [0, 1, 2, 3]
      .map(
        (c) => `
        <div class="key-col">
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
            .map(
              (d) =>
                `<button class="key${this.keys.digits[c] === d ? ' down' : ''}" data-action="digit" data-value="${c}:${d}" aria-pressed="${this.keys.digits[c] === d}">${d}</button>`,
            )
            .join('')}
        </div>${c === 0 ? `<div class="comma">${comma()}</div>` : ''}`,
      )
      .join('');
    const exps = Array.from({ length: 17 }, (_, i) => i - 8)
      .map(
        (e) =>
          `<button class="key exp${this.keys.exponent === e ? ' down' : ''}" data-action="exp" data-value="${e}" aria-pressed="${this.keys.exponent === e}">${e > 0 ? '+' + e : e}</button>`,
      )
      .join('');
    return `
      <div class="plate keyboard${waiting ? ' active' : ''}">
        <h2>${t('keyboard')} ${this.helpBtn('keyboard')}</h2>
        <div class="sign-keys">
          <span>${t('sign')}</span>
          <button class="key${this.keys.sign === 0 ? ' down' : ''}" data-action="sign" data-value="0">+</button>
          <button class="key${this.keys.sign === 1 ? ' down' : ''}" data-action="sign" data-value="1">−</button>
        </div>
        <div class="digits">${cols}</div>
        <div class="exp-label">${t('exponent')} (10<sup>e</sup>)</div>
        <div class="exp-row">${exps}</div>
        <div class="plate-actions">
          <button class="btn" data-action="clear">${t('clearKeys')}</button>
          <button class="btn primary" data-action="enter" ${waiting ? '' : 'disabled'}>${t('enter')}</button>
        </div>
      </div>`;
  }

  private renderLamps(): string {
    const d = this.lastDisplay;
    const showing = this.z3.state === 'showingOutput';
    const lit = (on: boolean) => (on ? ' lit' : '');
    const num = d && (d.kind === 'number' || d.kind === 'overflow');
    const cols = [0, 1, 2, 3, 4]
      .map((c) => {
        const values = c === 0 ? [0, 1] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        return `<div class="lamp-col">${values
          .map((v) => `<span class="lamp${lit(!!num && d!.digits[c] === v)}">${v}</span>`)
          .join('')}</div>${c === 1 ? `<div class="comma">${comma()}</div>` : ''}`;
      })
      .join('');
    const exps = Array.from({ length: 17 }, (_, i) => i - 8)
      .map((e) => `<span class="lamp small${lit(!!num && d!.exponent === e)}">${e > 0 ? '+' + e : e}</span>`)
      .join('');
    const ex = this.z3.exception;
    return `
      <div class="plate lamps${showing ? ' active' : ''}">
        <h2>${t('lamps')} ${this.helpBtn('lamps')}</h2>
        <div class="lamp-body">
          <div class="signals">
            <span class="lamp signal${lit(d?.kind === 'zero')}">${t('lampZero')}</span>
            <span class="lamp signal${lit(d?.kind === 'infinity')}">${t('lampInf')}</span>
            <span class="lamp signal warn${lit(ex === 'undefined')}">${t('lampUndef')}</span>
            <span class="lamp signal warn${lit(d?.kind === 'overflow')}">${t('lampOverflow')}</span>
          </div>
          <div class="sign-lamps">
            <span class="lamp${lit(!!d && d.kind !== 'zero' && d.sign === 0)}">+</span>
            <span class="lamp${lit(!!d && d.kind !== 'zero' && d.sign === 1)}">−</span>
          </div>
          <div class="digits">${cols}</div>
        </div>
        <div class="exp-label">${t('exponent')} (10<sup>e</sup>)</div>
        <div class="exp-row lamps-row">${exps}</div>
        <div class="plate-actions">
          <button class="btn primary" data-action="ack" ${showing ? '' : 'disabled'}>${t('acknowledge')}</button>
        </div>
      </div>`;
  }

  private stateText(): string {
    const s = this.z3.state;
    if (s === 'halted') return this.z3.exception === 'invalidCode' ? t('stateInvalid') : t('stateHalted');
    if (s === 'ready' && this.running) return t('stateRunning');
    const key = {
      ready: 'stateReady',
      waitingForInput: 'stateWaitingForInput',
      showingOutput: 'stateShowingOutput',
      finished: 'stateFinished',
    } as const;
    return t(key[s]);
  }

  private renderControls(): string {
    const secs = this.z3.elapsedSeconds;
    const fmt = new Intl.NumberFormat(lang(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    return `
      <div class="plate controls">
        <h2>${t('controls')} ${this.helpBtn('timing')}</h2>
        <div class="control-row">
          <button class="btn primary" data-action="start" ${this.running ? 'disabled' : ''}>▶ ${t('start')}</button>
          <button class="btn" data-action="stop" ${this.running ? '' : 'disabled'}>■ ${t('stop')}</button>
          <button class="btn" data-action="step">⏵ ${t('stepBtn')}</button>
          <button class="btn" data-action="reset">↺ ${t('reset')}</button>
          <label>${t('speed')}
            <select name="speed">
              <option value="original" ${this.speed === 'original' ? 'selected' : ''}>${t('speedOriginal')}</option>
              <option value="fast" ${this.speed === 'fast' ? 'selected' : ''}>${t('speedFast')}</option>
              <option value="instant" ${this.speed === 'instant' ? 'selected' : ''}>${t('speedInstant')}</option>
            </select>
          </label>
          <label><input type="checkbox" name="loop" ${this.z3.loop ? 'checked' : ''}/> ${t('loop')}</label>
        </div>
        <div class="status" role="status" aria-live="polite">
          <span class="state state-${this.z3.state}">${this.stateText()}</span>
          <span>${t('cycles')}: <b>${this.z3.cycles}</b></span>
          <span>${t('time')}: <b>${fmt.format(secs)} s</b></span>
          <button class="btn small" data-action="internals" aria-pressed="${this.internals}">${t('showInternals')}</button>
        </div>
      </div>`;
  }

  private renderTape(): string {
    // Bei Lu/Ld ist der Leser schon weitergerückt; markiert wird der wartende Befehl.
    const waiting = this.z3.state === 'waitingForInput' || this.z3.state === 'showingOutput' || this.z3.state === 'halted';
    const last = this.z3.history[this.z3.history.length - 1];
    const marked = waiting && last && this.z3.state !== 'halted' ? last.position : this.z3.position;
    const rows = this.z3.tape
      .map((code, i) => {
        const ins = decodeInstruction(code);
        const holes = holePattern(code)
          .split('')
          .map((h) => `<span class="hole${h === '●' ? ' punched' : ''}"></span>`)
          .join('');
        const cls = i === marked && this.z3.state !== 'finished' ? ' current' : '';
        return `<div class="tape-row${cls}"><span class="sprocket"></span>${holes}<span class="sprocket"></span><span class="mn">${ins ? formatInstruction(ins) : '?'}</span></div>`;
      })
      .join('');
    const ex = EXAMPLES.find((x) => x.id === this.exampleId);
    return `
      <section class="plate tape-panel" aria-label="${t('tape')}">
        <h2>${t('tape')} ${this.helpBtn('tape')} ${this.helpBtn('instructions')}</h2>
        <label class="examples">${t('examples')}
          <select name="example">
            ${EXAMPLES.map((x) => `<option value="${x.id}" ${x.id === this.exampleId ? 'selected' : ''}>${tp(x.title)}</option>`).join('')}
          </select>
        </label>
        ${ex ? `<p class="hint">${tp(ex.hint)}</p>` : ''}
        <div class="tape-wrap">
          <div class="editor">
            <label for="src">${t('editor')}</label>
            <textarea id="src" name="source" spellcheck="false" wrap="off" rows="12">${escapeHtml(this.source)}</textarea>
            ${this.parseError ? `<p class="error">${t('parseError')}: ${escapeHtml(this.parseError)}</p>` : ''}
            <button class="btn primary" data-action="punch">${t('punch')}</button>
          </div>
          <div class="film" aria-label="${t('tape')}">${rows}</div>
        </div>
      </section>`;
  }

  private renderInternals(): string {
    const reg = (name: string, w: Word) => `
      <div class="reg"><b>${name}</b> <span class="val">${fmtWord(w)}</span> <code>${toBitString(w)}</code></div>`;
    const cells = this.z3.memory
      .map((w, i) => `<div class="cell${kindOf(w) === 'zero' ? ' empty' : ''}"><span class="addr">${i}</span>${fmtWord(w)}</div>`)
      .join('');
    return `
      <section class="plate internals">
        <h2>${t('registers')} ${this.helpBtn('registers')} ${this.helpBtn('numbers')}</h2>
        ${reg('R1', this.z3.r1)}${reg('R2', this.z3.r2)}
        <h2>${t('memory')}</h2>
        <div class="memory">${cells}</div>
      </section>`;
  }

  private renderHelp(): string {
    if (!this.helpTopic) return '';
    const topic = TOPICS[this.helpTopic];
    if (!topic) return '';
    return `
      <div class="help-backdrop" data-action="help-close"></div>
      <aside class="help-panel" role="dialog" aria-modal="true" aria-label="${tp(topic.title)}">
        <h2>${tp(topic.title)}</h2>
        <div class="help-body">${tp(topic.short)}${this.helpDeep ? `<hr/>${tp(topic.deep)}` : ''}</div>
        <div class="plate-actions">
          <button class="btn" data-action="help-depth">${this.helpDeep ? t('less') : t('more')}</button>
          <button class="btn primary" data-action="help-close">${t('close')}</button>
        </div>
      </aside>`;
  }
}

const comma = () => (lang() === 'de' ? ',' : '.');

function fmtWord(w: Word): string {
  const k = kindOf(w);
  if (k === 'zero') return '0';
  if (k === 'infinity') return w.sign ? '−∞' : '+∞';
  return String(Number(toNumber(w).toPrecision(5)));
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
