import assert from 'node:assert/strict';
import test from 'node:test';
import { initPaperGrid, paperMetrics } from '../src/scripts/paper-grid.ts';

test('il testo occupa righe intere e la prima baseline raggiunge la riga successiva', () => {
  assert.deepEqual(paperMetrics(30, 101, 16), { leading: 32, shift: 11 });
  assert.deepEqual(paperMetrics(48, 96, 16), { leading: 48, shift: 0 });
  assert.deepEqual(paperMetrics(85, 145.5, 16), { leading: 96, shift: 14.5 });
  assert.deepEqual(paperMetrics(30, -3, 16), { leading: 32, shift: 3 });
  assert.deepEqual(paperMetrics(30, 16.005, 16), { leading: 32, shift: 0 });
  assert.deepEqual(paperMetrics(30, 15.995, 16), { leading: 32, shift: 0 });
});

test('dimensioni non valide non producono correzioni CSS e il passo segue la dimensione dei quadretti', () => {
  for (const values of [
    [0, 0, 16],
    [-1, 0, 16],
    [30, 0, 0],
    [30, 0, -16],
    [NaN, 0, 16],
    [30, Infinity, 16],
    [30, 0, NaN],
  ]) {
    assert.equal(paperMetrics(...values), null);
  }
  for (const step of [12, 16, 20, 24]) {
    const metrics = paperMetrics(31, 123, step);
    assert.equal(metrics.leading % step, 0);
    assert.equal((123 + metrics.shift) % step, 0);
    assert.ok(metrics.leading >= 31);
    assert.ok(metrics.shift >= 0 && metrics.shift < step);
  }
});

test('il controller non modifica documenti senza il contenuto principale', () => {
  assert.doesNotThrow(() => initPaperGrid({ querySelector: () => null }, {})());
});

function fixture() {
  const state = { step: 16, print: false, frames: new Map(), nextFrame: 0, observers: [] };
  class Element extends EventTarget {
    style = {
      values: new Map(),
      setProperty(name, value) {
        this.values.set(name, value);
      },
      removeProperty(name) {
        this.values.delete(name);
      },
    };
    attrs = new Map();
    children = [];
    baseline = 21;
    leading = '30px';
    padding = '3px';
    visible = true;
    setAttribute(name, value) {
      this.attrs.set(name, value);
    }
    removeAttribute(name) {
      this.attrs.delete(name);
    }
    append(child) {
      child.parent = this;
      this.children.push(child);
    }
    prepend(child) {
      child.parent = this;
      this.children.unshift(child);
    }
    remove() {
      this.parent.children = this.parent.children.filter((child) => child !== this);
    }
    closest() {
      return this.covered ? this : null;
    }
    querySelector() {
      return this.nested ? this.children[0] : null;
    }
    getClientRects() {
      return this.parent.visible ? [{}] : [];
    }
    getBoundingClientRect() {
      return { height: state.step, top: this.parent?.baseline ?? 0 };
    }
  }
  const first = new Element(),
    hidden = new Element(),
    invalid = new Element(),
    covered = new Element(),
    parent = new Element();
  hidden.visible = false;
  invalid.leading = 'normal';
  covered.covered = true;
  parent.nested = true;
  parent.append(new Element());
  const main = new Element();
  main.querySelectorAll = () => [first, hidden, invalid, covered, parent];
  const document = new EventTarget();
  document.body = new Element();
  document.documentElement = new Element();
  document.querySelector = () => main;
  document.createElement = () => new Element();
  document.fonts = new EventTarget();
  document.fonts.ready = Promise.resolve();
  const window = new EventTarget();
  window.scrollY = 160;
  window.getComputedStyle = (element) => ({
    lineHeight: element.leading,
    paddingBottom: element.padding,
  });
  window.matchMedia = () => ({ matches: state.print });
  window.requestAnimationFrame = (callback) => {
    const id = ++state.nextFrame;
    state.frames.set(id, callback);
    return id;
  };
  window.cancelAnimationFrame = (id) => state.frames.delete(id);
  const previous = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
      this.observed = [];
      state.observers.push(this);
    }
    observe(element) {
      this.observed.push(element);
    }
    disconnect() {
      this.disconnected = true;
    }
  };
  const dispose = initPaperGrid(document, window);
  return {
    state,
    first,
    hidden,
    invalid,
    covered,
    parent,
    document,
    window,
    flush() {
      const callbacks = [...state.frames.values()];
      state.frames.clear();
      for (const callback of callbacks) callback();
    },
    dispose() {
      dispose();
      globalThis.ResizeObserver = previous;
    },
  };
}

test('il controller allinea il testo esposto e ricalcola su font, immagini, dimensioni e indici', async () => {
  const f = fixture();
  try {
    await f.document.fonts.ready;
    assert.equal(f.state.frames.size, 1);
    f.flush();
    assert.equal(f.first.style.values.get('--paper-leading'), '32px');
    assert.equal(f.first.style.values.get('--paper-padding-end'), '3px');
    assert.equal(f.first.style.values.get('--paper-shift'), '11px');
    assert.equal(f.hidden.style.values.get('--paper-shift'), '0px');
    assert.equal(f.invalid.attrs.has('data-paper-text'), false);
    assert.equal(f.covered.children.length, 0);
    assert.equal(f.parent.children.length, 1);
    assert.equal(f.state.observers[0].observed.length, 2);
    f.state.step = 20;
    f.first.leading = '42px';
    f.first.baseline = 38;
    f.window.dispatchEvent(new Event('resize'));
    f.state.observers[0].callback();
    assert.equal(f.state.frames.size, 1);
    f.flush();
    assert.equal(f.first.style.values.get('--paper-leading'), '60px');
    assert.equal(f.first.style.values.get('--paper-shift'), '2px');
    for (const [target, name] of [
      [f.document, 'load'],
      [f.document, 'toggle'],
      [f.document, 'close'],
      [f.window, 'afterprint'],
      [f.document.fonts, 'loadingdone'],
    ]) {
      f.first.baseline = 40;
      target.dispatchEvent(new Event(name));
      f.flush();
      assert.equal(f.first.style.values.get('--paper-shift'), '0px');
    }
    f.first.baseline = NaN;
    f.document.dispatchEvent(new Event('load'));
    f.flush();
    assert.equal(f.first.style.values.get('--paper-shift'), '0px');
    f.state.step = 0;
    f.window.dispatchEvent(new Event('resize'));
    f.flush();
    assert.equal(f.first.attrs.has('data-paper-text'), false);
  } finally {
    f.dispose();
  }
  assert.equal(f.document.body.children.length, 0);
  assert.equal(f.first.children.length, 0);
  assert.equal(f.first.style.values.size, 0);
  assert.equal(f.state.observers[0].disconnected, true);
  f.window.dispatchEvent(new Event('resize'));
  f.document.dispatchEvent(new Event('load'));
  f.document.fonts.dispatchEvent(new Event('loadingdone'));
  assert.equal(f.state.frames.size, 0);
});

test('viewer e stampa sospendono gli aggiustamenti e lo smontaggio annulla anche frame e font pendenti', async () => {
  const f = fixture();
  try {
    f.document.body.style.position = 'fixed';
    f.flush();
    assert.equal(f.first.attrs.has('data-paper-text'), false);
    f.document.body.style.position = '';
    f.state.print = true;
    f.window.dispatchEvent(new Event('resize'));
    f.flush();
    assert.equal(f.first.attrs.has('data-paper-text'), false);
    f.state.print = false;
    f.window.dispatchEvent(new Event('afterprint'));
    f.flush();
    assert.equal(f.first.attrs.has('data-paper-text'), true);
    f.window.dispatchEvent(new Event('resize'));
    assert.equal(f.state.frames.size, 1);
  } finally {
    f.dispose();
  }
  await Promise.resolve();
  assert.equal(f.state.frames.size, 0);
});
