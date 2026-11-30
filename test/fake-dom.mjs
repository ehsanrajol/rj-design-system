// Minimales DOM für die Baustein-Tests (kein Testfile: `npm test` führt nur test/*.test.mjs aus).
export class FakeNode {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.textContent = ""; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...c) { this.children.push(...c); }
  replaceChildren(...c) { this.children = [...c]; }
  remove() { this.removed = true; }
  focus() { FakeNode.active = this; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter((g) => g !== f); }
  emit(type, event = {}) { (this.listeners[type] || []).forEach((f) => f({ preventDefault() { event.prevented = true; }, target: this, ...event })); }
  listenerCount() { return Object.values(this.listeners).reduce((n, l) => n + l.length, 0); }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
  find(pred) { return this.all().find(pred); }
}
FakeNode.active = null;

// Dokument mit Listenern (für Escape, Tab und Klick daneben) und activeElement, das focus() nachführt.
export class FakeDocument extends FakeNode {
  constructor() { super("#document"); }
  createElement(t) { return new FakeNode(t); }
  createElementNS(_n, t) { return new FakeNode(t); }
  get activeElement() { return FakeNode.active; }
}
export const doc = new FakeDocument();
export const opts = { document: doc };
