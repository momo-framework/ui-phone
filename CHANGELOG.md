# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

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
