A phone number with a country picker, formatted as typed, E.164 in `v-model`.

- Use it for every phone number in a form. A field that is not a phone, such as an extension or a code, is `MInput`.
- `defaultCountry` is `AM`. `countries` limits the list, `exclude` removes from it. The default country goes first, the rest by name in the language of the kit.
- `v-model` is `null` until the number is valid. `v-model:valid` is `true` from the same moment.
- After the field is left with an incomplete number it gets `aria-invalid` and `data-invalid`, so the app needs no rule of its own for the format. `required` on `MField` still decides whether an empty field is an error.
- `size`, `disabled`, `required` and `invalid` come from `MField` when the field sits in one.

```vue
<MField :label="t('phone')" required>
  <MPhoneInput v-model="patient.phone" v-model:valid="phoneValid" :countries="['AM', 'GE', 'RU']" />
</MField>
```
