import { parsePhoneNumberFromString } from 'libphonenumber-js/min'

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
