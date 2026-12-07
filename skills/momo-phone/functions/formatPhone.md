Shows a stored E.164 number: national form in the home country, international form elsewhere.

- `home` is `AM` by default. A value it cannot parse comes back unchanged, an empty value becomes `''`.

```ts
formatPhone('+37491204118') // '091 204118'
formatPhone('+12015550123') // '+1 201 555 0123'
```
