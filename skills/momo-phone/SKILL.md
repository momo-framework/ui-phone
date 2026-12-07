---
name: momo-phone
description: Phone input of Momo UI, package @momo-framework/phone (MPhoneInput, formatPhone, phoneExample). Use when a form asks for a phone number or a screen shows a stored one, in a project where @momo-framework/phone is installed, instead of a plain text input or another phone library.
---

# @momo-framework/phone

A phone number with a country picker, formatted as typed, given to the app as E.164. Numbers are checked by `libphonenumber-js`, which this package brings so the kit does not.

## Rules

1. **The value is E.164 or `null`.** `v-model` is `+37491204118` once the number is valid for its country, `null` before. Store and send that string, never the text in the field.
2. **The field sits in `MField`** like any control of the kit: the label, the hint and the error come from the field.
3. **Do not filter or format the input yourself.** The field refuses letters, keeps the caret on the same digit while it regroups, takes a pasted `+…` or `00…` number and switches the country.
4. **The placeholder is a reserved example of the country.** Do not pass an invented number.
5. **An incomplete number** turns the field invalid after it is left. `v-model:valid` tells the form the same, so a submit can wait for it.
6. **Show a stored number with `formatPhone`**, national at home and international otherwise. Do not print the E.164 string.

## Setup

```ts
import MomoPhone from '@momo-framework/phone'
import '@momo-framework/phone/styles.css'

app.use(MomoPhone)
```

In Nuxt add `@momo-framework/phone/nuxt` to `modules` next to `@momo-framework/nuxt`.

## Components

{{components}}

## Functions

{{functions}}
