# RJ. Design System 2.1.0: AI context

<!-- Generated from meta/*.json by scripts/build.mjs, do not edit by hand. -->

One rule file per area. Read this index first, then only the file you need.

- [tokens.md](tokens.md): 5 items
  - color-dark: Default dark theme colours: surfaces, text, borders, accent, status colours and chart colours.
  - color-light: Light theme colours with the same names as the dark theme, following the website palette.
  - foundation-space: Spacing scale from 4px to 48px for padding, gaps and margins.
  - foundation-breakpoint: Viewport widths from 320px to 1440px for responsive layouts.
  - foundation-duration: Motion durations from fast to stage.
- [composites.md](composites.md): 16 items
  - required-mark: Marks a field or group as required: a visible asterisk plus a visually hidden word for screen readers.
  - field-group: Groups related controls such as radios in a fieldset with a legend, optional help text and a required mark.
  - error-summary: Lists all form errors at the top of a form; each entry is a link that moves focus to the field.
  - form: Validates fields with rules on submit, shows the error summary, focuses the first invalid field and reports the values.
  - dialog: Modal dialog with title, content, optional actions and a close button; traps focus and returns it on close.
  - confirm-dialog: Asks for a decision before an action: an alertdialog with a message, a cancel button and a confirm button.
  - inline-message: Shows a message in the page flow with an icon and text for success, warning, error or info.
  - toast: Short, dismissible message that appears over the page; success and info close by themselves, warning and error stay.
  - card: Groups related content under a heading in an article, with an optional body and footer.
  - empty-state: Tells the user that there is nothing to show yet, with an optional text and one action.
  - error-state: Tells the user that content could not be loaded and, with onRetry, offers a retry button.
  - menu: Menu button that opens a list of actions; arrow keys move between items and Escape returns focus to the button.
  - skeleton: Loading placeholder with calm pulsing lines and a hidden text for screen readers.
  - table: Data table with a caption, optional sortable columns and an empty row; below 768 px each row turns into a card.
  - tabs: Switches between panels of related content with a tab list; the selected tab activates automatically.
  - toaster: Fixed area that collects toasts as a named region; it shows, clears and destroys the toasts it owns.
