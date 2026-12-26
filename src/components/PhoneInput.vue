<script setup lang="ts">
import { AsYouType, getCountries, getCountryCallingCode, parsePhoneNumberFromString, validatePhoneNumberLength } from 'libphonenumber-js/min'
import type { CountryCode } from 'libphonenumber-js/min'
import { Input, Select, useDraft, useField, useLocale, usePart } from '@momo-framework/ui'
import type { ControlSize, PassThrough, SelectOption } from '@momo-framework/ui'
import { computed, nextTick, ref, watch } from 'vue'
import { phoneExample } from '../example.ts'
import { usePhoneText } from '../messages.ts'
import type { PhoneMessage } from '../messages.ts'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  defaultCountry?: string
  countries?: string[]
  exclude?: string[]
  placeholder?: string
  size?: ControlSize
  id?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  pt?: PassThrough<'root' | 'country' | 'flag' | 'code' | 'number'>
  unstyled?: boolean
}>(), { defaultCountry: 'AM', countries: undefined, exclude: () => [], placeholder: undefined, size: undefined, invalid: undefined, disabled: undefined, required: undefined })

const model = defineModel<string | null>({ default: null })
const valid = defineModel<boolean>('valid', { default: false })

const part = usePart('phone-input', props)
const t = usePhoneText()
const field = useField(props)
const { code: locale } = useLocale()

const known = new Set<string>(getCountries())
const allowed = computed(() => (props.countries ?? getCountries()).filter(code => known.has(code) && !props.exclude.includes(code)) as CountryCode[])
const fallback = computed(() => (allowed.value.includes(props.defaultCountry as CountryCode) ? props.defaultCountry as CountryCode : allowed.value[0]))

const country = ref<CountryCode | undefined>(fallback.value)
const text = ref('')
const touched = ref(false)
let sent: string | null = null

const TYPED = /^[\d\s()\-.]+$/
const LONGEST = 32

const none = computed(() => allowed.value.length === 0)
const problem = computed<PhoneMessage | null>(() => {
  if (text.value === '') {
    return null
  }
  if (!international(text.value) && !allowed.value.includes(country.value as CountryCode)) {
    return 'foreign'
  }
  if (valid.value) {
    return null
  }
  return tooLong(digitsOf(text.value), country.value) ? 'long' : 'incomplete'
})
const shownInvalid = computed(() => field.invalid.value || (problem.value !== null && (touched.value || problem.value !== 'incomplete')))

useDraft(() => problem.value && t(problem.value), () => {
  touched.value = false
  load(model.value)
}, () => {}, undefined, () => problem.value === 'incomplete' && !touched.value)

const example = computed(() => {
  if (none.value) {
    return t('none')
  }
  return props.placeholder ?? (phoneExample(country.value as string) as string)
})

const regionNames = computed(() => new Intl.DisplayNames([locale.value], { type: 'region' }))
const optionOf = (code: CountryCode, disabled = false): SelectOption<CountryCode> => ({ value: code, label: `${flagOf(code)} ${String(regionNames.value.of(code))}`, description: `+${getCountryCallingCode(code)}`, disabled })
const options = computed<SelectOption<CountryCode>[]>(() => [
  ...allowed.value
    .map(code => optionOf(code))
    .sort((a, b) => Number(b.value === fallback.value) - Number(a.value === fallback.value) || a.label.localeCompare(b.label, locale.value)),
  ...(country.value && !allowed.value.includes(country.value) ? [optionOf(country.value, true)] : []),
])

function flagOf(code: string): string {
  return String.fromCodePoint(...[...code].map(letter => 0x1F1E6 + letter.charCodeAt(0) - 65))
}

function digitsOf(value: string): string {
  return value.replace(/\D/g, '').slice(0, LONGEST)
}

function tooLong(digits: string, region: CountryCode | undefined): boolean {
  return digits.length > 0 && validatePhoneNumberLength(digits, region) === 'TOO_LONG'
}

function send(number: string | null): void {
  sent = number
  valid.value = number !== null
  if (number !== model.value) {
    model.value = number
  }
}

function show(digits: string): void {
  const typing = new AsYouType(country.value)
  text.value = typing.input(digits)
  const typed = typing.getNumber()
  send(typed?.isValid() && allowed.value.includes(country.value as CountryCode) ? typed.number : null)
}

function digitsBefore(value: string, caret: number): number {
  return value.slice(0, caret).replace(/\D/g, '').length
}

function caretAfter(value: string, digits: number): number {
  if (digits === 0) {
    return value.startsWith('+') ? 1 : 0
  }
  let seen = 0
  for (let index = 0; index < value.length; index += 1) {
    if (/\d/.test(value[index] as string) && ++seen === digits) {
      return index + 1
    }
  }
  return value.length
}

function guard(event: InputEvent): void {
  const element = event.target as HTMLInputElement
  if (event.inputType !== 'insertText' || event.data?.length !== 1) {
    return
  }
  const [start, end] = [element.selectionStart as number, element.selectionEnd as number]
  const startsInternational = event.data === '+' && start === 0 && !element.value.slice(end).includes('+')
  const next = element.value.slice(0, start) + event.data + element.value.slice(end)
  const overflows = !international(next) && tooLong(digitsOf(next), country.value) && !tooLong(digitsOf(element.value), country.value)
  if (overflows || (!startsInternational && !TYPED.test(event.data))) {
    event.preventDefault()
  }
}

function type(element: HTMLInputElement): void {
  const digits = digitsBefore(element.value, element.selectionStart ?? element.value.length)
  read(element.value)
  void nextTick(() => {
    if (element.value !== text.value) {
      element.value = text.value
    }
    if (document.activeElement === element) {
      const caret = caretAfter(text.value, digits)
      element.setSelectionRange(caret, caret)
    }
  })
}

function international(value: string): boolean {
  return /^\s*(\+|00)/.test(value)
}

function read(value: string): void {
  const digits = digitsOf(value)
  if (!international(value)) {
    if (digits === '') {
      country.value = settled(country.value)
    }
    show(digits)
    return
  }
  const plain = `+${digits.replace(/^00/, '')}`
  const parsed = parsePhoneNumberFromString(plain)
  if (parsed?.country) {
    country.value = parsed.country
    show(parsed.isValid() ? digitsOf(parsed.formatNational()) : parsed.nationalNumber)
    return
  }
  text.value = /^\s*\+/.test(value) ? new AsYouType().input(plain) : digits
  send(null)
}

function settled(code: CountryCode | undefined): CountryCode | undefined {
  return code && allowed.value.includes(code) ? code : fallback.value
}

function pick(next: CountryCode | null): void {
  if (!next) {
    return
  }
  const digits = digitsOf(text.value)
  const code = getCountryCallingCode(next)
  const bare = international(text.value) ? digits.replace(/^00/, '') : ''
  country.value = next
  show(bare.startsWith(code) ? bare.slice(code.length) : digits)
}

function load(value: string | null): void {
  const parsed = value ? parsePhoneNumberFromString(value, fallback.value) : undefined
  country.value = parsed?.country ?? fallback.value
  text.value = parsed?.country ? new AsYouType(parsed.country).input(digitsOf(parsed.formatNational())) : ''
  valid.value = parsed?.country !== undefined && parsed.isValid() && allowed.value.includes(parsed.country)
}

watch(model, (value) => {
  if (value !== sent) {
    sent = value
    load(value)
  }
}, { immediate: true })

watch(() => allowed.value.join(), () => {
  if (text.value === '') {
    country.value = settled(country.value)
  }
  else if (!international(text.value)) {
    valid.value = allowed.value.includes(country.value as CountryCode) && parsePhoneNumberFromString(text.value, country.value)?.isValid() === true
  }
})
</script>

<template>
  <div v-bind="part('root', { size, invalid: shownInvalid, disabled: none || field.disabled.value })" :class="$attrs.class" :style="$attrs.style as string">
    <Select
      v-bind="part('country')"
      :id="`${field.id.value}-country`"
      :model-value="country ?? null"
      :options="options"
      :size="size"
      :disabled="none || disabled"
      :aria-label="t('country')"
      :aria-labelledby="field.labelledBy.value ? `${field.labelledBy.value} ${field.id.value}-country` : undefined"
      popup-width="18rem"
      :unstyled="unstyled"
      searchable
      @update:model-value="pick($event as CountryCode | null)"
    >
      <template #value>
        <template v-if="country">
          <span v-bind="part('flag')" aria-hidden="true">{{ flagOf(country) }}</span>
          <span v-bind="part('code')">+{{ getCountryCallingCode(country) }}</span>
        </template>
      </template>
    </Select>
    <Input
      :id="id"
      v-bind="{ ...$attrs, ...part('number'), class: undefined, style: undefined }"
      :model-value="text"
      type="tel"
      inputmode="tel"
      autocomplete="tel-national"
      :placeholder="example"
      :size="size"
      :invalid="shownInvalid"
      :disabled="none || disabled"
      :required="required"
      :unstyled="unstyled"
      @beforeinput="guard"
      @blur="touched = true"
      @input="type($event.target as HTMLInputElement)"
    />
  </div>
</template>
