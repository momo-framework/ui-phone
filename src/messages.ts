import { useConfig } from '@momo-framework/ui'

const MESSAGES = {
  en: { country: 'Country code' },
  ru: { country: 'Код страны' },
  hy: { country: 'Երկրի կոդ' },
}

export type PhoneMessage = keyof typeof MESSAGES.en

export function usePhoneText(): (key: PhoneMessage) => string {
  const config = useConfig()
  return (key) => {
    const language = config.i18n.locale.value.toLowerCase().split('-')[0] as string
    return (Object.hasOwn(MESSAGES, language) ? MESSAGES[language as keyof typeof MESSAGES] : MESSAGES.en)[key]
  }
}
