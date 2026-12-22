import { useConfig } from '@momo-framework/ui'

const MESSAGES = {
  en: { country: 'Country code', incomplete: 'Enter the whole phone number', long: 'The number has too many digits', foreign: 'Numbers of this country are not accepted', none: 'No countries to choose from' },
  ru: { country: 'Код страны', incomplete: 'Введите номер телефона целиком', long: 'В номере слишком много цифр', foreign: 'Номера этой страны не принимаются', none: 'Нет доступных стран' },
  hy: { country: 'Երկրի կոդ', incomplete: 'Մուտքագրեք հեռախոսահամարն ամբողջությամբ', long: 'Համարում չափազանց շատ թվանշան կա', foreign: 'Այս երկրի համարները չեն ընդունվում', none: 'Հասանելի երկրներ չկան' },
}

export type PhoneMessage = keyof typeof MESSAGES.en

export function usePhoneText(): (key: PhoneMessage) => string {
  const config = useConfig()
  return (key) => {
    const language = config.i18n.locale.value.toLowerCase().split('-')[0] as string
    return (Object.hasOwn(MESSAGES, language) ? MESSAGES[language as keyof typeof MESSAGES] : MESSAGES.en)[key]
  }
}
