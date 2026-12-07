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
  <b>Поле телефона Momo UI: номер с выбором страны, формат при вводе, значение в E.164.</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

Пакет тянет `libphonenumber-js`, поэтому живёт отдельно от кита: приложение без телефонов его не грузит.

## Установка

```bash
pnpm add @momo-framework/phone
```

В Nuxt добавьте модуль рядом с `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/phone/nuxt'],
})
```

`phoneExample(country)` даёт пример номера страны, `formatPhone(e164, home = 'AM')` показывает сохранённый номер: внутри страны в национальном виде, иначе в международном.

## Storybook

Каждый компонент со всеми вариантами есть в [Storybook](https://momo-framework.github.io/ui-phone/). [Storybook кита](https://momo-framework.github.io/ui/) тоже показывает его в боковой панели.

## Разработка

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` запускает unit-тесты и каждую историю в Chromium с проверкой доступности и падает, если покрытие ниже 100%.

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
