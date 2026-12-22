import type { App, Plugin } from 'vue'
import PhoneInput from './components/PhoneInput.vue'

export const components = { PhoneInput }

export interface MomoPhoneOptions {
  prefix?: string
}

export const MomoPhone: Plugin<[MomoPhoneOptions?]> = {
  install(app: App, options: MomoPhoneOptions = {}) {
    const prefix = options.prefix ?? 'M'
    for (const [name, component] of Object.entries(components)) {
      app.component(`${prefix}${name}`, component)
    }
  },
}

export default MomoPhone

export { PhoneInput }
export { phoneExample } from './example.ts'
export { formatPhone } from './format.ts'
