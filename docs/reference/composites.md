# RJ. Design System 2.1.0: composite reference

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
