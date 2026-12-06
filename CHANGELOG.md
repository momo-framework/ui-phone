# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.1.0] - 2026-12-04

### Added

- `PhoneInput` moved here from `@anidzen/momo-ui` 0.15 with `libphonenumber-js`, so the kit no longer loads it in every app.
- `phoneExample(country)` and `formatPhone(e164, home)`.
- `@anidzen/momo-phone/nuxt`: the Nuxt module; it needs `@anidzen/momo-nuxt` and registers the input with the prefix of the kit and its styles.
