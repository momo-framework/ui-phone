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

Пакету нужны `@momo-framework/ui` и Vue 3.5. В Nuxt добавьте его модуль рядом с `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/phone/nuxt'],
})
```

Без Nuxt:

```ts
import MomoPhone from '@momo-framework/phone'
import '@momo-framework/phone/styles.css'

app.use(MomoPhone)
```

## Использование

```vue
<MField label="Phone" required>
  <MPhoneInput v-model="phone" v-model:valid="phoneValid" />
</MField>
```

- `v-model` равен `+37491204118`, когда номер правильный для своей страны, и `null` до этого. `v-model:valid` становится `true` в тот же момент.
- Буквы и другие знаки не вводятся, а из вставки выбрасываются. Каретка остаётся после той же цифры, когда номер перегруппировывается.
- Неполный номер помечает поле `aria-invalid` после ухода из поля.
- `defaultCountry` (по умолчанию `AM`), `countries` разрешает страны, `exclude` убирает. Вставленный номер с `+…` или `00…` переключает страну.
- Плейсхолдер это зарезервированный пример номера выбранной страны; не передавайте выдуманный номер.
- `phoneExample(country)` даёт этот пример, `formatPhone(e164, home = 'AM')` показывает сохранённый номер: внутри страны в национальном виде, иначе в международном.

## Скилл для ИИ-агентов

Пакет поставляет скилл `momo-phone` в `dist/skills/momo-phone`. Установщик кита копирует его в `.claude/skills` вместе со скиллом кита:

```bash
pnpm exec momo-ui-skills
```

Заметка `PhoneInput` лежит в `src/components/PhoneInput.md`, сборка добавляет API из кода. Правила в [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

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

`pnpm test` запускает unit-тесты и каждую историю в Chromium с проверкой доступности и падает, если покрытие ниже 100%. `pnpm build` заканчивается командой `momo-ui-skills build`, которая останавливается, если у компонента нет заметки.

## Статус

Версия 0.3.0, поддерживается. Работает с `@momo-framework/ui` 0.21 и 0.22, модулю Nuxt нужен `@momo-framework/nuxt` 0.12.

## Лицензия

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
