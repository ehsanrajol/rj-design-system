// RJ. AppShell (Vanilla). Reine Navigation, keine Geschäftslogik. Vertrag: docs/rj-app-navigation.md
import { ICONS, isIcon } from "./icons.js";

export const APP_TARGETS = Object.freeze([
  Object.freeze({ key: "os", label: "OS.", name: "EOS", href: "https://os.ehsanrajol.com" }),
  Object.freeze({ key: "st", label: "ST.", name: "Studio", href: "https://studio.ehsanrajol.com" }),
  Object.freeze({ key: "sy", label: "SY.", name: "Style", href: "https://style.ehsanrajol.com" }),
  Object.freeze({ key: "lr", label: "LR.", name: "Learning", href: "https://learning.ehsanrajol.com" }),
]);

export const MAX_TABS = 5;
// Ohne config.app (Config aus 1.1) bleibt der neutrale Name stehen.
export const BRAND = "RJ. | App";

const fail = (msg) => {
  throw new TypeError(`RJ AppShell: ${msg}`);
};
const isText = (v) => typeof v === "string" && v !== "";

function validateItems(list, where) {
  if (!Array.isArray(list) || list.length === 0) fail(`${where} (Hauptpunkte) fehlt oder ist leer`);
  list.forEach((item, i) => {
    for (const f of ["key", "label", "href"])
      if (!item || !isText(item[f])) fail(`${where}[${i}].${f} muss ein nicht leerer String sein`);
    // Ab 1.6.0: Name aus icons.js oder SVG-Pfad (beginnt mit M). Ein unbekannter Name fällt sofort auf statt leer zu zeichnen.
    if (item.icon !== undefined && !(isIcon(item.icon) || (isText(item.icon) && /^[Mm]/.test(item.icon) && /\d/.test(item.icon))))
      fail(`${where}[${i}].icon muss ein Icon-Name aus icons.js oder ein SVG-Pfad sein ("${item.icon}")`);
  });
}

export function validateConfig(config) {
  if (!config || typeof config !== "object") fail("config fehlt");
  if (config.groups !== undefined) {
    if (!Array.isArray(config.groups) || config.groups.length === 0) fail("config.groups muss eine nicht leere Liste sein");
    config.groups.forEach((g, i) => {
      for (const f of ["key", "label"])
        if (!g || !isText(g[f])) fail(`config.groups[${i}].${f} muss ein nicht leerer String sein`);
      validateItems(g.items, `config.groups[${i}].items`);
    });
  } else validateItems(config.items, "config.items");
  const form = config.signOutForm;
  if (form !== undefined) {
    if (!form || !isText(form.action)) fail("config.signOutForm.action muss ein nicht leerer String sein");
    if (form.fields !== undefined && (!form.fields || typeof form.fields !== "object" || Object.values(form.fields).some((v) => typeof v !== "string")))
      fail("config.signOutForm.fields muss ein Objekt aus Strings sein");
  } else if (typeof config.onSignOut !== "function") fail("config.onSignOut (Funktion) fehlt");
  for (const f of ["navigate", "onAccount", "onSignOut"])
    if (config[f] !== undefined && typeof config[f] !== "function")
      fail(`config.${f} muss eine Funktion sein`);
  for (const f of ["accountHref", "homeHref"])
    if (config[f] !== undefined && !isText(config[f])) fail(`config.${f} muss ein nicht leerer String sein`);
  if (config.settingsHref !== undefined && config.settingsHref !== false && !isText(config.settingsHref))
    fail("config.settingsHref muss ein nicht leerer String oder false sein");
  if (config.app !== undefined && !APP_TARGETS.some((a) => a.key === config.app))
    fail(`config.app muss einer von ${APP_TARGETS.map((a) => a.key).join(", ")} sein`);
}

// Reines Modell: DOM-frei, auch vom React-Adapter und den Tests genutzt.
export function buildModel(config) {
  validateConfig(config);
  const groups = config.groups
    ? config.groups.map((g) => ({ key: g.key, label: g.label, hint: isText(g.hint) ? g.hint : null, items: g.items.map((i) => ({ ...i, group: g.key })) }))
    : null;
  const items = groups ? groups.flatMap((g) => g.items) : config.items.map((i) => ({ ...i }));
  const known = items.some((i) => i.key === config.active);
  const active = known ? config.active : null; // Unbekannter Schlüssel: nichts aktiv.
  const focusMode = config.focusMode === true;
  const app = APP_TARGETS.find((a) => a.key === config.app) || null;
  // Standard (docs/rj-app-navigation.md): höchstens fünf Tabs, „Mehr“ eingeschlossen. `tab: true` wählt die Tabs,
  // sonst die ersten vier. Alles andere liegt unter „Mehr“ und bleibt erreichbar.
  const chosen = items.filter((i) => i.tab === true);
  const tabs = (chosen.length ? chosen : items).slice(0, MAX_TABS - 1);
  const overflow = items.filter((i) => !tabs.includes(i));
  return {
    brand: app ? `RJ. | ${app.name}` : BRAND,
    appName: app ? app.name : "App",
    app: app ? app.key : null,
    homeHref: config.homeHref || "/",
    items,
    groups,
    active,
    focusMode,
    apps: APP_TARGETS, // App-Ziele fest, config.apps wird ignoriert.
    settingsHref: config.settingsHref === false ? null : config.settingsHref || "/settings",
    accountHref: config.accountHref || null,
    tabs,
    overflow,
    overflowActive: overflow.some((i) => i.key === active),
  };
}

const SVG_NS = "http://www.w3.org/2000/svg";

export function createAppShell(config, options = {}) {
  let current = config;
  let model = buildModel(current);
  const doc = options.document || globalThis.document;
  if (!doc) fail("kein document verfügbar (options.document angeben)");

  const el = (tag, attrs = {}, children = [], ns) => {
    const node = ns ? doc.createElementNS(ns, tag) : doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false && v !== null) node.setAttribute(k, v);
    for (const c of children) if (c) node.append(c);
    return node;
  };
  const text = (tag, attrs, label) => {
    const n = el(tag, attrs);
    n.textContent = label;
    return n;
  };

  // Icon-Policy: 20 px, Stroke 1.5, currentColor, immer vor dem Text.
  // Ab 1.6.0: `icon` ist ein Name aus dem RJ.-Icon-Satz (icons.js); ein roher SVG-Pfad (1.2) bleibt gültig.
  const icon = (value) => {
    const d = isIcon(value) ? ICONS[value] : value;
    return d
      ? el("svg", { class: "rj-shell__icon", viewBox: "0 0 24 24", width: "20", height: "20", fill: "none",
          stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "square", "stroke-linejoin": "miter",
          "aria-hidden": "true", focusable: "false" },
          [el("path", { d }, [], SVG_NS)], SVG_NS)
      : null;
  };
  // Der runde Markenpunkt: einzige Ausnahme von „keine Radien“, immer in der Farbe der Schrift daneben.
  const dot = () => el("span", { class: "rj-shell__dot", "aria-hidden": "true" });

  let cleanup = [];
  const root = el("div", { class: "rj-shell" });

  function render() {
    for (const off of cleanup) off();
    cleanup = [];

    const link = (item, part) => {
      const nav = part === "item" || part === "tab" || part === "overflow";
      const isActive = nav && item.key === model.active;
      const disabled = item.disabled === true;
      const a = el(
        "a",
        {
          class: "rj-shell__link",
          "data-part": part,
          "data-key": item.key,
          href: disabled ? undefined : item.href,
          "aria-current": isActive ? "page" : undefined,
          "data-active": isActive ? "true" : undefined,
          "aria-disabled": disabled ? "true" : undefined,
        },
        [icon(item.icon), text("span", { class: "rj-shell__label" }, item.label)],
      );
      if (nav && !disabled)
        a.addEventListener("click", (e) => {
          if (typeof current.navigate !== "function") return;
          e.preventDefault();
          current.navigate(item, e);
        });
      return a;
    };

    const button = (part, label, handler, name) => {
      const b = el("button", { type: "button", class: "rj-shell__link", "data-part": part }, [icon(name), text("span", { class: "rj-shell__label" }, label)]);
      b.addEventListener("click", (e) => handler(e));
      return b;
    };

    // Kein toter Eintrag: ohne Ziel und ohne Funktion entfällt „Konto“, mit settingsHref: false „Einstellungen“.
    const account = () =>
      model.accountHref ? link({ key: "account", label: "Konto", href: model.accountHref, icon: "user" }, "account")
      : typeof current.onAccount === "function" ? button("account", "Konto", (e) => current.onAccount(e), "user")
      : null;
    const settings = () => {
      if (!model.settingsHref) return null;
      const item = { key: "settings", label: "Einstellungen", href: model.settingsHref, icon: "settings" };
      const a = link(item, "settings");
      a.addEventListener("click", (e) => {
        if (typeof current.navigate !== "function") return;
        e.preventDefault();
        current.navigate(item, e);
      });
      return a;
    };
    // Apps ohne eigene Sitzung melden über ein echtes Formular ab (POST), die anderen über ihre Funktion.
    const signOut = () => {
      const form = current.signOutForm;
      if (!form) return button("signout", "Abmelden", (e) => current.onSignOut(e), "sign-out");
      const submit = el("button", { type: "submit", class: "rj-shell__link", "data-part": "signout" }, [icon("sign-out"), text("span", { class: "rj-shell__label" }, "Abmelden")]);
      if (typeof current.onSignOut === "function") submit.addEventListener("click", (e) => current.onSignOut(e));
      return el("form", { class: "rj-shell__form", method: "post", action: form.action, "data-part": "signout-form" }, [
        ...Object.entries(form.fields || {}).map(([name, value]) => el("input", { type: "hidden", name, value })),
        submit,
      ]);
    };

    const brand = () =>
      el("a", { class: "rj-shell__brand", "data-part": "brand", href: model.homeHref, "aria-label": `RJ. ${model.appName}` }, [
        el("span", { class: "rj-shell__monogram", "aria-hidden": "true" }, [text("span", {}, "RJ"), dot()]),
        el("span", { class: "rj-shell__divider", "aria-hidden": "true" }),
        text("span", { class: "rj-shell__app-name", "aria-hidden": "true" }, model.appName),
      ]);

    // Wechsler: Logo-Kachel plus Name, echte Links, die aktuelle App mit aria-current.
    const appLink = (a) =>
      el("a", { class: "rj-shell__link", "data-part": "app", "data-key": a.key, href: a.href, "aria-current": a.key === model.app ? "page" : undefined }, [
        el("span", { class: "rj-shell__app-logo", "aria-hidden": "true" }, [text("span", {}, a.label.replace(/\.$/, "")), dot()]),
        text("span", { class: "rj-shell__label" }, a.name),
      ]);
    const apps = () =>
      el("div", { class: "rj-shell__apps", "data-part": "apps" }, [
        text("span", { class: "rj-shell__section-label", "aria-hidden": "true" }, "Apps"),
        el("ul", { class: "rj-shell__list", "aria-label": "Apps" }, model.apps.map((a) => el("li", {}, [appLink(a)]))),
      ]);

    // Hauptpunkte: flach oder als benannte Gruppen (z. B. Studio: Geschäftlich und Privat).
    const list = (entries, part) => el("ul", { class: "rj-shell__list" }, entries.map((i) => el("li", {}, [link(i, part)])));
    const mainItems = (entries, part, scope) => {
      if (!model.groups) return el("div", { "data-part": "items" }, entries.length ? [list(entries, part)] : []);
      return el("div", { "data-part": "items" }, model.groups.map((g) => {
        const own = entries.filter((i) => i.group === g.key);
        if (!own.length) return null;
        const id = `rj-shell-group-${scope}-${g.key}`;
        return el("div", { class: "rj-shell__group", role: "group", "aria-labelledby": id }, [
          el("span", { class: "rj-shell__section-label", id }, [text("span", {}, g.label), g.hint ? text("small", {}, g.hint) : null]),
          list(own, part),
        ]);
      }));
    };

    const sidebar = el("nav", { class: "rj-shell__sidebar", "aria-label": "Hauptnavigation" }, [
      brand(),
      mainItems(model.items, "item", "side"),
      apps(),
      el("div", { class: "rj-shell__footer" }, [account(), settings(), signOut()]),
    ]);

    // Unter 1024 px: oben nur die Marke; Wechsler, Konto, Einstellungen und Abmelden liegen unter „Mehr“.
    const topbar = el("header", { class: "rj-shell__topbar" }, [brand()]);

    const moreButton = el("button", { type: "button", class: "rj-shell__link", "data-part": "more", "aria-expanded": "false",
      "aria-controls": "rj-shell-more", "data-active": model.overflowActive ? "true" : undefined },
      [icon("more"), text("span", { class: "rj-shell__label" }, "Mehr")]);
    const morePanel = el("div", { id: "rj-shell-more", class: "rj-shell__more", hidden: "" }, [
      mainItems(model.overflow, "overflow", "more"),
      apps(),
      el("div", { class: "rj-shell__footer" }, [account(), settings(), signOut()]),
    ]);
    const setMore = (open, refocus) => {
      moreButton.setAttribute("aria-expanded", String(open));
      if (open) morePanel.removeAttribute("hidden");
      else morePanel.setAttribute("hidden", "");
      if (!open && refocus && typeof moreButton.focus === "function") moreButton.focus();
    };
    const isOpen = () => moreButton.getAttribute("aria-expanded") === "true";
    moreButton.addEventListener("click", () => setMore(!isOpen(), false));
    const more = el("li", {}, [moreButton, morePanel]);
    // Escape schließt und gibt den Fokus zurück; ein Klick daneben schließt.
    const onKey = (e) => { if (e.key === "Escape" && isOpen()) setMore(false, true); };
    const onOutside = (e) => { if (isOpen() && typeof more.contains === "function" && !more.contains(e.target)) setMore(false, false); };
    if (typeof doc.addEventListener === "function") {
      doc.addEventListener("keydown", onKey);
      doc.addEventListener("click", onOutside);
      cleanup.push(() => { doc.removeEventListener("keydown", onKey); doc.removeEventListener("click", onOutside); });
    }
    const tabbar = el("nav", { class: "rj-shell__tabs", "aria-label": "Tabs" }, [
      el("ul", { class: "rj-shell__list" }, [...model.tabs.map((i) => el("li", {}, [link(i, "tab")])), more]),
    ]);

    // focusMode (Learning): keine Navigation, nur die Marke.
    const parts = model.focusMode ? [el("header", { class: "rj-shell__topbar" }, [brand()])] : [sidebar, topbar, tabbar];
    if (model.focusMode) root.setAttribute("data-focus", "true");
    else root.removeAttribute("data-focus");
    if (model.app) root.setAttribute("data-app", model.app);
    else root.removeAttribute("data-app");
    if (typeof root.replaceChildren === "function") root.replaceChildren(...parts);
    else root.append(...parts);
  }

  render();
  if (options.container) options.container.append(root);
  const handle = {
    element: root,
    model,
    // Ändert einzelne Felder (z. B. active), ohne neu einzuhängen; eine ungültige Config ändert nichts und wirft.
    update(next = {}) {
      const merged = { ...current, ...next };
      const nextModel = buildModel(merged);
      current = merged;
      model = nextModel;
      handle.model = model;
      render();
      return handle;
    },
    destroy() {
      for (const off of cleanup) off();
      cleanup = [];
      if (root.remove) root.remove();
    },
  };
  return handle;
}

// mount(target, config, options?) -> { element, model, destroy }. Dokumentiert in docs/app-shell.md.
// Entscheidung von EOS: Fehler beim Mount werden als role="alert" im Ziel angezeigt und erneut geworfen; vorhandener Inhalt des Ziels bleibt unangetastet und bedienbar.
export function mount(target, config, options = {}) {
  if (!target || typeof target.append !== "function") fail("mount: Zielelement fehlt");
  try {
    return createAppShell(config, { ...options, container: target });
  } catch (error) {
    const doc = options.document || globalThis.document;
    if (doc) {
      const box = doc.createElement("div");
      box.setAttribute("role", "alert");
      box.setAttribute("data-part", "mount-error");
      box.textContent = error.message;
      target.append(box);
    }
    throw error;
  }
}
