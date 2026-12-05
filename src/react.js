// Thin React adapter over createAppShell. react is an optional peerDependency and is injected
// so that this module stays loadable without react installed.
// Entscheidung von EOS: Factory instead of `import "react"`, the smallest solution without a dependency in the repo.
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

// Building blocks since 1.3.0: createComponents(React) returns { Button, IconButton, Link, Field, Choice, Switch, Badge, Status, Avatar,
// Divider, Spinner, Tooltip }. Props = config of the vanilla block plus className and document; the block is mounted in a
// <span style="display: contents"> and torn down with destroy() on removal.
// Entscheidung von EOS: The block is rebuilt when non-function props change (value and checked are initial values), this is the smallest solution.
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

// Building blocks since 1.4.0: createComposites(React) returns { RequiredMark, FieldGroup, ErrorSummary, Form, Dialog, ConfirmDialog, Toast,
// Toaster, InlineMessage, Table, Card, Tabs, Menu, Skeleton, EmptyState, ErrorState } following the same pattern as createComponents.
// Entscheidung von EOS: Dialog and ConfirmDialog open via the open prop (initial value on build); a change rebuilds the block.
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

// Layout since 1.5.0: createLayout(React) returns { PageHeader, Section, Page, FormPage, ListDetail, Footer, AccountMenu, ThemeToggle,
// LanguageSwitch, SettingsPage } following the same pattern; contents (content, form, list, detail, footer) are DOM elements.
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
      // Functions (onClick, onInput …) change on every render; they go through latest and do not trigger a rebuild,
      // otherwise focus and input would be lost after every keystroke. Only non-function props are dependencies.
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
