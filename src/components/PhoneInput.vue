<script setup lang="ts">
import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, validatePhoneNumberLength } from 'libphonenumber-js/min'
import examples from 'libphonenumber-js/mobile/examples'
import type { CountryCode } from 'libphonenumber-js/min'
import { Input, Select, useField, useLocale, usePart } from '@momo-framework/ui'
import type { ControlSize, PassThrough, SelectOption } from '@momo-framework/ui'
import { computed, nextTick, ref, watch } from 'vue'
import { usePhoneText } from '../messages.ts'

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
const fallback = computed(() => (allowed.value.includes(props.defaultCountry as CountryCode) ? props.defaultCountry : allowed.value[0]) as CountryCode)

const country = ref<CountryCode>(fallback.value)
const text = ref('')
const touched = ref(false)
let sent: string | null = null

const typedDigits = computed(() => /\d/.test(text.value))
const incomplete = computed(() => typedDigits.value && model.value === null)
const shownInvalid = computed(() => field.invalid.value || (touched.value && incomplete.value))

const TYPED = /^[\d\s()\-.]+$/

const example = computed(() => props.placeholder ?? getExampleNumber(country.value, examples)?.formatNational())

const regionNames = computed(() => new Intl.DisplayNames([locale.value], { type: 'region' }))
const options = computed<SelectOption<CountryCode>[]>(() => allowed.value
  .map(code => ({ value: code, label: `${flagOf(code)} ${String(regionNames.value.of(code))}`, description: `+${getCountryCallingCode(code)}` }))
  .sort((a, b) => Number(b.value === fallback.value) - Number(a.value === fallback.value) || a.label.localeCompare(b.label, locale.value)))

function flagOf(code: string): string {
  return String.fromCodePoint(...[...code].map(letter => 0x1F1E6 + letter.charCodeAt(0) - 65))
}

function fit(digits: string, region: CountryCode): string {
  let kept = digits
  while (kept.length > 0 && validatePhoneNumberLength(kept, region) === 'TOO_LONG') {
    kept = kept.slice(0, -1)
  }
  return kept
}

function show(digits: string, region: CountryCode): void {
  const typing = new AsYouType(region)
  text.value = typing.input(fit(digits, region))
  const typed = typing.getNumber()
  sent = typed?.isValid() ? typed.number : null
  valid.value = sent !== null
  if (sent !== model.value) {
    model.value = sent
  }
}

function digitsBefore(value: string, caret: number): number {
  return value.slice(0, caret).replace(/\D/g, '').length
}

function caretAfter(value: string, digits: number): number {
  if (digits === 0) {
    return 0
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
  if (event.inputType !== 'insertText' || event.data === null) {
    return
  }
  const startsInternational = event.data === '+' && element.selectionStart === 0 && !element.value.includes('+')
  if (!startsInternational && !TYPED.test(event.data)) {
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
  if (international(value)) {
    const parsed = parsePhoneNumberFromString(value.trim().replace(/^00/, '+'))
    if (parsed?.country && allowed.value.includes(parsed.country)) {
      country.value = parsed.country
      show(parsed.nationalNumber, parsed.country)
      return
    }
  }
  show(value.replace(/\D/g, ''), country.value)
}

function pick(next: CountryCode | null): void {
  if (next) {
    country.value = next
    show(text.value.replace(/\D/g, ''), next)
  }
}

function load(value: string | null): void {
  const parsed = value ? parsePhoneNumberFromString(value, fallback.value) : undefined
  if (parsed?.country && allowed.value.includes(parsed.country)) {
    country.value = parsed.country
    text.value = new AsYouType(parsed.country).input(parsed.formatNational().replace(/\D/g, ''))
    valid.value = parsed.isValid()
    return
  }
  country.value = fallback.value
  text.value = ''
  valid.value = false
}

watch(model, (value) => {
  if (value !== sent) {
    sent = value
    load(value)
  }
}, { immediate: true })
</script>

<template>
  <div v-bind="part('root', { size, invalid: shownInvalid, disabled: field.disabled.value })" :class="$attrs.class" :style="$attrs.style as string">
    <Select
      v-bind="part('country')"
      :id="`${field.id.value}-country`"
      :model-value="country"
      :options="options"
      :size="size"
      :disabled="disabled"
      :aria-label="t('country')"
      popup-width="18rem"
      :unstyled="unstyled"
      searchable
      @update:model-value="pick($event as CountryCode | null)"
    >
      <template #value>
        <span v-bind="part('flag')" aria-hidden="true">{{ flagOf(country) }}</span>
        <span v-bind="part('code')">+{{ getCountryCallingCode(country) }}</span>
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
      :disabled="disabled"
      :required="required"
      :unstyled="unstyled"
      @beforeinput="guard"
      @blur="touched = true"
      @input="type($event.target as HTMLInputElement)"
    />
  </div>
</template>
