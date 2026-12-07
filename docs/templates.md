# Page templates (EHS-2366)

Four finished pages built only from the existing components, composites, layout patterns and validation rules: dashboard, list with detail, form and settings. Each page works in light and dark.

Entscheidung von EOS: The templates live in `examples/templates/` (plain HTML plus `templates.js` and `templates.css`) and are part of the package through `examples/` in `files`. Since EHS-2368 the seven pages are also exported as `./templates/<id>.html` (see `docs/patterns.md`).

Entscheidung von EOS: The metadata entries below follow the item schema of `scripts/build.mjs` and are checked with `validateItem` in `test/templates.test.mjs` (they are the `TEMPLATE_META` list in `examples/templates/templates.js`). They are not part of `meta/`, so the generated docs and the AI context stay unchanged; moving them there needs a generator for the kind template (offen).

| Page | File | Query parameters |
| --- | --- | --- |
| Dashboard | `examples/templates/dashboard.html` | `theme`, `state` (loading, empty, error), `rows` |
| List with detail | `examples/templates/list-detail.html` | `theme`, `rows` |
| Form | `examples/templates/form.html` | `theme` |
| Settings | `examples/templates/settings.html` | `theme` |

`theme` is `light`, `dark` or `system`; `rows` is a whole number from 0 to 500 (0, 1 and 200 are the content length cases). All data is synthetic.

## dashboard

- Purpose: Overview page with key figures in cards and a sortable table of the latest entries.
- Built from: `createPage`, `createSection`, `createCard`, `createTable`, `createSkeleton`, `createEmptyState`, `createErrorState`, `createFooter`.
- When to use: Use it for a first screen that answers what needs attention now. Keep three to four cards and one table.
- When not to use: Do not use it for editing data, use the form template. Do not put more than one table on the page.
- States: default, focus, loading, error, empty.
- Keyboard: Tab moves through actions, sort buttons and footer links in document order; Enter or Space sorts a column
- UX writing: Card titles are short noun phrases; the one primary action starts with a verb, for example Add entry.

## list-detail

- Purpose: Searchable list on the left and the details of the selected entry on the right; stacked below 768 px.
- Built from: `createListDetail`, `createField`, `createButton`, `createCard`, `createBadge`, `createEmptyState`, `createFooter`.
- When to use: Use it when people compare entries and need the details next to the list. Show the number of matches.
- When not to use: Do not use it for fewer than three entries, use a card. Do not hide entries behind a filter without a way to clear it.
- States: default, hover, focus, active (selected entry), empty (no entries, or no search match with a Clear search button).
- Keyboard: Tab reaches the search field, then every entry; Enter or Space selects an entry
- UX writing: The empty search result says what happened and offers Clear search; entries show the name, never an id.

The search checks every entry on its own (`matchEntries`): an empty or invalid entry never hides a valid later one.

## form

- Purpose: Narrow form page with inline validation, an error summary and a success message.
- Built from: `createFormPage`, `createForm`, `createField`, `createChoice`, `createErrorSummary` (inside the form), `createInlineMessage`, `rules` from `validation.js`.
- When to use: Mark required fields and say what is expected in the help text. Validate on submit and on blur of a filled field.
- When not to use: Do not validate empty required fields on blur. Do not use it for settings that apply at once, use the settings template.
- States: default, focus, error (field errors and the linked summary), success (message above the form).
- Keyboard: Tab moves through the fields; Enter submits; the links in the error summary move focus to the field
- UX writing: Errors say what to do next; the button names the result, for example Save profile.

Submitting with empty required fields shows the error summary and moves focus to the first field with an error. The required message comes from `validation.js` and is still German there (a recorded decision of that module).

## settings

- Purpose: Settings page with the appearance section (theme, language) and further sections for the app.
- Built from: `createSettingsPage`, `createSwitch`, `createFooter`.
- When to use: Group related settings under one heading. Let each control take effect or save it clearly.
- When not to use: Do not mix a long form into settings, use the form template. Do not store the language or theme in the page, the app owns them.
- States: default, focus, disabled (a switch can be disabled when the app forbids the change).
- Keyboard: Tab moves through the controls; Space toggles a switch or the theme button; arrow keys change the language
- UX writing: Labels name the setting, not the action; switches read as a state, for example Email notifications.

## Pages 5 to 7 (EHS-2367)

Entscheidung von EOS: The three further pages use the same files and `templates.css`; their metadata is `STATES_META` in `templates.js` (the list `TEMPLATE_META` of the first four stays as it is).

| Page | File | Query parameters |
| --- | --- | --- |
| States | `examples/templates/states.html` | `theme`, `state` (empty, loading, error) |
| Sign-in | `examples/templates/sign-in.html` | `theme` |
| Landing | `examples/templates/landing.html` | `theme`, `rows` (number of project cards) |

## states

- Purpose: Page with an empty, a loading and an error state, each with the next step.
- Built from: `createPage`, `createSkeleton`, `createEmptyState`, `createErrorState`, `createButton`, `createFooter`.
- When to use: Say what happened and what to do next in every state. Use the loading state only while data is on its way.
- When not to use: Do not show an error state without a next step. Do not use a spinner or skeleton for content that is already there.
- States: default (empty), focus, loading, error, empty.
- Keyboard: Tab moves through the action, the links to the other states and the footer links in document order
- UX writing: Name the cause and the next step; the retry button says Try again, the empty state offers a verb button such as Create project.

Each state is reachable alone with `?state=empty`, `?state=loading` or `?state=error`. The pulse of the skeleton stops under `prefers-reduced-motion` (rule in `composites.css`).

## sign-in

- Purpose: Narrow sign-in page with email and password, an error summary and a success message; no provider is connected.
- Built from: `createFormPage`, `createForm`, `createField`, `createErrorSummary` (inside the form), `createInlineMessage`, `rules` from `validation.js`, `createFooter`.
- When to use: Name the missing field and what to enter. Let the app check the credentials; the page only reports the values.
- When not to use: Do not say which of email or password was wrong after the app rejected them. Do not store or log the password in the page.
- States: default, focus, error (field errors and the linked summary), success (message above the form).
- Keyboard: Tab moves through email, password and the button; Enter submits; the links in the error summary move focus to the field
- UX writing: Errors name the field and the next step, for example Enter your email address.; the button says Sign in.

Submitting with an empty email or password shows "Enter your email address." or "Enter your password." and moves focus to the first field with an error. The page has no real provider and no credentials; `onSignIn(values)` is the app's job.

## landing

- Purpose: Public landing section for a portfolio with a short introduction, selected work as cards and a contact section.
- Built from: `createPage`, `createSection`, `createCard`, `createEmptyState`, `createButton`, `createFooter`.
- When to use: Lead with one sentence about what you do and for whom. Keep one primary action, Get in touch.
- When not to use: Do not add a second primary action in the header. Do not publish the synthetic texts; real portfolio content is offen.
- States: default, focus, empty (no projects).
- Keyboard: Tab moves through the contact action and the footer links in document order
- UX writing: Headings are short noun phrases; the one action starts with a verb, for example Get in touch.

## What you can change

- Texts, titles, labels, column names, sections, table columns and the sample data (`sampleEntries`).
- The page width (`width`: xs, sm, md, lg, xl) and the actions in the page header.
- The footer addresses and version, the sections of the settings page, the fields and rules of the form.
- Callbacks: saving, selecting, adding, the language change. The templates only report them; the app owns data, permissions and saving.

## What stays fixed

- One `h1` per page and the landmarks banner, main and contentinfo from the layout patterns; do not add a second `main`.
- Colours, spacing, radius and type come from tokens only; no fixed values in the page style.
- Targets of at least 44 px, the visible focus ring, text next to every status colour.
- Long words wrap (`overflow-wrap: anywhere` in `templates.css`); no horizontal scroll from 320 px.
- Error handling of the form: summary on top, focus on the first invalid field, errors linked with `aria-describedby`.
- Unknown values fail loudly (TypeError "RJ <Component>: ...") as in the building blocks.

## Open

Entscheidung von EOS: These items need a real browser run or a person; no value is invented for them.

- Screenshot baselines of the four pages (4 widths, light and dark): the first browser run creates them (`npm run test:browser -- --update-snapshots`) and the owner commits them. Until then `browser/visual.spec.mjs` has no baseline for these pages.
- The harness finds the pages by itself (`browser/pages.mjs`); the result of axe, tab order, focus, widths 320 to 1440 and reduced motion for these pages is offen until the first browser run.
- The overflow check at 320 px for `?rows=0`, `?rows=1` and `?rows=200` and for `?state=...` is offen in the browser; the harness opens only the default view. The logic for these cases is covered by `test/templates.test.mjs`.
- Pages 5 to 7: snapshots, axe, tab order, focus, widths 320 to 1440, light and dark and reduced motion run in the same harness; the first browser run creates the snapshots and the owner commits them (offen). The real portfolio content of the landing page is offen.
- Screen reader pass (for example NVDA with Firefox, VoiceOver with Safari): offen, needs a test person.
- The metadata of the templates in `meta/`, generated docs and AI context: offen (see above).
