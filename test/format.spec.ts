import { createApp, h } from 'vue'
import { describe, expect, it } from 'vitest'
import { CONFIG, createConfig } from '@momo-framework/ui'
import MomoPhone, { formatPhone, phoneExample } from '../src/index.ts'
import { usePhoneText } from '../src/messages.ts'

describe('numbers and texts of the phone', () => {
  it('gives a reserved example of a country and nothing for a country it does not know', () => {
    expect(phoneExample('AM')).toBe('077 123456')
    expect(phoneExample('ZZ')).toBeNull()
  })

  it('shows a home number in its national form and another one with its code', () => {
    expect(formatPhone('+37491204118')).toBe('091 204118')
    expect(formatPhone('+12015550123')).toBe('+1 201 555 0123')
    expect(formatPhone('+12015550123', 'US')).toBe('(201) 555-0123')
    expect(formatPhone('not a number')).toBe('not a number')
    expect(formatPhone(null)).toBe('')
  })

  it('names the country picker in the language of the app and falls back to English', () => {
    const said: string[] = []
    for (const locale of ['ru-RU', 'hy', 'de']) {
      const config = createConfig()
      config.i18n.locale.value = locale
      const app = createApp({
        setup() {
          said.push(usePhoneText()('country'))
          return () => h('i')
        },
      })
      app.provide(CONFIG, config)
      app.mount(document.createElement('div'))
      app.unmount()
    }
    expect(said).toEqual(['Код страны', 'Երկրի կոդ', 'Country code'])
  })

  it('installs the input with a prefix', () => {
    const own = createApp({ render: () => null }).use(MomoPhone, { prefix: 'Ui' })
    const plain = createApp({ render: () => null }).use(MomoPhone)
    expect(own.component('UiPhoneInput')).toBeDefined()
    expect(plain.component('MPhoneInput')).toBeDefined()
  })
})
