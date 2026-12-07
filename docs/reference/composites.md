# RJ. Design System 2.3.0: composite reference

<!-- Generated from meta/*.json by scripts/build.mjs, do not edit by hand. -->

## required-mark

- Kind: composite
- Source: src/composites.js, export createRequiredMark
- Since: 2.1.0
- Purpose: Marks a field or group as required: a visible asterisk plus a visually hidden word for screen readers.
- Accessibility: role none (inline span); name hidden text "(required)"; the asterisk is aria-hidden; keyboard not focusable, no keyboard interaction
- States: default
- Do:
  - Append it to a label or legend, or let createForm and createFieldGroup add it with required: true.
- Don't:
  - Do not rely on the asterisk alone; the hidden word carries the meaning for assistive technology.
- UX writing: Mark required fields, not optional ones; the hidden word stays "(required)".

## field-group

- Kind: composite
- Source: src/composites.js, export createFieldGroup
- Since: 2.1.0
- Purpose: Groups related controls such as radios in a fieldset with a legend, optional help text and a required mark.
- Accessibility: role group (native fieldset); name the legend text; keyboard Tab moves through the controls inside in document order; the group adds no keys
- States: default
- Do:
  - Use it for radios and checkboxes that answer one question.
  - Give the legend as a short question or noun.
- Don't:
  - Do not use it for a single control; use a field with a label.
  - Do not leave the legend empty.
- UX writing: Write the legend as a short noun phrase or question without a trailing colon; help text is one sentence.

## error-summary

- Kind: composite
- Source: src/composites.js, export createErrorSummary
- Since: 2.1.0
- Purpose: Lists all form errors at the top of a form; each entry is a link that moves focus to the field.
- Accessibility: role alert; name the title text; keyboard Tab reaches each link; Enter on a link focuses the field with the error
- States: default, focus, error, empty
- Do:
  - Show it above the form and list every error once.
  - Start each message with the field label.
- Don't:
  - Do not hide errors that are only visible on the fields.
  - Do not use it for a single inline hint; use an inline message.
- UX writing: Say what is wrong and how to fix it in plain words, without blame and without codes.

## form

- Kind: composite
- Source: src/composites.js, export createForm
- Since: 2.1.0
- Purpose: Validates fields with rules on submit, shows the error summary, focuses the first invalid field and reports the values.
- Accessibility: role form (native form element); name set through the id and a visible heading of the page; keyboard Tab moves through fields; Enter in a field submits; after a failed submit focus is on the first invalid field
- States: default, focus, error, success
- Do:
  - Use rules from validation.js and required: true for required fields.
  - Keep the submit label a verb.
- Don't:
  - Do not rely on browser validation; the form is novalidate.
  - Do not clear user input after an error.
- UX writing: Label buttons with a verb ("Save", "Send"); error texts explain the fix.

## dialog

- Kind: composite
- Source: src/composites.js, export createDialog
- Since: 2.1.0
- Purpose: Modal dialog with title, content, optional actions and a close button; traps focus and returns it on close.
- Accessibility: role dialog (or alertdialog); name the title text through aria-labelledby; keyboard Escape closes; Tab and Shift+Tab cycle inside; focus moves in on open and back to the trigger on close
- States: default, focus, disabled, error
- Do:
  - Give it a short title and a clear way out.
  - Set initialFocus on the safest control when an action is destructive.
- Don't:
  - Do not stack dialogs.
  - Do not use it for messages that need no decision; use a toast or inline message.
- UX writing: The title names the task; the close button is labelled "Close" unless a clearer word exists.

## confirm-dialog

- Kind: composite
- Source: src/composites.js, export createConfirmDialog
- Since: 2.1.0
- Purpose: Asks for a decision before an action: an alertdialog with a message, a cancel button and a confirm button.
- Accessibility: role alertdialog; name the title text through aria-labelledby; keyboard Escape cancels; Tab and Shift+Tab cycle between the buttons; focus starts on Cancel for danger and returns to the trigger on close
- States: default, focus, disabled, error
- Do:
  - Name the action in the confirm label ("Delete project").
  - Use tone danger for deletions.
- Don't:
  - Do not use "Yes" and "No" as labels.
  - Do not ask for confirmation of harmless actions.
- UX writing: State the consequence in one sentence; button labels repeat the action verb.

## inline-message

- Kind: composite
- Source: src/composites.js, export createInlineMessage
- Since: 2.1.0
- Purpose: Shows a message in the page flow with an icon and text for success, warning, error or info.
- Accessibility: role status (success, info) or alert (warning, error); name the visible title and message text; the icon is decorative; keyboard not focusable, no keyboard interaction
- States: default, error, success
- Do:
  - Place it next to the content it explains.
  - Always give the message as text; the icon supports it.
- Don't:
  - Do not convey the tone by colour alone.
  - Do not use it for transient confirmations; use a toast.
- UX writing: One or two short sentences; say what happened and what to do next.

## toast

- Kind: composite
- Source: src/composites.js, export createToast
- Since: 2.1.0
- Purpose: Short, dismissible message that appears over the page; success and info close by themselves, warning and error stay.
- Accessibility: role status (success, info) or alert (warning, error); name the visible title and message text; the dismiss button is named by dismissLabel; keyboard Tab reaches the dismiss button; Enter or Space dismisses
- States: default, hover, focus, error, success
- Do:
  - Use it for feedback that needs no decision.
  - Keep warnings and errors until the user dismisses them.
- Don't:
  - Do not put required actions or long text in a toast.
  - Do not shorten the duration of success messages below reading time.
- UX writing: One short sentence in the past tense for success ("Project saved"); errors say what to do.

## card

- Kind: composite
- Source: src/composites.js, export createCard
- Since: 2.1.0
- Purpose: Groups related content under a heading in an article, with an optional body and footer.
- Accessibility: role article; name the heading text inside the card; keyboard not focusable, no keyboard interaction; Tab moves through the controls inside in document order
- States: default
- Do:
  - Choose the heading level that fits the page outline.
  - Put actions in the footer.
- Don't:
  - Do not nest cards.
  - Do not make the whole card a click target; put a button or link inside.
- UX writing: The title is a short noun phrase; footer buttons start with a verb.

## empty-state

- Kind: composite
- Source: src/composites.js, export createEmptyState
- Since: 2.1.0
- Purpose: Tells the user that there is nothing to show yet, with an optional text and one action.
- Accessibility: role none (plain container, no live region); name the visible title and text; keyboard not focusable itself; Tab reaches the action if one is given
- States: default, empty
- Do:
  - Say what is missing and offer the next step as the action.
  - Use it where a list or table would be.
- Don't:
  - Do not use it for errors; use an error state.
  - Do not add more than one action.
- UX writing: The title names what is empty ("No projects yet"); the text says how to start; the action label starts with a verb.

## error-state

- Kind: composite
- Source: src/composites.js, export createErrorState
- Since: 2.1.0
- Purpose: Tells the user that content could not be loaded and, with onRetry, offers a retry button.
- Accessibility: role alert; name the visible title and text; keyboard Tab reaches the retry button when present; Enter or Space retries
- States: default, focus, error
- Do:
  - Say what failed and what the user can do.
  - Offer onRetry when trying again can help.
- Don't:
  - Do not show technical codes or stack traces.
  - Do not use it for form errors; use an error summary or inline message.
- UX writing: Plain words without blame; the retry label stays a verb ("Try again").

## menu

- Kind: composite
- Source: src/composites.js, export createMenu
- Since: 2.1.0
- Purpose: Menu button that opens a list of actions; arrow keys move between items and Escape returns focus to the button.
- Accessibility: role menu with menuitem, opened by a button; name the label text on the trigger and on the list; keyboard ArrowDown and ArrowUp on the button open the menu; inside, ArrowDown and ArrowUp move between enabled items and wrap; Home and End jump to the first or last item; Escape closes and returns focus to the button; Tab closes; a click outside closes
- States: default, focus, active, disabled
- Do:
  - Use it for a short list of actions on one object.
  - Disable items that do not apply instead of removing them.
- Don't:
  - Do not use it for navigation between pages; use links.
  - Do not put long text or form controls inside the menu.
- UX writing: The label names the object or says "Actions"; each item starts with a verb.

## skeleton

- Kind: composite
- Source: src/composites.js, export createSkeleton
- Since: 2.1.0
- Purpose: Loading placeholder with calm pulsing lines and a hidden text for screen readers.
- Accessibility: role status; name the hidden label text, default "Loading …"; the lines are aria-hidden; keyboard not focusable, no keyboard interaction
- States: default, loading
- Do:
  - Use about as many lines as the content will have.
  - Remove it as soon as the content, an empty state or an error state is ready.
- Don't:
  - Do not leave it on screen without an end.
  - Do not rely on the animation alone; the hidden text carries the meaning.
- UX writing: A custom label says what is loading ("Loading projects …").

## table

- Kind: composite
- Source: src/composites.js, export createTable
- Since: 2.1.0
- Purpose: Data table with a caption, optional sortable columns and an empty row; below 768 px each row turns into a card.
- Accessibility: role table (native table element); name the caption text; keyboard Tab reaches each sortable header button; Enter or Space sorts; the table adds no other keys
- States: default, focus, active, empty
- Do:
  - Mark only columns that make sense to sort as sortable.
  - Give every table a caption that names its content.
- Don't:
  - Do not use a table for page layout.
  - Do not leave out the caption.
- UX writing: Column labels are short nouns; the empty text says what is missing and, if possible, what to do.

## tabs

- Kind: composite
- Source: src/composites.js, export createTabs
- Since: 2.1.0
- Purpose: Switches between panels of related content with a tab list; the selected tab activates automatically.
- Accessibility: role tablist with tab and tabpanel; name the label text on the tablist; each tab is named by its label; keyboard ArrowRight and ArrowLeft move to the next or previous tab and wrap around; Home and End jump to the first or last tab; Tab moves from the active tab into its panel
- States: default, focus, active
- Do:
  - Use it for panels that are peers of each other.
  - Keep the tab labels short and unique.
- Don't:
  - Do not use tabs for steps that must happen in order.
  - Do not hide content that every user needs behind a tab.
- UX writing: Tab labels are one or two words, nouns; the list label says what the tabs are about.

## toaster

- Kind: composite
- Source: src/composites.js, export createToaster
- Since: 2.1.0
- Purpose: Fixed area that collects toasts as a named region; it shows, clears and destroys the toasts it owns.
- Accessibility: role region; name the label text, default "Messages"; each toast carries its own role; keyboard The region adds no keys; Tab reaches the dismiss button of each toast, Enter or Space dismisses
- States: default, error, empty, success
- Do:
  - Create one toaster per page and call show() for each message.
  - Give the region a label that fits the page language.
- Don't:
  - Do not create several toasters on one page.
  - Do not append toast elements by hand; use show() so they are cleaned up.
- UX writing: Keep the label a short noun such as "Messages"; the toasts carry the actual wording.
