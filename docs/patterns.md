# Use-case patterns (EHS-2368)

Seven documented patterns, each with one example page: confirm before an irreversible action, inline validation, async save, search without results, first-use hint, notification with to-do, and owner approval. They use only the existing components, composites, layout patterns and validation rules. All data is synthetic and all texts are English.

Entscheidung von EOS: The patterns live in `examples/patterns/` (plain HTML plus `patterns.js`, `patterns.css` and the shared `examples/templates/templates.css`) and are part of the package through `examples/` in `files`.

Entscheidung von EOS: The metadata entries below follow the item schema of `scripts/build.mjs` and are checked with `validateItem` in `test/patterns.test.mjs` (they are the `PATTERN_META` list in `examples/patterns/patterns.js`, kind `pattern`). Like the templates they are not part of `meta/`, because the generators know only the kinds token and composite; changing the generators (and regenerating `docs/reference/` and `ai/`) is offen, so the generated docs and the AI context do not list the 14 entries yet. This file lists all 14 (7 templates and 7 patterns) in the table below.

## All templates and patterns

| Kind | Id | Example page | Export in package.json |
| --- | --- | --- | --- |
| template | dashboard | `examples/templates/dashboard.html` | `./templates/dashboard.html` |
| template | list-detail | `examples/templates/list-detail.html` | `./templates/list-detail.html` |
| template | form | `examples/templates/form.html` | `./templates/form.html` |
| template | settings | `examples/templates/settings.html` | `./templates/settings.html` |
| template | states | `examples/templates/states.html` | `./templates/states.html` |
| template | sign-in | `examples/templates/sign-in.html` | `./templates/sign-in.html` |
| template | landing | `examples/templates/landing.html` | `./templates/landing.html` |
| pattern | confirm-irreversible | `examples/patterns/confirm-irreversible.html` | `./use-cases/confirm-irreversible.html` |
| pattern | inline-validation | `examples/patterns/inline-validation.html` | `./use-cases/inline-validation.html` |
| pattern | async-save | `examples/patterns/async-save.html` | `./use-cases/async-save.html` |
| pattern | search-no-results | `examples/patterns/search-no-results.html` | `./use-cases/search-no-results.html` |
| pattern | first-use-hint | `examples/patterns/first-use-hint.html` | `./use-cases/first-use-hint.html` |
| pattern | notification-todo | `examples/patterns/notification-todo.html` | `./use-cases/notification-todo.html` |
| pattern | owner-approval | `examples/patterns/owner-approval.html` | `./use-cases/owner-approval.html` |

Entscheidung von EOS: The export key `./patterns.js` already belongs to the brand pattern generators, so the use-case patterns use the prefix `./use-cases/`; the templates use `./templates/`. The pages load their styles and scripts with relative paths, so open them from a checkout or a served copy of the package.

Query parameters: `theme` is `light`, `dark` or `system`; `state` and `rows` work where the page says so (search: `?state=empty`, `?rows=0|1|200`; owner approval: `?state=agent`).

## confirm-irreversible

- Purpose: Ask before an action that cannot be undone; focus starts on Cancel and the action runs only after a click on the confirm button.
- Built from: `createConfirmDialog` (tone danger), `createButton`, `createInlineMessage`.
- Adapt: Change name, the dialog texts and the button labels; pass your own action. Keep tone danger and focus on Cancel.
- When to use: Use it for deleting, overwriting or anything the person cannot take back. Name the object and say that it cannot be undone.
- When not to use: Do not use it for actions that can be undone, offer Undo instead. Do not preselect the confirm button.
- States: default, focus, loading, error, success.
- Keyboard: Tab cycles inside the dialog; Escape or Cancel closes it without the action; Enter on Delete project confirms
- UX writing: The title names the action and the object; the buttons say Keep project and Delete project, never Yes and No.

If the action fails, the page shows the cause and says that nothing was changed.

## inline-validation

- Purpose: Check filled fields when they lose focus, list all errors in a summary on submit and move focus to the first error.
- Built from: `createForm`, `createField`, `createErrorSummary` (inside the form), `createInlineMessage`, `rules` from `validation.js`.
- Adapt: Change the fields, the rules from validation.js and the texts; keep the summary on top and the focus on the first invalid field.
- When to use: Use it for every form with required fields. Say what to enter and show the error next to the field.
- When not to use: Do not flag an empty required field while the person tabs through. Do not show an error without a next step.
- States: default, focus, error, success.
- Keyboard: Tab moves through the fields; Enter submits; the links in the summary move focus to the field
- UX writing: Errors say what to enter, for example Enter a valid email address.; the summary title names the goal.

The required and email messages come from `validation.js` and are still German there (a recorded decision of that module); the length message is English.

## async-save

- Purpose: Save in the background with visible progress, a success message with Undo and an error message with Try again.
- Built from: `createField`, `createButton` (loading), `createInlineMessage`.
- Adapt: Pass your own save function that returns a promise; change the field and the texts. Undo saves the earlier value again.
- When to use: Use it when saving takes time or can fail. Keep the person's text after an error and offer Undo after a successful change.
- When not to use: Do not clear the field when saving fails. Do not announce success before the save finished.
- States: default, focus, loading, error, success.
- Keyboard: Tab moves to the field, Save changes, then Undo or Try again; Enter or Space presses a button
- UX writing: Progress says Saving …; success says Saved; the error names the cause and offers Try again.

Undo restores the earlier value in the field and saves it again; if that save fails, Try again repeats the undo.

## search-no-results

- Purpose: When a search finds nothing, say so, show the count and offer the next step: Clear search.
- Built from: `createEntryList` of the templates (`createField`, `createButton`, `createEmptyState`), `createPage`, `createFooter`.
- Adapt: Change the entries, the search fields and the texts; keep the count and a way back to the full list.
- When to use: Use it for every list with a search. Say what happened and what to try next.
- When not to use: Do not show a blank list. Do not hide the way back to all entries.
- States: default, hover, focus, empty.
- Keyboard: Tab moves from the field to the entries; Enter or Space on Clear search resets the list and returns focus to the field
- UX writing: The title says No entries match your search; the hint suggests a shorter term; the button says Clear search.

## first-use-hint

- Purpose: Explain a function once, next to it, in at most two steps; the hint can be dismissed and never blocks the page.
- Built from: `createButton`, layout classes of the templates.
- Adapt: Change the steps (one or two) and the texts; let onDismiss store that the hint was seen. More than two steps are rejected.
- When to use: Use it at the place of a function that people see for the first time. Keep it to one or two steps.
- When not to use: Do not open the hint as a modal. Do not show it again after it was dismissed.
- States: default, focus.
- Keyboard: Tab reaches Next or Got it and Dismiss hint in document order; there is no focus trap
- UX writing: The step title names the function; the text says what it does in one sentence; the buttons say Next, Got it and Dismiss hint.

`createFirstUseHint` throws `TypeError: RJ FirstUseHint: config.steps must hold one or two steps, got N` for zero, three or more steps.

## notification-todo

- Purpose: A notification passes and a to-do entry stays: each new task shows a toast and adds an entry that remains until it is done.
- Built from: `createToast`, `createChoice`, `createEmptyState`, `createButton`.
- Adapt: Change the task texts and the toast texts; keep the entry in the list after the toast closes.
- When to use: Use it when something needs action later. The toast says what was added; the list keeps the work.
- When not to use: Do not rely on the toast alone for work that must be done. Do not auto-close warnings or errors.
- States: default, focus, empty, success.
- Keyboard: Tab moves through the buttons, checkboxes and the toast close button; Space toggles a checkbox
- UX writing: The toast says what was added to your to-do list; the count reads 2 open of 3 to-dos.

## owner-approval

- Purpose: Sending or publishing needs the approval of the owner first; the requester or an agent can never approve its own request.
- Built from: `createField` (textarea), `createButton`, `createInlineMessage`.
- Adapt: Change the owner, the draft and the texts; pass onSend as the app's own send function. Editing the draft withdraws the approval.
- When to use: Use it before anything leaves the system or becomes public. Show who must approve and why sending is locked.
- When not to use: Do not let the requester approve. Do not send from a disabled state through another path.
- States: default, focus, disabled, error, success.
- Keyboard: Tab moves to the field, Approve as owner and Send message; a disabled button is skipped
- UX writing: The lock says who must approve; buttons say Approve as owner and Send message.

Entscheidung von EOS: The pattern shows only the interface stance (the owner approves, an agent never approves itself). It has no real send function: `onSend(draft)` is the app's job and the example sends nothing. The API has no `approve()` method; the only path is the button, which works only when `currentUser` is the owner, and `send()` checks the approval again.

## What you can change

- Texts, titles, labels, the sample data and the rules of the forms.
- Callbacks: `action`, `save`, `onSuccess`, `onDismiss`, `onSend`. The patterns only report them; the app owns data, permissions and saving.
- The page width and the actions in the page header.

## What stays fixed

- Cancel is the first focus of the irreversible-action dialog; a failed action is shown, never hidden.
- Errors name the cause and the next step; the first invalid field gets focus.
- The first-use hint has at most two steps and is never modal.
- Sending needs the owner's approval; there is no self-approval path.
- Colours, spacing, radius and type come from tokens only; targets of at least 44 px, the visible focus ring, text next to every status colour.

## Migration note

Entscheidung von EOS: Adding the patterns and their exports is additive and a minor change without a breaking change: no existing export, function or page is changed or removed. `package.json` keeps the version 2.2.0, because the version is pinned by existing tests (components, composites, layout, app shell, English-only guard) and 1.7.0 named in the ticket is lower than the current version. The minor version bump (2.3.0 is the assumed next one, used as `since` in the metadata) is offen and belongs to the release step; nothing is published by this change.

## Open

Entscheidung von EOS: These items need a real browser run or a person; no value is invented for them and none is reported as passed.

- Harness (browser/): the pages are found by `browser/pages.mjs`, which walks `examples/**/*.html`, so all 7 patterns are registered. The results of axe (WCAG 2.2 AA), tab order, focus, widths 320 to 1440, light and dark and reduced motion are offen until the first browser run.
- Snapshots: the first browser run creates them (`npm run test:browser -- --update-snapshots`) and the owner commits them (offen).
- Content lengths in the browser (`?rows=0`, `?rows=1`, `?rows=200`, long German and English texts at 320 px): offen. The logic is covered by `test/patterns.test.mjs`.
- Screen reader pass (for example NVDA with Firefox, VoiceOver with Safari): offen, needs a test person.
- Generated docs and AI context for the 14 entries (generator for the kinds template and pattern, regenerated `docs/reference/` and `ai/`): offen.
- Minor version bump and publish: offen.
