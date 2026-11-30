// RJ. AppShell (Vanilla). Reine Navigation, keine Geschäftslogik. Vertrag: docs/rj-app-navigation.md

export const APP_TARGETS = Object.freeze([
  Object.freeze({ key: "os", label: "OS.", href: "https://os.ehsanrajol.com" }),
  Object.freeze({ key: "st", label: "ST.", href: "https://studio.ehsanrajol.com" }),
  Object.freeze({ key: "sy", label: "SY.", href: "https://style.ehsanrajol.com" }),
  Object.freeze({ key: "lr", label: "LR.", href: "https://learning.ehsanrajol.com" }),
]);

export const MAX_TABS = 5;
export const BRAND = "RJ. | App";

const fail = (msg) => {
  throw new TypeError(`RJ AppShell: ${msg}`);
};

export function validateConfig(config) {
  if (!config || typeof config !== "object") fail("config fehlt");
  if (!Array.isArray(config.items) || config.items.length === 0)
    fail("config.items (Hauptpunkte) fehlt oder ist leer");
  config.items.forEach((item, i) => {
    for (const f of ["key", "label", "href"])
      if (!item || typeof item[f] !== "string" || !item[f])
        fail(`config.items[${i}].${f} muss ein nicht leerer String sein`);
  });
  if (typeof config.onSignOut !== "function") fail("config.onSignOut (Funktion) fehlt");
  for (const f of ["navigate", "onAccount"])
    if (config[f] !== undefined && typeof config[f] !== "function")
      fail(`config.${f} muss eine Funktion sein`);
}

// Reines Modell: DOM-frei, auch vom React-Adapter und den Tests genutzt.
export function buildModel(config) {
  validateConfig(config);
  const items = config.items.map((i) => ({ ...i }));
  const known = items.some((i) => i.key === config.active);
  const active = known ? config.active : null; // Unbekannter Schlüssel: nichts aktiv.
  const focusMode = config.focusMode === true;
  let tabs = items;
  let overflow = [];
  if (items.length > MAX_TABS) {
    tabs = items.slice(0, MAX_TABS - 1);
    overflow = items.slice(MAX_TABS - 1);
  }
  return {
    brand: BRAND,
    items,
    active,
    focusMode,
    apps: APP_TARGETS, // App-Ziele fest, config.apps wird ignoriert.
    settingsHref: config.settingsHref || "/settings",
    tabs,
    overflow,
    overflowActive: overflow.some((i) => i.key === active),
  };
}

const SVG_NS = "http://www.w3.org/2000/svg";

export function createAppShell(config, options = {}) {
  const model = buildModel(config);
  const doc = options.document || globalThis.document;
  if (!doc) fail("kein document verfügbar (options.document angeben)");

  const el = (tag, attrs = {}, children = [], ns) => {
    const node = ns ? doc.createElementNS(ns, tag) : doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
  };
  const text = (tag, attrs, label) => {
    const n = el(tag, attrs);
    n.textContent = label;
    return n;
  };

  // Icon-Policy: 20 px, Stroke 1.5, currentColor, immer vor dem Text.
  const icon = (d) =>
    d
      ? el("svg", { class: "rj-shell__icon", viewBox: "0 0 24 24", width: "20", height: "20", fill: "none",
          stroke: "currentColor", "stroke-width": "1.5", "aria-hidden": "true", focusable: "false" },
          [el("path", { d }, [], SVG_NS)], SVG_NS)
      : null;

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
      [icon(item.icon), text("span", { class: "rj-shell__label" }, item.label)].filter(Boolean),
    );
    if (nav && !disabled)
      a.addEventListener("click", (e) => {
        if (typeof config.navigate !== "function") return;
        e.preventDefault();
        config.navigate(item, e);
      });
    return a;
  };

  const button = (part, label, handler, disabled) => {
    const b = el("button", { type: "button", class: "rj-shell__link", "data-part": part, disabled: disabled ? "" : undefined },
      [text("span", { class: "rj-shell__label" }, label)]);
    if (!disabled) b.addEventListener("click", (e) => handler(e));
    return b;
  };

  const account = () => button("account", "Konto", (e) => config.onAccount(e), typeof config.onAccount !== "function");
  const signOut = () => button("signout", "Abmelden", (e) => config.onSignOut(e));
  const settings = () => {
    const item = { key: "settings", label: "Einstellungen", href: model.settingsHref };
    const a = link(item, "settings");
    a.addEventListener("click", (e) => {
      if (typeof config.navigate !== "function") return;
      e.preventDefault();
      config.navigate(item, e);
    });
    return a;
  };

  const brand = () => text("span", { class: "rj-shell__brand", "data-part": "brand" }, model.brand);

  const sidebar = el("nav", { class: "rj-shell__sidebar", "aria-label": "Hauptnavigation" }, [
    brand(),
    el("ul", { class: "rj-shell__list", "data-part": "items" }, model.items.map((i) => el("li", {}, [link(i, "item")]))),
    el("ul", { class: "rj-shell__list rj-shell__apps", "data-part": "apps", "aria-label": "Apps" },
      model.apps.map((a) => el("li", {}, [link(a, "app")]))),
    el("div", { class: "rj-shell__footer" }, [account(), settings(), signOut()]),
  ]);

  // Entscheidung von EOS: Konto, Einstellungen und Abmelden liegen mobil in der oberen Leiste, nicht in den Tabs.
  const topbar = el("header", { class: "rj-shell__topbar" }, [brand(), account(), settings(), signOut()]);

  const more = el("li", {}, [
    el("button", { type: "button", class: "rj-shell__link", "data-part": "more", "aria-expanded": "false",
      "aria-controls": "rj-shell-more", "data-active": model.overflowActive ? "true" : undefined },
      [text("span", { class: "rj-shell__label" }, "Mehr")]),
    el("ul", { id: "rj-shell-more", class: "rj-shell__more", hidden: "" },
      model.overflow.map((i) => el("li", {}, [link(i, "overflow")]))),
  ]);
  const moreButton = more.children[0];
  const morePanel = more.children[1];
  moreButton.addEventListener("click", () => {
    const open = moreButton.getAttribute("aria-expanded") !== "true";
    moreButton.setAttribute("aria-expanded", String(open));
    if (open) morePanel.removeAttribute("hidden");
    else morePanel.setAttribute("hidden", "");
  });
  const tabItems = model.tabs.map((i) => el("li", {}, [link(i, "tab")]));
  if (model.overflow.length) tabItems.push(more);
  const tabbar = el("nav", { class: "rj-shell__tabs", "aria-label": "Tabs" }, [el("ul", { class: "rj-shell__list" }, tabItems)]);

  // focusMode (Learning): keine Navigation, nur die Marke.
  const root = el("div", { class: "rj-shell", "data-focus": model.focusMode ? "true" : undefined },
    model.focusMode ? [el("header", { class: "rj-shell__topbar" }, [brand()])] : [sidebar, topbar, tabbar]);

  if (options.container) options.container.append(root);
  return { element: root, model, destroy: () => root.remove && root.remove() };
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
