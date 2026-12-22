import { getExampleNumber } from 'libphonenumber-js/min'
import type { CountryCode } from 'libphonenumber-js/min'
import examples from 'libphonenumber-js/mobile/examples'

export function phoneExample(country: string): string | null {
  return getExampleNumber(country as CountryCode, examples)?.formatNational() ?? null
}
