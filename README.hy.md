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
  <b>Momo UI-ի հեռախոսի դաշտ՝ համար երկրի ընտրությամբ, ձևաչափվում է մուտքագրելիս, արժեքը E.164 է։</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

Փաթեթը բերում է `libphonenumber-js`, ուստի կիտից առանձին է՝ առանց հեռախոսների հավելվածը այն չի բեռնում։

## Տեղադրում

```bash
pnpm add @momo-framework/phone
```

Փաթեթին պետք են `@momo-framework/ui`-ը և Vue 3.5-ը։ Nuxt-ում ավելացրեք նրա մոդուլը `@momo-framework/nuxt`-ի կողքին՝

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/phone/nuxt'],
})
```

Առանց Nuxt-ի՝

```ts
import MomoPhone from '@momo-framework/phone'
import '@momo-framework/phone/styles.css'

app.use(MomoPhone)
```

## Օգտագործում

```vue
<MField label="Phone" required>
  <MPhoneInput v-model="phone" v-model:valid="phoneValid" />
</MField>
```

- `v-model`-ը `+37491204118` է, երբ համարը ճիշտ է իր երկրի համար, և `null` մինչ այդ։ `v-model:valid`-ը նույն պահին դառնում է `true`։
- Տառերը և այլ նշանները չեն մուտքագրվում, իսկ տեղադրումից հանվում են։ Կուրսորը մնում է նույն թվանշանից հետո, երբ համարը վերախմբավորվում է։
- Թերի համարը դաշտը նշում է `aria-invalid`-ով դաշտից դուրս գալուց հետո։
- `defaultCountry` (լռելյայն `AM`), `countries`-ը թույլատրում է երկրներ, `exclude`-ը հանում է։ `+…` կամ `00…` տեղադրված համարը փոխում է երկիրը։
- Placeholder-ը ընտրված երկրի պահուստային օրինակ է. մի փոխանցեք հորինված համար։
- `phoneExample(country)`-ը տալիս է այդ օրինակը, `formatPhone(e164, home = 'AM')`-ը ցույց է տալիս պահված համարը՝ երկրի ներսում ազգային տեսքով, այլապես միջազգային։

## Սքիլ ԱԲ գործակալների համար

Փաթեթում կա `momo-phone` սքիլը `dist/skills/momo-phone`-ում։ Կիտի տեղադրիչը այն պատճենում է `.claude/skills` կիտի սքիլի հետ միասին՝

```bash
pnpm exec momo-ui-skills
```

`PhoneInput`-ի նշումը `src/components/PhoneInput.md`-ն է, build-ը կոդից ավելացնում է API-ն։ Կանոնները [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md)-ում են։

## Storybook

Յուրաքանչյուր կոմպոնենտ իր բոլոր տարբերակներով [Storybook](https://momo-framework.github.io/ui-phone/)-ում է։ [Կիտի Storybook](https://momo-framework.github.io/ui/)-ը նույնպես ցույց է տալիս այն կողային վահանակում։

## Մշակում

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test`-ը գործարկում է unit թեստերը և յուրաքանչյուր պատմություն Chromium-ում՝ մատչելիության ստուգմամբ, և ձախողվում է 100%-ից ցածր ծածկույթի դեպքում։ `pnpm build`-ը ավարտվում է `momo-ui-skills build` հրամանով, որը կանգ է առնում, եթե կոմպոնենտը նշում չունի։

## Կարգավիճակ

Տարբերակ 0.3.0, սպասարկվում է։ Աշխատում է `@momo-framework/ui` 0.21-ի և 0.22-ի հետ, Nuxt մոդուլին պետք է `@momo-framework/nuxt` 0.12։

## Լիցենզիա

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
