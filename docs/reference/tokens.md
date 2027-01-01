# RJ. Design System 2.5.0: token reference

<!-- Generated from meta/*.json by scripts/build.mjs, do not edit by hand. -->

## color-dark

- Kind: token
- Source: tokens.json, path color.dark (27 tokens)
- Since: 2.1.0
- Purpose: Default dark theme colours: surfaces, text, borders, accent, status colours and chart colours.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Use the CSS variables from tokens.css.
  - Use accent-ink for accent text on dark surfaces.
- Don't:
  - Do not copy hex values into components.
  - Do not use accent as text colour on dark surfaces.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## color-light

- Kind: token
- Source: tokens.json, path color.light (27 tokens)
- Since: 2.1.0
- Purpose: Light theme colours with the same names as the dark theme, following the website palette.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Switch themes with the data-theme attribute on the root element.
  - Use the same variable names in both themes.
- Don't:
  - Do not hard-code a theme in components.
  - Do not mix light and dark values on one surface.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## foundation-space

- Kind: token
- Source: tokens.json, path foundation.space (7 tokens)
- Since: 2.1.0
- Purpose: Spacing scale from 4px to 48px for padding, gaps and margins.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Use the --space-N variables for every distance.
- Don't:
  - Do not use free pixel values between the steps.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## foundation-breakpoint

- Kind: token
- Source: tokens.json, path foundation.breakpoint (5 tokens)
- Since: 2.1.0
- Purpose: Viewport widths from 320px to 1440px for responsive layouts.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Design for 390px and 1440px first.
  - Switch a layout at 768px, 1024px and 1440px only.
- Don't:
  - Do not add breakpoints outside this list.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## foundation-grid-columns

- Kind: token
- Source: tokens.json, path foundation.grid-columns (3 tokens)
- Since: 2.5.0
- Purpose: Column grid: 4 columns on phones, 8 from 768px, 12 from 1024px.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Use the matching --grid-gap-* between the columns.
  - Align text to the left edge of a column.
- Don't:
  - Do not invent a column count per page.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## foundation-grid-gap

- Kind: token
- Source: tokens.json, path foundation.grid-gap (3 tokens)
- Since: 2.5.0
- Purpose: Gap between grid columns: 16px, from 1024px on 24px.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Use it with the --grid-columns-* tokens.
- Don't:
  - Do not use it as padding; use --space-N.
- UX writing: Token names are English and lowercase; they carry no user-facing text.

## foundation-duration

- Kind: token
- Source: tokens.json, path foundation.duration (4 tokens)
- Since: 2.1.0
- Purpose: Motion durations from fast to stage.
- Accessibility: role none; name not applicable; keyboard not applicable
- States: none
- Do:
  - Respect prefers-reduced-motion when using durations.
- Don't:
  - Do not use free millisecond values.
- UX writing: Token names are English and lowercase; they carry no user-facing text.
