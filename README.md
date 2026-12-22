<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/phone
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-phone/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-phone/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Phone input of Momo UI: a number with a country picker, formatted as typed, given as E.164.</b>
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

It brings `libphonenumber-js`, so it lives apart from the kit: an app without phone numbers does not load it.

## Install

```bash
pnpm add @momo-framework/phone
```

The package needs `@momo-framework/ui` and Vue 3.5. In Nuxt add its module next to `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/phone/nuxt'],
})
```

Without Nuxt:

```ts
import MomoPhone from '@momo-framework/phone'
import '@momo-framework/phone/styles.css'

app.use(MomoPhone)
```

## Use

```vue
<MField label="Phone" required>
  <MPhoneInput v-model="phone" v-model:valid="phoneValid" />
</MField>
```

- `v-model` is `+37491204118` once the number is valid for its country, `null` before. `v-model:valid` turns `true` at the same moment.
- Letters and other signs are refused as they are typed and dropped from a paste. The caret stays after the same digit while the number regroups.
- An incomplete number marks the field with `aria-invalid` after the field is left.
- `defaultCountry` (default `AM`), `countries` to allow, `exclude` to remove. A pasted `+…` or `00…` number switches the country.
- The placeholder is a reserved example of the picked country; do not pass an invented number.
- `phoneExample(country)` gives that example, `formatPhone(e164, home = 'AM')` shows a stored number: national at home, international otherwise.

## Skill for AI agents

The package ships the skill `momo-phone` in `dist/skills/momo-phone`. The installer of the kit copies it into `.claude/skills` with the skill of the kit:

```bash
pnpm exec momo-ui-skills
```

The note of `PhoneInput` is `src/components/PhoneInput.md`, the build adds the API from the code. The rules are in [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Storybook

Every component with its variants is in the [Storybook](https://momo-framework.github.io/ui-phone/). The [Storybook of the kit](https://momo-framework.github.io/ui/) shows it in the sidebar too.

## Development

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` runs the unit tests and every story in Chromium with an accessibility check, and fails below 100% coverage. `pnpm build` ends with `momo-ui-skills build`, which stops when a component has no note.

## Status

Version 0.3.0, maintained. Works with `@momo-framework/ui` 0.21 and 0.22, the Nuxt module needs `@momo-framework/nuxt` 0.12.

## License

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
