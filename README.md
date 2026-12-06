# @anidzen/momo-phone

Phone input of Momo UI: a number with a country picker, formatted as typed, given as E.164. It brings `libphonenumber-js`, so it lives apart from the kit: an app without phone numbers does not load it.

## Install

```bash
pnpm add @anidzen/momo-phone
```

The package needs `@anidzen/momo-ui` and Vue 3.5. In Nuxt add its module next to `@anidzen/momo-nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@anidzen/momo-nuxt', '@anidzen/momo-phone/nuxt'],
})
```

Without Nuxt:

```ts
import MomoPhone from '@anidzen/momo-phone'
import '@anidzen/momo-phone/styles.css'

app.use(MomoPhone)
```

## Use

```vue
<MField label="Phone">
  <MPhoneInput v-model="phone" />
</MField>
```

- `v-model` is `+37491204118` once the number is possible, `null` before.
- `defaultCountry` (default `AM`), `countries` to allow, `exclude` to remove. A pasted `+…` or `00…` number switches the country.
- The placeholder is a reserved example of the picked country; do not pass an invented number.
- `phoneExample(country)` gives that example, `formatPhone(e164, home = 'AM')` shows a stored number: national at home, international otherwise.

## License

AGPL-3.0-or-later
