<script setup lang="ts">
import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, validatePhoneNumberLength } from 'libphonenumber-js/min'
import examples from 'libphonenumber-js/mobile/examples'
import type { CountryCode } from 'libphonenumber-js/min'
import { Input, Select, useField, useLocale, usePart } from '@momo-framework/ui'
import type { ControlSize, PassThrough, SelectOption } from '@momo-framework/ui'
import { computed, ref, watch } from 'vue'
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

const part = usePart('phone-input', props)
const t = usePhoneText()
const field = useField(props)
const { code: locale } = useLocale()

const known = new Set<string>(getCountries())
const allowed = computed(() => (props.countries ?? getCountries()).filter(code => known.has(code) && !props.exclude.includes(code)) as CountryCode[])
const fallback = computed(() => (allowed.value.includes(props.defaultCountry as CountryCode) ? props.defaultCountry : allowed.value[0]) as CountryCode)

const country = ref<CountryCode>(fallback.value)
const text = ref('')
let sent: string | null = null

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
  sent = typed?.isPossible() ? typed.number : null
  if (sent !== model.value) {
    model.value = sent
  }
}

function international(value: string): boolean {
  return /^\s*(\+|00)/.test(value)
}

function type(value: string): void {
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
    return
  }
  country.value = fallback.value
  text.value = ''
}

watch(model, (value) => {
  if (value !== sent) {
    sent = value
    load(value)
  }
}, { immediate: true })
</script>

<template>
  <div v-bind="part('root', { size, invalid: field.invalid.value, disabled: field.disabled.value })" :class="$attrs.class" :style="$attrs.style as string">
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
      :invalid="invalid"
      :disabled="disabled"
      :required="required"
      :unstyled="unstyled"
      @update:model-value="type(String($event))"
    />
  </div>
</template>
