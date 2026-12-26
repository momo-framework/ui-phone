# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.3.1] - 2026-12-26

### Fixed

- A whole number that a keyboard suggestion inserts at once, such as `+7 912 345-67-89`, stays in the field. It used to be refused as a typed letter.
- `+` typed by hand stays in front of the digits. The caret used to jump before it, so `+7` became `7+`.
- The number is not cut on a narrow screen: the country takes only the width of its code, and the number moves to its own line when less than 10.5rem is left for it.

## [0.3.0] - 2026-12-22

### Changed

- The Nuxt module needs `@momo-framework/nuxt` 0.12 and shares its base with the other packages of the kit. `@nuxt/kit` is no longer installed with the package, so an app on plain Vue gets no Nuxt.
- Works with `@momo-framework/ui` 0.21 and 0.22.
- Needs `@momo-framework/ui` 0.21: the field gives its problems to `Field`, so `Form` does not submit a started number and a reset clears it, also when the value is already `null`.
- A pasted number with too many digits stays in the field and is marked. It used to lose digits until it fitted, and could be sent as another valid number. An extra digit typed by hand is refused as before.
- `formatPhone` no longer brings the example numbers into the bundle.
- The package no longer holds source maps, so the archive is 24 KB instead of 29 KB. The sources are in the repository under the tag of the release.

### Fixed

- With `@momo-framework/ui` 0.22 a number that is still being typed is not red: the reason appears when the focus leaves the field or the form is sent.
- The list of countries has a name of its own next to the label of the field: "Phone Country code". A screen reader used to say "Phone" for both parts.
- `styles: false` of the Nuxt module leaves out the CSS of the package, and `styles: true` keeps it with `unstyled: true` of the kit. The option used to do nothing.
- A number with `+` or `00` of a country that is not accepted is no longer read as a number of the chosen country.
- `+` and the digits after it can be typed one by one.
- An empty `countries` or an `exclude` of every country disables the field with a reason instead of breaking it.
- A number whose country leaves the list keeps its digits and its code and is marked.
- A paste of 10,000 characters is read once, at most 32 digits are kept.

## [0.2.1] - 2026-12-08

### Changed

- Works with `@momo-framework/ui` 0.20: the peer range takes `^0.20.0` too.
- The logo in the READMEs is the mark of Momo again, `png/mark/momo-mark-480.png` from `momo-framework/design-assets`.

### Fixed

- Storybook opens the stories on the colours of the preset again: Primary and Surface start on `default` and switch the colours of the components. `noir` and `neutral` stay in the sidebar, the toolbar and the docs pages of Storybook.

## [0.2.0] - 2026-12-07

### Added

- `v-model:valid` on `PhoneInput`: `true` once the number is valid for its country.
- The skill `momo-phone` for AI agents in `dist/skills/momo-phone`, installed by `momo-ui-skills` of the kit. The note of the component is `src/components/PhoneInput.md`.

### Changed

- `v-model` gets a number once it is valid for its country, not once it has a possible length: `+374 00 000000` stays `null`.
- An incomplete number marks the field with `aria-invalid` and `data-invalid` after the field is left.
- Storybook opens on neutral greys and a black primary colour, shows the drawn logo of Momo, and the Language switch translates Storybook itself into Russian.
- Works with `@momo-framework/ui` 0.19.

### Fixed

- Letters and other signs could be typed into the field: the field kept them on screen when the digits did not change. They are refused as they are typed and dropped from a paste, and the caret stays after the same digit while the number regroups.

## [0.1.2] - 2026-12-07

### Added

- Storybook with every component and its variants at https://momo-framework.github.io/ui-phone/, also shown in the Storybook of the kit. `pnpm test` runs each story in Chromium with an accessibility check.

### Changed

- Works with `@momo-framework/ui` 0.18.

## [0.1.1] - 2026-12-06

### Changed

- Works with `@momo-framework/ui` 0.17.
- `SECURITY.md`: how to report a vulnerability privately on GitHub.

## [0.1.0] - 2026-12-04

### Added

- `PhoneInput` moved here from `@momo-framework/ui` 0.15 with `libphonenumber-js`, so the kit no longer loads it in every app.
- `phoneExample(country)` and `formatPhone(e164, home)`.
- `@momo-framework/phone/nuxt`: the Nuxt module; it needs `@momo-framework/nuxt` and registers the input with the prefix of the kit and its styles.
