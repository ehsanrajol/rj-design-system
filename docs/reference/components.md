# RJ. Design System 2.3.0: component reference

<!-- Generated from meta/*.json by scripts/build.mjs, do not edit by hand. -->

## avatar

- Kind: component
- Source: src/components.js, export createAvatar
- Since: 1.3.0
- Purpose: Shows a person as an image, or as up to two initials when there is no image.
- Accessibility: role img; name the name as alt text or aria-label; keyboard not focusable, no keyboard interaction
- States: default, empty
- Do:
  - Always pass the full name, also when an image is shown.
  - Pass src only for a real image address.
- Don't:
  - Do not pass an empty src; the config is rejected with a TypeError.
  - Do not use it as a button.
- UX writing: The name is the person's full name as written elsewhere in the product.

## badge

- Kind: component
- Source: src/components.js, export createBadge
- Since: 1.3.0
- Purpose: Small label that marks a count or a category, with a neutral tone and four status tones.
- Accessibility: role none (inline span); name the label text; keyboard not focusable, no keyboard interaction
- States: default, error, success
- Do:
  - Keep the label to one or two words or a number.
  - Pick the tone by meaning, not by decoration.
- Don't:
  - Do not use a badge as a button.
  - Do not rely on the tone colour alone; the label must carry the meaning.
- UX writing: The label is a noun or a number, for example "New" or "3".

## button

- Kind: component
- Source: src/components.js, export createButton
- Since: 1.3.0
- Purpose: Button for an action, with four variants, three sizes and a loading state that keeps focus on the button.
- Accessibility: role button (native button element); name the label text; keyboard Tab focuses the button; Enter and Space trigger a click; while loading the button stays focusable but ignores clicks
- States: default, focus, disabled, loading
- Do:
  - Use one primary button per view for the main action.
  - Use setLoading(true) while an action runs instead of disabling the button.
- Don't:
  - Do not use the danger variant for actions that can be undone.
  - Do not pass an empty label; the config is rejected with a TypeError.
- UX writing: Start the label with a verb that names the result, for example "Save" or "Delete entry".

## choice

- Kind: component
- Source: src/components.js, export createChoice
- Since: 1.3.0
- Purpose: Checkbox or radio button with label, optional help text and error message.
- Accessibility: role checkbox or radio by kind (native input); name the label text through the label element; keyboard Space toggles a checkbox; arrow keys move within a radio group of the same name
- States: default, focus, active, disabled, error
- Do:
  - Use checkbox for independent options and radio for exactly one answer.
  - Put radios in a fieldset with a legend, for example with createFieldGroup.
- Don't:
  - Do not create a radio without a name; the config is rejected with a TypeError.
  - Do not use a checkbox for an action that applies at once; use createSwitch.
- UX writing: The label states the option in positive words, for example "Send me the summary".

## divider

- Kind: component
- Source: src/components.js, export createDivider
- Since: 1.3.0
- Purpose: Thin line that separates content, horizontal or vertical.
- Accessibility: role separator (hr, or role separator when vertical); name none; a separator has no name; keyboard not focusable, no keyboard interaction
- States: default
- Do:
  - Use it between groups that are related but separate.
  - Give a vertical divider a parent with a height.
- Don't:
  - Do not use it for spacing; use the space tokens.
  - Do not stack dividers.
- UX writing: A divider has no text.

## field

- Kind: component
- Source: src/components.js, export createField
- Since: 1.3.0
- Purpose: Form field with label, optional help text and error message around an input, textarea or select.
- Accessibility: role textbox, combobox or listbox by the native control; name the label text through the label element; keyboard Tab focuses the control; the native keys of input, textarea and select apply
- States: default, focus, disabled, error
- Do:
  - Give every field a visible label.
  - Use help for the format and setError for what went wrong.
- Don't:
  - Do not use the placeholder instead of a label.
  - Do not reuse an id; the label, help and error ids derive from it.
- UX writing: Labels are short nouns; an error says what is wrong and how to fix it.

## icon-button

- Kind: component
- Source: src/components.js, export createIconButton
- Since: 1.3.0
- Purpose: Button that shows only an icon; the required label becomes its accessible name.
- Accessibility: role button (native button element); name the label text as aria-label; the icon alone has no name; keyboard Tab focuses the button; Enter and Space trigger a click
- States: default, focus, disabled
- Do:
  - Use it where the icon is well known and space is short.
  - Name the action in the label, not the icon.
- Don't:
  - Do not leave the label out; the config is rejected with a TypeError.
  - Do not use an icon that is not in icons.js.
- UX writing: The label is a short verb phrase for the action, for example "Close" or "Delete entry".

## link

- Kind: component
- Source: src/components.js, export createLink
- Since: 1.3.0
- Purpose: Text link; an external link opens in a new window and tells screen readers so.
- Accessibility: role link (native anchor element); name the label text, plus the hidden new-window hint when external; keyboard Tab focuses the link; Enter follows it
- States: default, focus
- Do:
  - Use a link to go somewhere and a button to do something.
  - Set external: true for every link to another site.
- Don't:
  - Do not use a link for an action; use createButton.
  - Do not write "click here" as the label.
- UX writing: The label says where the link goes and makes sense out of context.

## spinner

- Kind: component
- Source: src/components.js, export createSpinner
- Since: 1.3.0
- Purpose: Shows that something is loading; decorative without a label, a status announcement with one.
- Accessibility: role status when a label is set; none and aria-hidden without a label; name the label text as aria-label; keyboard not focusable, no keyboard interaction
- States: default, loading
- Do:
  - Pass a label when the spinner is the only sign that content is loading.
  - Leave the label out when a visible text already says what is loading.
- Don't:
  - Do not pass an empty label; the config is rejected with a TypeError.
  - Do not use it for progress with a known end.
- UX writing: The label names what is loading in a short phrase, for example "Loading entries".

## status

- Kind: component
- Source: src/components.js, export createStatus
- Since: 1.3.0
- Purpose: Shows a state as a marker plus text, never by colour alone.
- Accessibility: role none (inline span); name the label text; the marker is aria-hidden; keyboard not focusable, no keyboard interaction
- States: default, error, success
- Do:
  - Write the state in the label, so the marker is only a visual help.
  - Use it for the state of a thing, for example in a table row.
- Don't:
  - Do not use the neutral tone; it does not exist here, use createBadge.
  - Do not use it for a message that needs attention; use an inline message.
- UX writing: The label states the state in one or two words, for example "Saved" or "Failed".

## switch

- Kind: component
- Source: src/components.js, export createSwitch
- Since: 1.3.0
- Purpose: On and off switch for a setting that applies at once.
- Accessibility: role switch; name the label text; keyboard Tab focuses the switch; Enter and Space toggle it
- States: default, focus, active, disabled
- Do:
  - Use it for a setting whose change takes effect immediately.
  - Keep the label the same for both states.
- Don't:
  - Do not use a switch in a form that needs a submit; use createChoice.
  - Do not change the label when the state changes.
- UX writing: The label names the setting, not the action, for example "Email notifications".

## tooltip

- Kind: component
- Source: src/components.js, export createTooltip
- Since: 1.3.0
- Purpose: Short description of a control that shows on focus and hover, stays open while hovered and closes with Escape.
- Accessibility: role tooltip on the tip; the target keeps its own role; name none; the tooltip describes the target through aria-describedby and does not name it; keyboard Tab to the target shows the tip; Escape hides it
- States: default, hover, focus
- Do:
  - Use it for a short extra hint on a control that already has a name.
  - Pass a target that can take focus.
- Don't:
  - Do not put the only name of a control in a tooltip.
  - Do not put interactive content or long text in the tip.
- UX writing: The text is one short sentence or phrase that adds information the label does not have.
