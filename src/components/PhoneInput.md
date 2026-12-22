A phone number with a country picker, formatted as typed, E.164 in `v-model`.

- Use it for every phone number in a form. A field that is not a phone, such as an extension or a code, is `MInput`.
- `defaultCountry` is `AM`. `countries` limits the list, `exclude` removes from it. The default country goes first, the rest by name in the language of the kit.
- `v-model` is `null` until the number is valid. `v-model:valid` is `true` from the same moment.
- A started number that is not valid is an error of the `MField` around it, and `MForm` does not submit until it is completed or cleared. An empty field is fine without `required`. Outside a field it gets `aria-invalid` and `data-invalid` after it is left.
- A pasted number stays as it is: one with too many digits is marked, not cut. A number that starts with `+` or `00` moves the picker to its country; a country outside `countries` is shown and marked, and `v-model` stays `null`.
- When `countries` or `exclude` change, a filled number stays with its country. If that country has left the list, `v-model:valid` becomes `false`, the value is not changed. With no country left the field is disabled and says so.
- `size`, `disabled`, `required` and `invalid` come from `MField` when the field sits in one.

```vue
<MField :label="t('phone')" required>
  <MPhoneInput v-model="patient.phone" v-model:valid="phoneValid" :countries="['AM', 'GE', 'RU']" />
</MField>
```
