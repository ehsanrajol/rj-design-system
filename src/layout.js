// RJ. Page layout (since 1.5.0): page grid, page header, section, form page, list-detail, footer for internal apps, account menu,
// settings page, light/dark and language switch. Style: layout.css (together with components.css and composites.css).
// Same rules as components.js: the config is checked (TypeError "RJ <Component>: ..."), the return value is { element, destroy(), ... }.
// Entscheidung von EOS: Auth, permissions and saving stay in the apps; menu and switches only call the callbacks they are given and set no data-theme.
// Entscheidung von EOS: The layout labels live here, not in i18n.js (earlier task); the language and the fallback "de" come from i18n.js. The "de" table stays as the German localization, so no function is dropped.
// Entscheidung von EOS: Missing required values (title, version) do not throw but show "⟦…⟧" visibly, like i18n.js for unknown keys. TypeError messages stay as they are (same rejection).
import { dom, failure, requireConfig, requireFunction, requireOneOf, isText } from "./dom.js";
import { createButton, createField, createLink } from "./components.js";
import { createMenu } from "./composites.js";
import { LANGUAGES, resolveLanguage } from "./i18n.js";

// Content widths from the breakpoint tokens (--breakpoint-xs … -xl).
export const PAGE_WIDTHS = Object.freeze({ xs: 320, sm: 390, md: 768, lg: 1024, xl: 1440 });
export const THEMES = Object.freeze(["dark", "light"]);

const labels = {
  de: {
    titleMissing: "⟦Titel fehlt⟧", versionMissing: "⟦fehlt⟧", version: "Version", imprint: "Impressum", privacy: "Datenschutz",
    account: "Konto", settings: "Einstellungen", signOut: "Abmelden", appearance: "Darstellung", darkMode: "Dunkelmodus", language: "Sprache",
    list: "Liste", detail: "Details", detailEmpty: "Wähle einen Eintrag aus der Liste.", footer: "Fußbereich",
  },
  en: {
    titleMissing: "⟦title missing⟧", versionMissing: "⟦missing⟧", version: "Version", imprint: "Legal notice", privacy: "Privacy",
    account: "Account", settings: "Settings", signOut: "Sign out", appearance: "Appearance", darkMode: "Dark mode", language: "Language",
    list: "List", detail: "Details", detailEmpty: "Select an entry from the list.", footer: "Footer",
  },
};
const tr = (language, key) => labels[resolveLanguage(language)][key];
const LANGUAGE_NAMES = Object.freeze({ de: "Deutsch", en: "English" });

const isNode = (v) => Boolean(v) && typeof v === "object" && typeof v.setAttribute === "function";
const requireNodes = (component, config, field) => {
  const v = config[field];
  if (v !== undefined && (!Array.isArray(v) || v.some((n) => !isNode(n)))) throw failure(component, `config.${field} muss eine Liste aus Elementen sein`);
  return v || [];
};
// Text or element as content; anything else is a configuration error.
const requireContent = (component, config, field) => {
  const v = config[field];
  if (v !== undefined && !isText(v) && !isNode(v)) throw failure(component, `config.${field} muss ein Text oder ein Element sein`);
};
const content = (d, v) => (isText(v) ? d.text("p", { class: "rj-section__text" }, v) : v);
const requireLevel = (component, config, fallback) => {
  const level = config.level === undefined ? fallback : config.level;
  if (!Number.isInteger(level) || level < 1 || level > 6) throw failure(component, "config.level muss eine ganze Zahl von 1 bis 6 sein");
  return level;
};

// Page header: heading (default h1) and actions; banner when it opens a page (asBanner).
export function createPageHeader(config = {}, options = {}) {
  requireConfig("PageHeader", config);
  const level = requireLevel("PageHeader", config, 1);
  const actions = requireNodes("PageHeader", config, "actions");
  requireContent("PageHeader", config, "description");
  const d = dom("PageHeader", options);
  const title = d.text(`h${level}`, { class: "rj-page-header__title" }, isText(config.title) ? config.title : tr(config.language, "titleMissing"));
  const children = [d.el("div", { class: "rj-page-header__text" }, [title, isText(config.description) ? content(d, config.description) : config.description])];
  if (actions.length) children.push(d.el("div", { class: "rj-page-header__actions" }, actions));
  const element = d.el("header", { class: "rj-page-header", role: config.asBanner === true ? "banner" : undefined }, children);
  return { element, title, destroy: d.destroy };
}

// Section: named region with a heading (default h2).
export function createSection(config = {}, options = {}) {
  requireConfig("Section", config);
  const level = requireLevel("Section", config, 2);
  requireContent("Section", config, "content");
  const actions = requireNodes("Section", config, "actions");
  const d = dom("Section", options);
  const title = d.text(`h${level}`, { class: "rj-section__title", id: isText(config.id) ? `${config.id}-title` : undefined }, isText(config.title) ? config.title : tr(config.language, "titleMissing"));
  const head = d.el("div", { class: "rj-section__head" }, [title, actions.length ? d.el("div", { class: "rj-section__actions" }, actions) : null]);
  const element = d.el("section", { class: "rj-section", id: isText(config.id) ? config.id : undefined, "aria-labelledby": isText(config.id) ? `${config.id}-title` : undefined },
    [head, content(d, config.content)]);
  return { element, title, destroy: d.destroy };
}

// Page grid: banner (page header), main and contentinfo (footer) with the chosen content width. Default width lg (1024 px).
export function createPage(config = {}, options = {}) {
  requireConfig("Page", config);
  const width = requireOneOf("Page", config, "width", Object.keys(PAGE_WIDTHS), "lg");
  requireContent("Page", config, "content");
  if (config.footer !== undefined && !isNode(config.footer)) throw failure("Page", "config.footer muss ein Element sein");
  const d = dom("Page", options);
  const header = createPageHeader({ ...config, asBanner: true }, { document: d.doc });
  const children = [header.element, d.el("main", { class: "rj-page__main", id: isText(config.id) ? config.id : undefined }, [content(d, config.content)])];
  if (config.footer) children.push(config.footer);
  const element = d.el("div", { class: "rj-page", "data-width": width }, children);
  return { element, header, main: children[1], destroy: () => { header.destroy(); d.destroy(); } };
}

// Form page: narrow page (default sm) with page header, form and the app's cancel/save actions.
export function createFormPage(config = {}, options = {}) {
  requireConfig("FormPage", config);
  if (!isNode(config.form)) throw failure("FormPage", "config.form muss ein Element sein (z. B. createForm)");
  const width = requireOneOf("FormPage", config, "width", Object.keys(PAGE_WIDTHS), "sm");
  const d = dom("FormPage", options);
  const page = createPage({ ...config, width, content: d.el("div", { class: "rj-form-page" }, [config.form]) }, { document: d.doc });
  return { element: page.element, header: page.header, main: page.main, destroy: () => { page.destroy(); d.destroy(); } };
}

// List-detail: list on the left, details on the right; stacked below 768 px. Without details a hint is shown.
export function createListDetail(config = {}, options = {}) {
  requireConfig("ListDetail", config);
  if (!isNode(config.list)) throw failure("ListDetail", "config.list muss ein Element sein");
  if (config.detail !== undefined && !isNode(config.detail)) throw failure("ListDetail", "config.detail muss ein Element sein");
  const width = requireOneOf("ListDetail", config, "width", Object.keys(PAGE_WIDTHS), "xl");
  const d = dom("ListDetail", options);
  const listPane = d.el("div", { class: "rj-list-detail__list", role: "region", "aria-label": isText(config.listLabel) ? config.listLabel : tr(config.language, "list") }, [config.list]);
  const detailBody = config.detail || d.text("p", { class: "rj-list-detail__empty" }, isText(config.emptyText) ? config.emptyText : tr(config.language, "detailEmpty"));
  const detailPane = d.el("div", { class: "rj-list-detail__detail", role: "region", "aria-label": isText(config.detailLabel) ? config.detailLabel : tr(config.language, "detail") }, [detailBody]);
  const grid = d.el("div", { class: "rj-list-detail" }, [listPane, detailPane]);
  const page = createPage({ ...config, width, content: grid }, { document: d.doc });
  return { element: page.element, header: page.header, main: page.main, listPane, detailPane, destroy: () => { page.destroy(); d.destroy(); } };
}

// Footer for internal apps: legal notice and privacy as links, version as text. Without an address the links point to /impressum and /datenschutz.
// Entscheidung von EOS: The default addresses are the smallest safe choice and stay as URL paths (changing them would break consumers); the app passes the real addresses via imprintHref and privacyHref.
export function createFooter(config = {}, options = {}) {
  requireConfig("Footer", config);
  const d = dom("Footer", options);
  const lang = config.language;
  const imprint = createLink({ label: tr(lang, "imprint"), href: isText(config.imprintHref) ? config.imprintHref : "/impressum" }, { document: d.doc });
  const privacy = createLink({ label: tr(lang, "privacy"), href: isText(config.privacyHref) ? config.privacyHref : "/datenschutz" }, { document: d.doc });
  const version = d.text("span", { class: "rj-footer__version" }, `${tr(lang, "version")} ${isText(config.version) ? config.version : tr(lang, "versionMissing")}`);
  const links = d.el("nav", { class: "rj-footer__links", "aria-label": tr(lang, "footer") }, [imprint.element, privacy.element]);
  const element = d.el("footer", { class: "rj-footer", role: "contentinfo" }, [links, version]);
  return { element, imprint, privacy, version, destroy: () => { imprint.destroy(); privacy.destroy(); d.destroy(); } };
}

// Account menu based on createMenu: settings and sign out call onSettings and onSignOut; further entries via items.
export function createAccountMenu(config = {}, options = {}) {
  requireConfig("AccountMenu", config);
  requireFunction("AccountMenu", config, "onSettings");
  requireFunction("AccountMenu", config, "onSignOut");
  const extra = config.items === undefined ? [] : config.items;
  if (!Array.isArray(extra)) throw failure("AccountMenu", "config.items muss eine Liste aus { key, label, onSelect } sein");
  const lang = config.language;
  const menu = createMenu({
    id: isText(config.id) ? config.id : "rj-account-menu",
    label: isText(config.name) ? config.name : tr(lang, "account"),
    variant: "quiet",
    items: [
      ...extra,
      { key: "settings", label: tr(lang, "settings"), onSelect: config.onSettings },
      { key: "sign-out", label: tr(lang, "signOut"), onSelect: config.onSignOut },
    ],
  }, { document: options.document });
  return menu;
}

// Light/dark switch: button with aria-pressed (dark = pressed). onChange("light" | "dark") exactly once per press.
export function createThemeToggle(config = {}, options = {}) {
  requireConfig("ThemeToggle", config);
  const theme = requireOneOf("ThemeToggle", config, "theme", THEMES, "dark");
  requireFunction("ThemeToggle", config, "onChange");
  let current = theme;
  const button = createButton({
    label: tr(config.language, "darkMode"),
    variant: "secondary",
    onClick: () => {
      api.setTheme(current === "dark" ? "light" : "dark");
      if (config.onChange) config.onChange(current);
    },
  }, { document: options.document });
  const api = {
    element: button.element, button,
    get theme() { return current; },
    setTheme(next) {
      if (!THEMES.includes(next)) throw failure("ThemeToggle", `theme muss einer von ${THEMES.join(", ")} sein`);
      current = next;
      button.element.setAttribute("aria-pressed", String(current === "dark"));
    },
    destroy: button.destroy,
  };
  api.setTheme(theme);
  return api;
}

// Language switch: select field (native keyboard). An unknown language shows "de". onChange(language) exactly once per change.
export function createLanguageSwitch(config = {}, options = {}) {
  requireConfig("LanguageSwitch", config);
  requireFunction("LanguageSwitch", config, "onChange");
  const language = resolveLanguage(config.language);
  const field = createField({
    id: isText(config.id) ? config.id : "rj-language",
    label: tr(language, "language"),
    kind: "select",
    value: language,
    options: LANGUAGES.map((value) => ({ value, label: LANGUAGE_NAMES[value] })),
    onInput: (event) => {
      const next = event.target && event.target.value;
      if (config.onChange && LANGUAGES.includes(next)) config.onChange(next);
    },
  }, { document: options.document });
  return { element: field.element, control: field.control, language, destroy: field.destroy };
}

// Settings page: form page with an "Appearance" section (light/dark, language) and further app sections { id, title, content }.
export function createSettingsPage(config = {}, options = {}) {
  requireConfig("SettingsPage", config);
  const extra = config.sections === undefined ? [] : config.sections;
  if (!Array.isArray(extra)) throw failure("SettingsPage", "config.sections muss eine Liste aus { id, title, content } sein");
  const d = dom("SettingsPage", options);
  const doc = { document: d.doc };
  const lang = config.language;
  const toggle = createThemeToggle({ theme: config.theme, language: lang, onChange: config.onThemeChange }, doc);
  const switcher = createLanguageSwitch({ language: lang, onChange: config.onLanguageChange }, doc);
  const appearance = createSection({
    id: "rj-settings-appearance", title: tr(lang, "appearance"), language: lang,
    content: d.el("div", { class: "rj-settings__controls" }, [toggle.element, switcher.element]),
  }, doc);
  const sections = extra.map((s) => createSection({ language: lang, ...s }, doc));
  const body = d.el("div", { class: "rj-settings" }, [appearance.element, ...sections.map((s) => s.element)]);
  const page = createPage({ ...config, title: isText(config.title) ? config.title : tr(lang, "settings"), width: config.width || "md", content: body }, doc);
  return {
    element: page.element, header: page.header, main: page.main, themeToggle: toggle, languageSwitch: switcher,
    destroy: () => { for (const part of [toggle, switcher, appearance, ...sections, page]) part.destroy(); d.destroy(); },
  };
}
