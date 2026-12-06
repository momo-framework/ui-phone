# @anidzen/momo-phone

Поле телефона Momo UI: номер с выбором страны, формат при вводе, значение в E.164. Пакет тянет `libphonenumber-js`, поэтому живёт отдельно от кита: приложение без телефонов его не грузит.

## Установка

```bash
pnpm add @anidzen/momo-phone
```

В Nuxt добавьте модуль рядом с `@anidzen/momo-nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@anidzen/momo-nuxt', '@anidzen/momo-phone/nuxt'],
})
```

`phoneExample(country)` даёт пример номера страны, `formatPhone(e164, home = 'AM')` показывает сохранённый номер: внутри страны в национальном виде, иначе в международном.
