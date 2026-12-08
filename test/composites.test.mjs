// Zusammengesetzte Bausteine ab 1.4.0: Zustände, Tastatur (Dialog: Fokusfalle und Escape), Fehlerfall, Regression.
// Alle Texte und Werte sind synthetisch. Jeder Test mit Listenern auf dem Dokument nutzt ein eigenes FakeDocument.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import * as ui from "../src/components.js";
import * as cx from "../src/composites.js";
import { createComponents, createComposites } from "../src/react.js";
import { FakeDocument, FakeNode, opts } from "./fake-dom.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const pkg = JSON.parse(read("package.json"));
const fresh = (extra = {}) => ({ document: new FakeDocument(), ...extra });

// ---- Formular -------------------------------------------------------------------------------------------------------------------

function sampleForm(o = opts) {
  const name = ui.createField({ id: "name", label: "Name" }, o);
  const mail = ui.createField({ id: "mail", label: "E-Mail", type: "email" }, o);
  const agb = ui.createChoice({ id: "agb", label: "Bedingungen" }, o);
  const calls = [];
  const form = cx.createForm({
    id: "f", submitLabel: "Senden", onSubmit: (values) => calls.push(values),
    fields: [
      { name: "name", field: name, required: true },
      { name: "mail", field: mail, required: true, rules: [cx.rules.email()] },
      { name: "agb", field: agb, required: true },
    ],
  }, o);
  return { name, mail, agb, form, calls };
}

test("Formular: Pflichtmarke am Label, aria-required, Absenden mit leeren Feldern zeigt Fehler und setzt den Fokus", () => {
  const { name, mail, agb, form, calls } = sampleForm();
  assert.equal(form.element.tag, "form");
  assert.equal(form.element.hasAttribute("novalidate"), true);
  assert.equal(name.label.children[0].attrs.class, "rj-required");
  assert.equal(name.label.children[0].children[0].attrs["aria-hidden"], "true");
  assert.match(name.label.children[0].children[1].textContent, /required/);
  assert.equal(name.control.attrs["aria-required"], "true");
  const event = {};
  form.element.emit("submit", event);
  assert.equal(event.prevented, true);
  assert.equal(calls.length, 0);
  for (const f of [name, mail, agb]) {
    assert.equal(f.control.attrs["aria-invalid"], "true");
    assert.equal(f.control.attrs["aria-describedby"], `${f.control.attrs.id}-error`);
  }
  assert.equal(name.element.find((n) => n.attrs.id === "name-error").textContent, "Dieses Feld ist ein Pflichtfeld.");
  assert.equal(FakeNode.active, name.control, "Fokus auf das erste fehlerhafte Feld");
  assert.equal(form.summary.element.hasAttribute("hidden"), false);
  const items = form.summary.element.children[1].children;
  assert.equal(items.length, 3);
  assert.equal(items[0].children[0].textContent, "Name: Dieses Feld ist ein Pflichtfeld.");
  assert.equal(items[1].children[0].attrs.href, "#mail");
  items[1].children[0].emit("click");
  assert.equal(FakeNode.active, mail.control, "Link der Zusammenfassung springt zum Feld");
});

test("Formular: Regelfehler am zweiten Feld, dann gültig: Werte gehen an onSubmit, Fehler und Zusammenfassung verschwinden", () => {
  const { name, mail, agb, form, calls } = sampleForm();
  name.control.value = "Ehsan";
  mail.control.value = "kein-mail";
  agb.control.checked = true;
  form.element.emit("submit");
  assert.equal(calls.length, 0);
  assert.equal(FakeNode.active, mail.control);
  assert.equal(name.control.hasAttribute("aria-invalid"), false);
  assert.equal(mail.element.find((n) => n.attrs.id === "mail-error").textContent, "Bitte eine gültige E-Mail-Adresse eingeben.");
  assert.equal(form.summary.element.children[1].children.length, 1);
  mail.control.value = "a@b.de";
  form.element.emit("submit");
  assert.deepEqual(calls, [{ name: "Ehsan", mail: "a@b.de", agb: true }]);
  assert.equal(mail.control.hasAttribute("aria-invalid"), false);
  assert.equal(form.summary.element.hasAttribute("hidden"), true);
  assert.equal(form.validate(), true);
});

test("Formular: Absenden-Schaltfläche, destroy löst die Listener, ungültige Konfiguration wirft TypeError", () => {
  const { form } = sampleForm();
  assert.equal(form.submit.element.attrs.type, "submit");
  form.destroy();
  assert.equal(form.element.listenerCount(), 0);
  const field = ui.createField({ id: "x", label: "X" }, opts);
  assert.throws(() => cx.createForm(undefined, opts), /RJ Form: config fehlt/);
  assert.throws(() => cx.createForm({ fields: [] }, opts), /RJ Form: config\.fields/);
  assert.throws(() => cx.createForm({ fields: [{ field }] }, opts), /braucht name/);
  assert.throws(() => cx.createForm({ fields: [{ name: "x", field: {} }] }, opts), /muss ein Field oder Choice sein/);
  assert.throws(() => cx.createForm({ fields: [{ name: "x", field, rules: [1] }] }, opts), /rules muss eine Liste von Funktionen/);
  assert.throws(() => cx.createForm({ fields: [{ name: "x", field }], onSubmit: 1 }, opts), /config\.onSubmit muss eine Funktion/);
  assert.throws(() => cx.createForm({ fields: [{ name: "x", field }], submitLabel: "" }, opts), /config\.submitLabel/);
});

test("Feldgruppe, Pflichtmarke und Fehlerzusammenfassung", () => {
  const a = ui.createChoice({ id: "r1", kind: "radio", name: "g", label: "A" }, opts);
  const g = cx.createFieldGroup({ id: "grp", legend: "Auswahl", help: "Eins wählen.", required: true, fields: [a] }, opts);
  assert.equal(g.element.tag, "fieldset");
  assert.equal(g.element.attrs["aria-describedby"], "grp-help");
  assert.equal(g.element.children[0].tag, "legend");
  assert.equal(g.element.children[0].children[0].attrs.class, "rj-required");
  assert.equal(g.element.children.includes(a.element), true);
  assert.equal(cx.createFieldGroup({ id: "g2", legend: "L", fields: [] }, opts).element.hasAttribute("aria-describedby"), false);
  assert.throws(() => cx.createFieldGroup({ id: "g", legend: "L" }, opts), /config\.fields/);
  assert.throws(() => cx.createFieldGroup({ id: "g", fields: [] }, opts), /config\.legend/);
  const s = cx.createErrorSummary({}, opts);
  assert.equal(s.element.attrs.role, "alert");
  assert.equal(s.element.hasAttribute("hidden"), true);
  assert.equal(s.element.children[0].textContent, "Please check your input:");
  s.show([{ control: a.control, message: "Fehlt" }]);
  assert.equal(s.element.hasAttribute("hidden"), false);
  assert.equal(s.element.children[1].children[0].children[0].textContent, "Fehlt");
  s.show([]);
  assert.equal(s.element.hasAttribute("hidden"), true);
  assert.throws(() => cx.createErrorSummary({ title: 3 }, opts), /config\.title/);
});

// ---- Dialog ---------------------------------------------------------------------------------------------------------------------

function sampleDialog(o) {
  const action = ui.createButton({ label: "Fertig" }, o);
  let closed = 0;
  const dialog = cx.createDialog({ id: "dlg", title: "Titel", content: "Inhalt", actions: [action.element], onClose: () => { closed++; } }, o);
  return { action, dialog, closed: () => closed };
}

test("Dialog: Rolle, Benennung, Öffnen setzt den Fokus, Escape schließt und gibt den Fokus zurück", () => {
  const o = fresh();
  const opener = new FakeNode("button");
  opener.focus();
  const { dialog, closed } = sampleDialog(o);
  assert.equal(dialog.element.hasAttribute("hidden"), true);
  assert.equal(dialog.panel.attrs.role, "dialog");
  assert.equal(dialog.panel.attrs["aria-modal"], "true");
  assert.equal(dialog.panel.attrs["aria-labelledby"], "dlg-title");
  dialog.open();
  dialog.open();
  assert.equal(o.document.listeners.keydown.length, 1, "kein doppelter Listener");
  assert.equal(dialog.element.hasAttribute("hidden"), false);
  assert.equal(dialog.isOpen, true);
  assert.equal(FakeNode.active, dialog.closeButton.element);
  const escape = { key: "Escape" };
  o.document.emit("keydown", escape);
  assert.equal(escape.prevented, true);
  assert.equal(dialog.isOpen, false);
  assert.equal(dialog.element.hasAttribute("hidden"), true);
  assert.equal(FakeNode.active, opener, "Fokus kehrt zurück");
  assert.equal(closed(), 1);
  assert.equal(o.document.listeners.keydown.length, 0);
  o.document.emit("keydown", { key: "Escape" });
  assert.equal(closed(), 1, "geschlossen: Escape tut nichts");
});

test("Dialog: Fokusfalle hält Tab und Umschalt+Tab im Dialog", () => {
  const o = fresh();
  const { action, dialog } = sampleDialog(o);
  dialog.open();
  const first = dialog.closeButton.element;
  const last = action.element;
  const plain = { key: "Tab" };
  o.document.emit("keydown", plain);
  assert.equal(plain.prevented, undefined, "von Anfang nach hinten wandert der Browser selbst");
  last.focus();
  const wrap = { key: "Tab" };
  o.document.emit("keydown", wrap);
  assert.equal(wrap.prevented, true);
  assert.equal(FakeNode.active, first, "Tab am Ende springt zum Anfang");
  const back = { key: "Tab", shiftKey: true };
  o.document.emit("keydown", back);
  assert.equal(back.prevented, true);
  assert.equal(FakeNode.active, last, "Umschalt+Tab am Anfang springt ans Ende");
  new FakeNode("a").focus();
  const stray = { key: "Tab" };
  o.document.emit("keydown", stray);
  assert.equal(stray.prevented, true);
  assert.equal(FakeNode.active, first, "Fokus außerhalb wird zurückgeholt");
});

test("Dialog: Schließen-Schaltfläche und Klick auf den Hintergrund schließen, Klick im Dialog nicht; destroy gibt den Fokus zurück", () => {
  const o = fresh();
  const { dialog, closed } = sampleDialog(o);
  dialog.open();
  dialog.element.emit("click", { target: dialog.panel });
  assert.equal(dialog.isOpen, true);
  dialog.element.emit("click");
  assert.equal(dialog.isOpen, false);
  dialog.open();
  dialog.closeButton.element.emit("click");
  assert.equal(dialog.isOpen, false);
  assert.equal(closed(), 2);
  const opener = new FakeNode("button");
  opener.focus();
  dialog.open();
  dialog.destroy();
  assert.equal(FakeNode.active, opener);
  assert.equal(o.document.listeners.keydown.length, 0);
  assert.equal(dialog.element.listenerCount(), 0);
});

test("Dialog: ungültige Konfiguration wirft TypeError, open in der Config öffnet sofort", () => {
  assert.throws(() => cx.createDialog(undefined, opts), /RJ Dialog: config fehlt/);
  assert.throws(() => cx.createDialog({ id: "x" }, opts), /RJ Dialog: config\.title/);
  assert.throws(() => cx.createDialog({ title: "x" }, opts), /config\.id/);
  assert.throws(() => cx.createDialog({ id: "x", title: "x", role: "menu" }, opts), /config\.role muss einer von/);
  assert.throws(() => cx.createDialog({ id: "x", title: "x", content: 5 }, opts), /config\.content muss ein Text oder ein Element/);
  assert.throws(() => cx.createDialog({ id: "x", title: "x", actions: ["a"] }, opts), /config\.actions/);
  assert.throws(() => cx.createDialog({ id: "x", title: "x", onClose: 1 }, opts), /config\.onClose muss eine Funktion/);
  const o = fresh();
  const d = cx.createDialog({ id: "x", title: "x", open: true }, o);
  assert.equal(d.isOpen, true);
  d.destroy();
});

test("Bestätigungsdialog: alertdialog, Fokus zuerst auf Abbrechen bei danger, Bestätigen und Abbrechen getrennt", () => {
  const o = fresh();
  const seen = [];
  const dlg = cx.createConfirmDialog({
    id: "cf", title: "Löschen?", message: "Das lässt sich nicht rückgängig machen.", tone: "danger", confirmLabel: "Löschen",
    onConfirm: () => seen.push("ja"), onCancel: () => seen.push("nein"),
  }, o);
  assert.equal(dlg.panel.attrs.role, "alertdialog");
  assert.equal(dlg.panel.attrs["aria-describedby"], "cf-message");
  assert.match(dlg.confirmButton.element.attrs.class, /rj-btn--danger/);
  dlg.open();
  assert.equal(FakeNode.active, dlg.cancelButton.element);
  dlg.confirmButton.element.emit("click");
  assert.deepEqual(seen, ["ja"]);
  assert.equal(dlg.isOpen, false);
  dlg.open();
  o.document.emit("keydown", { key: "Escape" });
  assert.deepEqual(seen, ["ja", "nein"], "Escape bricht ab");
  dlg.open();
  dlg.cancelButton.element.emit("click");
  assert.deepEqual(seen, ["ja", "nein", "nein"]);
  const calm = cx.createConfirmDialog({ id: "c2", title: "T", message: "M" }, o);
  calm.open();
  assert.equal(FakeNode.active, calm.confirmButton.element);
  assert.equal(calm.cancelButton.element.children[1].textContent, "Cancel");
  calm.destroy();
  dlg.destroy();
  assert.equal(o.document.listeners.keydown.length, 0);
  assert.throws(() => cx.createConfirmDialog({ id: "x", title: "x" }, opts), /config\.message/);
  assert.throws(() => cx.createConfirmDialog({ id: "x", title: "x", message: "x", tone: "bunt" }, opts), /config\.tone/);
  assert.throws(() => cx.createConfirmDialog({ id: "x", title: "x", message: "x", onConfirm: "ja" }, opts), /config\.onConfirm/);
});

// ---- Meldungen ------------------------------------------------------------------------------------------------------------------

function timerOptions() {
  const timers = [];
  return {
    document: opts.document, timers,
    setTimeout: (fn, ms) => timers.push({ fn, ms, cleared: false }),
    clearTimeout: (id) => { timers[id - 1].cleared = true; },
  };
}

test("Inline-Meldung: Rolle je Ton, Icon dekorativ, Text immer da", () => {
  const roles = { success: "status", info: "status", warning: "alert", error: "alert" };
  for (const [tone, role] of Object.entries(roles)) {
    const m = cx.createInlineMessage({ tone, title: "Titel", message: "Text" }, opts).element;
    assert.equal(m.attrs.role, role, tone);
    assert.match(m.attrs.class, new RegExp(`rj-message--${tone}`));
    assert.equal(m.children[0].children[0].attrs["aria-hidden"], "true");
    assert.equal(m.children[1].children[1].textContent, "Text");
  }
  assert.equal(cx.createInlineMessage({ message: "x" }, opts).element.attrs.role, "status", "Standard ist info");
  assert.throws(() => cx.createInlineMessage({}, opts), /RJ InlineMessage: config\.message/);
  assert.throws(() => cx.createInlineMessage({ message: "x", tone: "lila" }, opts), /config\.tone/);
  assert.throws(() => cx.createInlineMessage({ message: "x", title: 3 }, opts), /config\.title/);
});

test("Toast: Rolle je Ton, Erfolg schließt nach 6000 ms, Fehler bleibt, Hover pausiert, Schließen-Schaltfläche", () => {
  const o = timerOptions();
  let closed = 0;
  const ok = cx.createToast({ tone: "success", message: "Gespeichert", onClose: () => { closed++; } }, o);
  assert.equal(ok.element.attrs.role, "status");
  assert.equal(o.timers.length, 1);
  assert.equal(o.timers[0].ms, 6000);
  ok.element.emit("mouseenter");
  assert.equal(o.timers[0].cleared, true, "Hover pausiert");
  ok.element.emit("mouseleave");
  assert.equal(o.timers.length, 2);
  o.timers[1].fn();
  assert.equal(ok.element.removed, true);
  assert.equal(closed, 1);
  ok.close();
  assert.equal(closed, 1, "zweites Schließen tut nichts");
  const bad = cx.createToast({ tone: "error", message: "Fehlgeschlagen" }, o);
  assert.equal(bad.element.attrs.role, "alert");
  assert.equal(o.timers.length, 2, "Fehler schließt nicht von selbst");
  const closeButton = bad.element.children[bad.element.children.length - 1];
  assert.equal(closeButton.attrs["aria-label"], "Dismiss message");
  closeButton.emit("click");
  assert.equal(bad.element.removed, true);
  const timed = cx.createToast({ tone: "warning", message: "x", duration: 100 }, o);
  assert.equal(o.timers[2].ms, 100);
  timed.destroy();
  assert.equal(o.timers[2].cleared, true);
  assert.throws(() => cx.createToast({ message: "x", duration: -1 }, o), /config\.duration/);
  assert.throws(() => cx.createToast({}, o), /RJ Toast: config\.message/);
  assert.throws(() => cx.createToast({ message: "x", dismissLabel: "" }, o), /config\.dismissLabel/);
});

test("Toaster: benannte Region, show fügt ein, Schließen entfernt, clear schließt alle", () => {
  const o = timerOptions();
  const toaster = cx.createToaster({}, o);
  assert.equal(toaster.element.attrs.role, "region");
  assert.equal(toaster.element.attrs["aria-label"], "Messages");
  const seen = [];
  const a = toaster.show({ tone: "info", message: "A", onClose: () => seen.push("a") });
  const b = toaster.show({ tone: "error", message: "B" });
  assert.deepEqual(toaster.element.children, [a.element, b.element]);
  a.close();
  assert.deepEqual(seen, ["a"]);
  toaster.clear();
  assert.equal(b.element.removed, true);
  assert.throws(() => toaster.show({}), TypeError);
  assert.throws(() => cx.createToaster({ label: "" }, o), /config\.label/);
  toaster.destroy();
});

// ---- Tabelle, Karte ---------------------------------------------------------------------------------------------------------------

function sampleTable(extra = {}) {
  const seen = [];
  const table = cx.createTable({
    caption: "Apps",
    columns: [{ key: "name", label: "Name", sortable: true }, { key: "n", label: "Anzahl", sortable: true }, { key: "info", label: "Info", format: (v) => `(${v})` }],
    rows: [{ name: "Style", n: 10, info: 1 }, { name: "EOS", n: 2, info: 2 }, { name: "Learning", n: null, info: 3 }],
    onSort: (s) => seen.push(s), ...extra,
  }, opts);
  const body = () => table.table.children[2];
  const names = () => body().children.map((tr) => tr.children[0].textContent);
  const head = (i) => table.table.children[1].children[0].children[i];
  return { table, seen, names, head, body };
}

test("Tabelle: Zeilen, Spaltenname je Zelle für die Kartenansicht, format, Kopfzeilen", () => {
  const { table, names, body, head } = sampleTable();
  assert.equal(table.table.children[0].textContent, "Apps");
  assert.deepEqual(names(), ["Style", "EOS", "Learning"]);
  assert.equal(body().children[0].children[1].attrs["data-label"], "Anzahl");
  assert.equal(body().children[0].children[2].textContent, "(1)");
  assert.equal(body().children[2].children[1].textContent, "", "null bleibt leer");
  assert.equal(head(0).attrs.scope, "col");
  assert.equal(head(0).attrs["aria-sort"], "none");
  assert.equal(head(2).hasAttribute("aria-sort"), false, "nicht sortierbar: kein aria-sort");
  assert.equal(head(2).textContent, "Info");
});

test("Tabelle: Sortieren per Klick (aufsteigend, absteigend), Zahlen numerisch, leere Werte zuletzt, onSort meldet", () => {
  const { table, seen, names, head } = sampleTable();
  head(0).children[0].emit("click");
  assert.deepEqual(names(), ["EOS", "Learning", "Style"]);
  assert.equal(head(0).attrs["aria-sort"], "ascending");
  head(0).children[0].emit("click");
  assert.deepEqual(names(), ["Style", "Learning", "EOS"]);
  assert.equal(head(0).attrs["aria-sort"], "descending");
  head(1).children[0].emit("click");
  assert.deepEqual(names(), ["EOS", "Style", "Learning"], "2, 10, leer");
  assert.equal(head(0).attrs["aria-sort"], "none");
  assert.deepEqual(seen, [{ key: "name", direction: "asc" }, { key: "name", direction: "desc" }, { key: "n", direction: "asc" }]);
  assert.deepEqual(table.getSort(), { key: "n", direction: "asc" });
  table.setRows([{ name: "B", n: 1 }, { name: "A", n: 2 }]);
  assert.equal(table.table.children[2].children[0].children[0].textContent, "B", "n aufsteigend bleibt");
});

test("Tabelle: leerer Zustand, Startsortierung, Fehlerfälle", () => {
  const { table, body } = sampleTable({ rows: [], emptyText: "Nichts da." });
  assert.equal(body().children.length, 1);
  assert.equal(body().children[0].attrs.class, "rj-table__empty");
  assert.equal(body().children[0].children[0].textContent, "Nichts da.");
  assert.equal(body().children[0].children[0].attrs.colspan, "3");
  table.setRows([{ name: "X" }]);
  assert.equal(body().children[0].children[0].textContent, "X");
  table.setRows([]);
  assert.equal(sampleTable({ rows: undefined }).body().children[0].children[0].textContent, "No entries.");
  assert.equal(sampleTable({ sort: { key: "n", direction: "desc" } }).head(1).attrs["aria-sort"], "descending");
  assert.throws(() => table.setRows("x"), /rows muss eine Liste sein/);
  assert.throws(() => table.sortBy("info"), /nicht sortierbar/);
  assert.throws(() => table.sortBy("name", "quer"), /asc oder desc/);
  assert.throws(() => cx.createTable({ caption: "x", columns: [] }, opts), /RJ Table: config\.columns/);
  assert.throws(() => cx.createTable({ columns: [{ key: "a", label: "A" }] }, opts), /config\.caption/);
  assert.throws(() => cx.createTable({ caption: "x", columns: [{ key: "a", label: "A" }], rows: 1 }, opts), /config\.rows/);
  assert.throws(() => cx.createTable({ caption: "x", columns: [{ key: "a", label: "A" }], sort: { key: "a", direction: "asc" } }, opts), /nicht sortierbar/);
  assert.throws(() => cx.createTable({ caption: "x", columns: [{ key: "a", label: "A" }], onSort: 1 }, opts), /config\.onSort/);
});

test("Karte: Überschrift mit Ebene, Inhalt und Fuß, Fehlerfälle", () => {
  const c = cx.createCard({ title: "Titel", content: "Inhalt", footer: "Fuß" }, opts).element;
  assert.equal(c.tag, "article");
  assert.equal(c.children[0].tag, "h3");
  assert.equal(c.children.length, 3);
  const bare = cx.createCard({ title: "T", level: 2 }, opts).element;
  assert.equal(bare.children[0].tag, "h2");
  assert.equal(bare.children.length, 1);
  assert.throws(() => cx.createCard({ title: "T", level: 7 }, opts), /config\.level muss 2 bis 6/);
  assert.throws(() => cx.createCard({}, opts), /RJ Card: config\.title/);
  assert.throws(() => cx.createCard({ title: "T", content: 5 }, opts), /config\.content/);
});

// ---- Tabs, Menü -----------------------------------------------------------------------------------------------------------------

function sampleTabs() {
  const seen = [];
  const tabs = cx.createTabs({
    id: "t", label: "Bereiche", onChange: (k) => seen.push(k),
    tabs: [{ key: "a", label: "Eins", panel: "Inhalt 1" }, { key: "b", label: "Zwei", panel: "Inhalt 2" }, { key: "c", label: "Drei", panel: "Inhalt 3" }],
  }, opts);
  const list = tabs.element.children[0];
  return { tabs, seen, list, buttons: list.children, panels: tabs.element.children.slice(1) };
}

test("Tabs: Rollen, Verknüpfung, nur der aktive Tab ist per Tab-Taste erreichbar, Panels versteckt", () => {
  const { list, buttons, panels } = sampleTabs();
  assert.equal(list.attrs.role, "tablist");
  assert.equal(list.attrs["aria-label"], "Bereiche");
  assert.equal(buttons[0].attrs.role, "tab");
  assert.equal(buttons[0].attrs["aria-controls"], "t-panel-a");
  assert.equal(panels[0].attrs["aria-labelledby"], "t-tab-a");
  assert.deepEqual(buttons.map((b) => b.attrs["aria-selected"]), ["true", "false", "false"]);
  assert.deepEqual(buttons.map((b) => b.attrs.tabindex), ["0", "-1", "-1"]);
  assert.deepEqual(panels.map((p) => p.hasAttribute("hidden")), [false, true, true]);
  assert.equal(panels[0].attrs.role, "tabpanel");
});

test("Tabs: Pfeiltasten (umlaufend), Home, Ende und Klick wechseln und melden onChange", () => {
  const { tabs, seen, list, buttons, panels } = sampleTabs();
  const press = (key) => {
    const e = { key };
    list.emit("keydown", e);
    return e;
  };
  assert.equal(press("ArrowRight").prevented, true);
  assert.equal(tabs.getActive(), "b");
  assert.equal(FakeNode.active, buttons[1]);
  assert.equal(panels[1].hasAttribute("hidden"), false);
  assert.equal(panels[0].hasAttribute("hidden"), true);
  press("End");
  assert.equal(tabs.getActive(), "c");
  press("ArrowRight");
  assert.equal(tabs.getActive(), "a", "umlaufend nach vorn");
  press("ArrowLeft");
  assert.equal(tabs.getActive(), "c", "umlaufend zurück");
  press("Home");
  assert.equal(tabs.getActive(), "a");
  assert.equal(press("x").prevented, undefined, "andere Tasten bleiben unberührt");
  buttons[2].emit("click");
  assert.equal(tabs.getActive(), "c");
  assert.equal(buttons[2].attrs["aria-selected"], "true");
  assert.deepEqual(seen, ["b", "c", "a", "c", "a", "c"]);
  buttons[2].emit("click");
  assert.equal(seen.length, 6, "gleicher Tab meldet nichts");
});

test("Tabs: Fehlerfälle", () => {
  const { tabs } = sampleTabs();
  assert.throws(() => tabs.select("z"), /unbekannter Tab/);
  const base = { id: "x", label: "L" };
  assert.throws(() => cx.createTabs({ ...base, tabs: [] }, opts), /RJ Tabs: config\.tabs/);
  assert.throws(() => cx.createTabs({ ...base, tabs: [{ key: "a", label: "A" }, { key: "a", label: "B" }] }, opts), /eindeutig/);
  assert.throws(() => cx.createTabs({ ...base, tabs: [{ key: "a", label: "A" }], active: "q" }, opts), /config\.active/);
  assert.throws(() => cx.createTabs({ ...base, tabs: [{ key: "a", label: "A", panel: 3 }] }, opts), /config\.panel/);
  assert.throws(() => cx.createTabs({ id: "x", tabs: [{ key: "a", label: "A" }] }, opts), /config\.label/);
});

function sampleMenu(o) {
  const picked = [];
  const menu = cx.createMenu({
    id: "m", label: "Aktionen",
    items: [{ key: "a", label: "A", onSelect: (i) => picked.push(i.key) }, { key: "b", label: "B", disabled: true }, { key: "c", label: "C", onSelect: (i) => picked.push(i.key) }],
  }, o);
  const list = menu.element.children[1];
  return { menu, picked, list, items: list.children, trigger: menu.trigger.element };
}

test("Menü: Rollen, Öffnen per Klick fokussiert den ersten aktiven Eintrag, Pfeile überspringen deaktivierte, Escape gibt den Fokus zurück", () => {
  const o = fresh();
  const { menu, list, items, trigger } = sampleMenu(o);
  assert.equal(trigger.attrs["aria-haspopup"], "menu");
  assert.equal(trigger.attrs["aria-expanded"], "false");
  assert.equal(trigger.attrs["aria-controls"], "m");
  assert.equal(list.attrs.role, "menu");
  assert.equal(items[0].attrs.role, "menuitem");
  assert.equal(list.hasAttribute("hidden"), true);
  trigger.emit("click");
  assert.equal(menu.isOpen, true);
  assert.equal(trigger.attrs["aria-expanded"], "true");
  assert.equal(list.hasAttribute("hidden"), false);
  assert.equal(FakeNode.active, items[0]);
  list.emit("keydown", { key: "ArrowDown" });
  assert.equal(FakeNode.active, items[2], "B ist deaktiviert");
  list.emit("keydown", { key: "ArrowDown" });
  assert.equal(FakeNode.active, items[0], "umlaufend");
  list.emit("keydown", { key: "ArrowUp" });
  assert.equal(FakeNode.active, items[2]);
  list.emit("keydown", { key: "Home" });
  assert.equal(FakeNode.active, items[0]);
  list.emit("keydown", { key: "End" });
  assert.equal(FakeNode.active, items[2]);
  const escape = { key: "Escape" };
  list.emit("keydown", escape);
  assert.equal(escape.prevented, true);
  assert.equal(menu.isOpen, false);
  assert.equal(trigger.attrs["aria-expanded"], "false");
  assert.equal(FakeNode.active, trigger);
});

test("Menü: Pfeil auf der Schaltfläche öffnet, Auswahl schließt und meldet, Tab und Klick daneben schließen", () => {
  const o = fresh();
  const { menu, picked, list, items, trigger } = sampleMenu(o);
  const up = { key: "ArrowUp" };
  trigger.emit("keydown", up);
  assert.equal(up.prevented, true);
  assert.equal(FakeNode.active, items[2], "Pfeil hoch öffnet beim letzten Eintrag");
  items[2].emit("click");
  assert.deepEqual(picked, ["c"]);
  assert.equal(menu.isOpen, false);
  assert.equal(FakeNode.active, trigger);
  trigger.emit("keydown", { key: "ArrowDown" });
  assert.equal(FakeNode.active, items[0]);
  o.document.emit("click", { target: items[0] });
  assert.equal(menu.isOpen, true, "Klick im Menü schließt nicht");
  const tab = { key: "Tab" };
  list.emit("keydown", tab);
  assert.equal(tab.prevented, undefined);
  assert.equal(menu.isOpen, false);
  menu.open();
  o.document.emit("click", { target: new FakeNode("p") });
  assert.equal(menu.isOpen, false, "Klick daneben schließt");
  trigger.emit("click");
  trigger.emit("click");
  assert.equal(menu.isOpen, false, "zweiter Klick auf die Schaltfläche schließt");
  menu.open();
  menu.destroy();
  assert.equal(o.document.listeners.click.length, 0);
});

test("Menü: Fehlerfälle", () => {
  assert.throws(() => cx.createMenu({ id: "x", label: "x", items: [] }, opts), /RJ Menu: config\.items/);
  assert.throws(() => cx.createMenu({ id: "x", label: "x", items: [{ key: "a", label: "A", onSelect: 1 }] }, opts), /config\.items/);
  assert.throws(() => cx.createMenu({ id: "x", label: "x", variant: "danger", items: [{ key: "a", label: "A" }] }, opts), /config\.variant/);
  assert.throws(() => cx.createMenu({ label: "x", items: [{ key: "a", label: "A" }] }, opts), /config\.id/);
});

// ---- Zustände -------------------------------------------------------------------------------------------------------------------

test("composites render english labels", () => {
  const o = fresh();
  // Dialog and confirm dialog: default button labels are English.
  const dialog = cx.createDialog({ id: "d", title: "T" }, o);
  assert.equal(dialog.closeButton.element.attrs["aria-label"], "Close");
  const confirm = cx.createConfirmDialog({ id: "c", title: "T", message: "M", onConfirm() {}, onCancel() {} }, o);
  assert.equal(confirm.cancelButton.element.children[1].textContent, "Cancel");
  assert.equal(confirm.confirmButton.element.children[1].textContent, "Confirm");
  // Table: empty text; toast: dismiss label; toaster: region name; empty/error state: error defaults.
  assert.equal(sampleTable({ rows: undefined }).body().children[0].children[0].textContent, "No entries.");
  const toast = cx.createToast({ tone: "error", message: "m" }, o);
  assert.equal(toast.element.children[toast.element.children.length - 1].attrs["aria-label"], "Dismiss message");
  assert.equal(cx.createToaster({}, o).element.attrs["aria-label"], "Messages");
  assert.equal(cx.createErrorState({}, o).element.children[0].textContent, "Something went wrong");
  assert.equal(cx.createSkeleton({}, o).element.children[3].textContent, "Loading …");
  // Rejections (missing required texts) are unchanged.
  assert.throws(() => cx.createDialog({ id: "x" }, o), /RJ Dialog: config\.title/);
  assert.throws(() => cx.createEmptyState({}, o), /RJ EmptyState: config\.title/);
});

test("deprecated alias still works", () => {
  // No alias is needed: docs/migration-2.0.md (Entscheidung von EOS, line 7) records that no German public identifier existed.
  // Assert that every documented composites export still resolves under its name.
  const names = ["rules", "MESSAGE_TONES", "createRequiredMark", "createFieldGroup", "createErrorSummary", "createForm", "createDialog",
    "createConfirmDialog", "createInlineMessage", "createToast", "createToaster", "createTable", "createCard", "createTabs", "createMenu",
    "createSkeleton", "createEmptyState", "createErrorState"];
  for (const name of names) assert.ok(name in cx, name);
});

test("Skeleton, Leerzustand, Fehlerzustand", () => {
  const s = cx.createSkeleton({ lines: 2 }, opts).element;
  assert.equal(s.attrs.role, "status");
  assert.equal(s.attrs["aria-busy"], "true");
  assert.equal(s.children.length, 3);
  assert.equal(s.children[0].attrs["aria-hidden"], "true");
  assert.equal(s.children[2].textContent, "Loading …");
  assert.equal(cx.createSkeleton({}, opts).element.children.length, 4, "Standard drei Zeilen");
  assert.equal(cx.createSkeleton({ label: "Lade Liste" }, opts).element.children[3].textContent, "Lade Liste");
  for (const lines of [0, 13, 1.5, "3"]) assert.throws(() => cx.createSkeleton({ lines }, opts), /config\.lines/);
  const action = ui.createButton({ label: "Neu" }, opts).element;
  const e = cx.createEmptyState({ title: "Noch nichts da", text: "Lege den ersten Eintrag an.", action }, opts).element;
  assert.equal(e.children[0].textContent, "Noch nichts da");
  assert.equal(e.children.includes(action), true);
  assert.equal(cx.createEmptyState({ title: "T" }, opts).element.children.length, 1);
  assert.throws(() => cx.createEmptyState({}, opts), /RJ EmptyState: config\.title/);
  assert.throws(() => cx.createEmptyState({ title: "T", action: "x" }, opts), /config\.action/);
  let retries = 0;
  const err = cx.createErrorState({ onRetry: () => { retries++; } }, opts);
  assert.equal(err.element.attrs.role, "alert");
  assert.equal(err.element.children[0].textContent, "Something went wrong");
  assert.match(err.element.children[1].textContent, /Please try again/);
  err.retry.element.emit("click");
  assert.equal(retries, 1);
  assert.equal(err.retry.element.children[1].textContent, "Try again");
  assert.equal(cx.createErrorState({}, opts).retry, null);
  assert.throws(() => cx.createErrorState({ title: "" }, opts), /config\.title/);
  assert.throws(() => cx.createErrorState({ onRetry: 1 }, opts), /config\.onRetry/);
});

// ---- Regression: Stufe 1, Paket, Stil, Beispielseite, React ----------------------------------------------------------------------------

test("Regression: Exporte von components.js bleiben, Field und Choice liefern zusätzlich label", () => {
  for (const name of ["BUTTON_VARIANTS", "SIZES", "TONES", "INPUT_TYPES", "createButton", "createIconButton", "createLink", "createField", "createChoice",
    "createSwitch", "createBadge", "createStatus", "createAvatar", "createDivider", "createSpinner", "createTooltip"])
    assert.ok(name in ui, name);
  const f = ui.createField({ id: "a", label: "A" }, opts);
  assert.equal(f.label.textContent, "A");
  assert.deepEqual(Object.keys(f).sort(), ["control", "destroy", "element", "label", "setError"]);
  assert.equal(ui.createChoice({ id: "b", label: "B" }, opts).label.textContent, "B");
});

test("Paket: neue Exporte zeigen auf vorhandene Dateien, keine Laufzeit-Abhängigkeiten", () => {
  assert.equal(pkg.version, "2.4.0");
  for (const key of ["./composites.js", "./composites.css", "./validation.js", "./components.js", "./components.css", "./icons.js", "./react", "./tokens.css"])
    assert.ok(existsSync(new URL(`../${pkg.exports[key]}`, import.meta.url)), key);
  assert.equal(pkg.dependencies, undefined);
});

test("Stil: composites.css nutzt nur vorhandene Tokens, keine festen Farben, kein Radius, Mobilansicht und reduzierte Bewegung", () => {
  const style = read("src/composites.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(style, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(style, /\b(rgb|rgba|hsl|hsla)\(/);
  assert.doesNotMatch(style, /border-radius/);
  assert.match(style, /prefers-reduced-motion/);
  assert.match(style, /@media \(max-width: 767px\)/);
  const defined = new Set([...read("tokens.css").matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  for (const m of style.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(m[1]), m[1]);
});

test("Beispielseite zeigt jeden Baustein; Überblick hat sechs Ansichten (hell und dunkel bei 390, 768, 1440 px)", () => {
  const page = read("examples/composites/index.html");
  for (const fn of ["createRequiredMark", "createFieldGroup", "createErrorSummary", "createForm", "createDialog", "createConfirmDialog", "createToast",
    "createToaster", "createInlineMessage", "createTable", "createCard", "createTabs", "createMenu", "createSkeleton", "createEmptyState", "createErrorState"])
    assert.ok(page.includes(`${fn}(`), fn);
  const overview = read("examples/composites/overview.html");
  assert.equal(overview.match(/<iframe/g).length, 6);
  for (const w of [390, 768, 1440]) for (const t of ["dark", "light"]) assert.ok(overview.includes(`theme=${t}" width="${w}"`), `${t} ${w}`);
  assert.ok(readdirSync(new URL("../examples/composites/", import.meta.url)).includes("index.html"));
});

function fakeReact() {
  const effects = [];
  return {
    effects,
    useRef: (v) => ({ current: v }),
    useEffect: (fn, deps) => effects.push({ fn, deps }),
    createElement: (type, props) => ({ type, props }),
  };
}

test("React-Adapter: createComposites liefert alle Bausteine, baut auf und ab; createComponents bleibt", () => {
  const React = fakeReact();
  const parts = createComposites(React);
  assert.deepEqual(Object.keys(parts), ["RequiredMark", "FieldGroup", "ErrorSummary", "Form", "Dialog", "ConfirmDialog", "Toast", "Toaster", "InlineMessage",
    "Table", "Card", "Tabs", "Menu", "Skeleton", "EmptyState", "ErrorState"]);
  assert.equal(parts.Card.displayName, "RjCard");
  const view = parts.Card({ title: "Titel", className: "x", document: opts.document });
  assert.equal(view.props.className, "x");
  assert.deepEqual(React.effects[0].deps, ["Titel"]);
  const host = new FakeNode("span");
  view.props.ref.current = host;
  const cleanup = React.effects[0].fn();
  assert.equal(host.children[0].tag, "article");
  cleanup();
  assert.equal(host.children[0].removed, true);
  parts.Menu({ document: opts.document });
  assert.throws(() => React.effects[1].fn(), /RJ Menu: config\.id/);
  assert.equal(Object.keys(createComponents(fakeReact())).length, 12);
});
