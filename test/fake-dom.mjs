// Minimales DOM für die Baustein-Tests (kein Testfile: `npm test` führt nur test/*.test.mjs aus).
export class FakeNode {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.textContent = ""; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...c) { this.children.push(...c); }
  remove() { this.removed = true; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter((g) => g !== f); }
  emit(type, event = {}) { (this.listeners[type] || []).forEach((f) => f({ preventDefault() {}, ...event })); }
  listenerCount() { return Object.values(this.listeners).reduce((n, l) => n + l.length, 0); }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
  find(pred) { return this.all().find(pred); }
}
export const doc = { createElement: (t) => new FakeNode(t), createElementNS: (_n, t) => new FakeNode(t) };
export const opts = { document: doc };
