import { getExampleNumber, parsePhoneNumberFromString } from 'libphonenumber-js/min'
import type { CountryCode } from 'libphonenumber-js/min'
import examples from 'libphonenumber-js/mobile/examples'

export function phoneExample(country: string): string | null {
  return getExampleNumber(country as CountryCode, examples)?.formatNational() ?? null
}

export function formatPhone(value: string | null | undefined, home = 'AM'): string {
  if (!value) {
    return ''
  }
  const parsed = parsePhoneNumberFromString(value)
  if (!parsed) {
    return value
  }
  return parsed.country === home ? parsed.formatNational() : parsed.formatInternational()
}
