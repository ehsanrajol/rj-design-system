// Dünner React-Adapter über createAppShell. react ist optionale peerDependency und wird injiziert,
// damit dieses Modul ohne installiertes react ladbar bleibt.
// Entscheidung von EOS: Factory statt `import "react"`, kleinste Lösung ohne Dependency im Repo.
import { createAppShell } from "./app-shell.js";
import * as parts from "./components.js";
import * as composites from "./composites.js";
import * as layout from "./layout.js";

export function createAppShellComponent(React) {
  return function AppShell({ config, className, document }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      const shell = createAppShell(config, { container: ref.current, document });
      return () => shell.destroy();
    }, [config]);
    return React.createElement("div", { ref, className });
  };
}

// Bausteine ab 1.3.0: createComponents(React) liefert { Button, IconButton, Link, Field, Choice, Switch, Badge, Status, Avatar,
// Divider, Spinner, Tooltip }. Props = Config des Vanilla-Bausteins plus className und document; der Baustein wird in ein
// <span style="display: contents"> gehängt und beim Entfernen mit destroy() abgebaut.
// Entscheidung von EOS: Der Baustein wird bei geänderten Nicht-Funktions-Props neu aufgebaut (value und checked sind Startwerte), das ist die kleinste Lösung.
const FACTORIES = {
  Button: parts.createButton,
  IconButton: parts.createIconButton,
  Link: parts.createLink,
  Field: parts.createField,
  Choice: parts.createChoice,
  Switch: parts.createSwitch,
  Badge: parts.createBadge,
  Status: parts.createStatus,
  Avatar: parts.createAvatar,
  Divider: parts.createDivider,
  Spinner: parts.createSpinner,
  Tooltip: parts.createTooltip,
};

// Bausteine ab 1.4.0: createComposites(React) liefert { RequiredMark, FieldGroup, ErrorSummary, Form, Dialog, ConfirmDialog, Toast,
// Toaster, InlineMessage, Table, Card, Tabs, Menu, Skeleton, EmptyState, ErrorState } nach demselben Muster wie createComponents.
// Entscheidung von EOS: Dialog und ConfirmDialog öffnen über die Prop open (Startwert beim Aufbau); eine Änderung baut den Baustein neu auf.
const COMPOSITES = {
  RequiredMark: composites.createRequiredMark,
  FieldGroup: composites.createFieldGroup,
  ErrorSummary: composites.createErrorSummary,
  Form: composites.createForm,
  Dialog: composites.createDialog,
  ConfirmDialog: composites.createConfirmDialog,
  Toast: composites.createToast,
  Toaster: composites.createToaster,
  InlineMessage: composites.createInlineMessage,
  Table: composites.createTable,
  Card: composites.createCard,
  Tabs: composites.createTabs,
  Menu: composites.createMenu,
  Skeleton: composites.createSkeleton,
  EmptyState: composites.createEmptyState,
  ErrorState: composites.createErrorState,
};

// Layout ab 1.5.0: createLayout(React) liefert { PageHeader, Section, Page, FormPage, ListDetail, Footer, AccountMenu, ThemeToggle,
// LanguageSwitch, SettingsPage } nach demselben Muster; Inhalte (content, form, list, detail, footer) sind DOM-Elemente.
const LAYOUT = {
  PageHeader: layout.createPageHeader,
  Section: layout.createSection,
  Page: layout.createPage,
  FormPage: layout.createFormPage,
  ListDetail: layout.createListDetail,
  Footer: layout.createFooter,
  AccountMenu: layout.createAccountMenu,
  ThemeToggle: layout.createThemeToggle,
  LanguageSwitch: layout.createLanguageSwitch,
  SettingsPage: layout.createSettingsPage,
};

export function createLayout(React) {
  return adapt(React, LAYOUT);
}

export function createComponents(React) {
  return adapt(React, FACTORIES);
}

export function createComposites(React) {
  return adapt(React, COMPOSITES);
}

function adapt(React, factories) {
  const out = {};
  for (const [name, create] of Object.entries(factories)) {
    out[name] = function RjComponent(props = {}) {
      const { className, document, ...config } = props;
      const ref = React.useRef(null);
      // Funktionen (onClick, onInput …) ändern sich bei jedem Render; sie laufen über latest und lösen keinen Neuaufbau aus,
      // sonst gingen Fokus und Eingabe nach jedem Tastendruck verloren. Nur Nicht-Funktions-Props sind Abhängigkeiten.
      const latest = React.useRef(config);
      latest.current = config;
      const stable = {};
      for (const [k, v] of Object.entries(config)) stable[k] = typeof v === "function" ? (...args) => latest.current[k](...args) : v;
      React.useEffect(() => {
        const part = create(stable, { document });
        ref.current.append(part.element);
        return () => {
          part.destroy();
          part.element.remove();
        };
      }, Object.values(config).filter((v) => typeof v !== "function"));
      return React.createElement("span", { ref, className, style: { display: "contents" } });
    };
    out[name].displayName = `Rj${name}`;
  }
  return out;
}
