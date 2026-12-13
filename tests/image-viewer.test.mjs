import assert from 'node:assert/strict';
import test from 'node:test';
import { initImageViewer } from '../src/scripts/image-viewer.ts';

class Node extends EventTarget {
  attrs = new Map();
  style = {};
  dataset = {};
  children = [];
  selectors = new Map();
  hidden = false;
  isConnected = true;
  textContent = '';
  focused = [];
  classes = new Set();
  classList = {
    toggle: (name) => {
      const add = !this.classes.has(name);
      add ? this.classes.add(name) : this.classes.delete(name);
      return add;
    },
    remove: (name) => this.classes.delete(name),
  };
  querySelector(selector) {
    return this.selectors.get(selector) ?? null;
  }
  getAttribute(name) {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name, value) {
    this.attrs.set(name, value);
    if (name === 'style') this.style = { cssText: value };
  }
  removeAttribute(name) {
    this.attrs.delete(name);
    if (name === 'style') this.style = {};
    if (name === 'src') delete this.src;
  }
  append(node) {
    this.children.push(node);
  }
  remove() {
    this.isConnected = false;
  }
  focus(options) {
    this.focused.push(options);
  }
  scrollTo(position) {
    this.lastScroll = position;
  }
}
class Dialog extends Node {
  open = false;
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  }
}
function fixture() {
  const dialog = new Dialog();
  const document = new Node();
  document.body = new Node();
  document.createElement = () => (document.image = new Node());
  document.selectors.set('[data-image-viewer]', dialog);
  const controls = {};
  for (const name of ['close', 'stage', 'caption', 'error', 'zoom']) {
    controls[name] = new Node();
    dialog.selectors.set(`[data-image-viewer-${name}]`, controls[name]);
  }
  dialog.dataset.errorMessage = 'Image unavailable';
  controls.zoom.dataset = { zoomLabel: 'Zoom', fitLabel: 'Fit' };
  const window = {
    scrollX: 12,
    scrollY: 1800,
    scrollTo(position) {
      this.lastScroll = position;
      this.scrollX = position.left;
      this.scrollY = position.top;
    },
  };
  const trigger = new Node();
  trigger.href = 'https://cdn.sanity.io/image.png';
  trigger.dataset.imageCaption = 'Caption';
  trigger.closest = () => trigger;
  const thumbnail = new Node();
  thumbnail.alt = 'Screenshot';
  trigger.selectors.set('img', thumbnail);
  return { document, dialog, window, trigger, thumbnail, ...controls };
}
function click(document, target, overrides = {}) {
  const event = new Event('click', { cancelable: true });
  for (const [name, value] of Object.entries({ target, button: 0, ...overrides }))
    Object.defineProperty(event, name, { value });
  document.dispatchEvent(event);
  return event;
}

test('una foto si apre, si ingrandisce e si chiude tornando a posizione e focus originali', () => {
  const f = fixture();
  const dispose = initImageViewer(f.document, f.window);
  assert.equal(click(f.document, f.trigger).defaultPrevented, true);
  assert.equal(f.dialog.open, true);
  assert.equal(f.document.body.style.position, 'fixed');
  assert.equal(f.document.body.style.top, '-1800px');
  assert.equal(f.document.image.src, f.trigger.href);
  assert.equal(f.document.image.alt, 'Screenshot');
  assert.equal(f.caption.textContent, 'Caption');
  assert.deepEqual(f.close.focused, [{ preventScroll: true }]);
  f.document.image.dispatchEvent(new Event('load'));
  assert.equal(f.stage.getAttribute('aria-busy'), null);
  f.zoom.dispatchEvent(new Event('click'));
  assert.equal(f.zoom.getAttribute('aria-pressed'), 'true');
  assert.equal(f.zoom.textContent, 'Fit');
  f.zoom.dispatchEvent(new Event('click'));
  assert.equal(f.zoom.getAttribute('aria-pressed'), 'false');
  assert.equal(f.zoom.textContent, 'Zoom');
  f.close.dispatchEvent(new Event('click'));
  assert.equal(f.dialog.open, false);
  assert.deepEqual(f.window.lastScroll, { left: 12, top: 1800, behavior: 'instant' });
  assert.deepEqual(f.trigger.focused, [{ preventScroll: true }]);
  assert.deepEqual(f.document.body.style, {});
  assert.equal(f.document.image.src, undefined);
  dispose();
  assert.equal(f.document.image.isConnected, false);
});

test('Esc, sfondo ed errore immagine lasciano sempre disponibile il ritorno alla pagina', () => {
  const f = fixture();
  f.document.body.setAttribute('style', 'color: red');
  const dispose = initImageViewer(f.document, f.window);
  click(f.document, f.trigger);
  f.document.image.dispatchEvent(new Event('error'));
  assert.equal(f.error.hidden, false);
  assert.equal(f.error.textContent, 'Image unavailable');
  const escape = new Event('cancel', { cancelable: true });
  f.dialog.dispatchEvent(escape);
  assert.equal(escape.defaultPrevented, true);
  assert.equal(f.dialog.open, false);
  assert.equal(f.document.body.getAttribute('style'), 'color: red');
  assert.equal(f.error.hidden, true);
  click(f.document, f.trigger);
  click(f.dialog, f.document.image);
  assert.equal(f.dialog.open, true);
  click(f.dialog, f.dialog);
  assert.equal(f.dialog.open, false);
  f.document.image.dispatchEvent(new Event('error'));
  assert.equal(f.error.hidden, true);
  click(f.document, f.trigger);
  f.trigger.isConnected = false;
  dispose();
  assert.equal(f.dialog.open, false);
  assert.equal(f.trigger.focused.length, 2);
});

test('link modificati e clic fuori dalle foto mantengono il comportamento del browser', () => {
  const f = fixture();
  const dispose = initImageViewer(f.document, f.window);
  for (const modifiers of [
    { button: 2 },
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
  ])
    assert.equal(click(f.document, f.trigger, modifiers).defaultPrevented, false);
  assert.equal(click(f.document, null).defaultPrevented, false);
  assert.equal(click(f.document, {}).defaultPrevented, false);
  const prevented = new Event('click', { cancelable: true });
  prevented.preventDefault();
  Object.defineProperties(prevented, { target: { value: f.trigger }, button: { value: 0 } });
  f.document.dispatchEvent(prevented);
  assert.equal(f.dialog.open, false);
  click(f.document, f.trigger);
  const another = new Node();
  another.closest = () => f.trigger;
  assert.equal(click(f.document, another).defaultPrevented, false);
  dispose();
  assert.equal(click(f.document, f.trigger).defaultPrevented, false);
});

test('il controller gestisce markup incompleto e si smonta anche senza una foto aperta', () => {
  const missing = fixture();
  missing.document.selectors.clear();
  initImageViewer(missing.document, missing.window)();
  for (const name of ['close', 'stage', 'caption', 'error', 'zoom']) {
    const f = fixture();
    f.dialog.selectors.delete(`[data-image-viewer-${name}]`);
    initImageViewer(f.document, f.window)();
  }
  const unsupported = fixture();
  unsupported.dialog.showModal = undefined;
  initImageViewer(unsupported.document, unsupported.window)();
  const f = fixture();
  delete f.trigger.dataset.imageCaption;
  f.trigger.selectors.clear();
  f.trigger.setAttribute('aria-label', 'Alternative');
  const dispose = initImageViewer(f.document, f.window);
  click(f.document, f.trigger);
  assert.equal(f.document.image.alt, 'Alternative');
  assert.equal(f.caption.textContent, 'Alternative');
  f.close.dispatchEvent(new Event('click'));
  f.trigger.removeAttribute('aria-label');
  delete f.zoom.dataset.fitLabel;
  delete f.zoom.dataset.zoomLabel;
  delete f.dialog.dataset.errorMessage;
  click(f.document, f.trigger);
  assert.equal(f.document.image.alt, '');
  f.zoom.dispatchEvent(new Event('click'));
  assert.equal(f.zoom.textContent, '');
  f.zoom.dispatchEvent(new Event('click'));
  f.document.image.dispatchEvent(new Event('error'));
  assert.equal(f.error.textContent, '');
  f.close.dispatchEvent(new Event('click'));
  dispose();
});
