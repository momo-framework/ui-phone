import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { Field, Form, Select } from '@momo-framework/ui'
import { PhoneInput } from '../src/index.ts'

const mountPhone = (props: Record<string, unknown> = {}, attachTo?: HTMLElement) => {
  const wrapper = mount(PhoneInput, {
    attachTo,
    props: { 'modelValue': null, 'onUpdate:modelValue': (value: string | null) => wrapper.setProps({ modelValue: value }), ...props },
    attrs: { name: 'phone', class: 'own' },
  })
  return wrapper
}

const number = (wrapper: ReturnType<typeof mountPhone>) => wrapper.get('input[type="tel"]')
const country = (wrapper: ReturnType<typeof mountPhone>) => wrapper.findComponent(Select)
const picker = (wrapper: ReturnType<typeof mountPhone>) => country(wrapper).props() as Record<string, unknown>

describe('PhoneInput', () => {
  it('shows a reserved example of the country in its own national form', async () => {
    const wrapper = mountPhone()
    expect(number(wrapper).attributes('placeholder')).toBe('077 123456')
    country(wrapper).vm.$emit('update:modelValue', 'RU')
    await wrapper.vm.$nextTick()
    expect(number(wrapper).attributes('placeholder')).toBe('8 (912) 345-67-89')
    country(wrapper).vm.$emit('update:modelValue', 'US')
    await wrapper.vm.$nextTick()
    expect(number(wrapper).attributes('placeholder')).toBe('(201) 555-0123')
  })

  it('keeps a placeholder given by hand', () => {
    expect(number(mountPhone({ placeholder: 'Mobile' })).attributes('placeholder')).toBe('Mobile')
  })

  it('starts in Armenia, formats the national number and gives E.164', async () => {
    const wrapper = mountPhone()
    expect(wrapper.classes()).toContain('own')
    expect(number(wrapper).attributes('name')).toBe('phone')
    expect(wrapper.text()).toContain('+374')
    expect(picker(wrapper).ariaLabel).toBe('Country code')
    await number(wrapper).setValue('091204118')
    expect((number(wrapper).element as HTMLInputElement).value).toBe('091 204118')
    expect(wrapper.props('modelValue')).toBe('+37491204118')
  })

  it('says that a pasted number is too long instead of cutting it, and keeps a partial one empty', async () => {
    const wrapper = mountPhone()
    await number(wrapper).setValue('09120411899999')
    expect(wrapper.props('modelValue')).toBeNull()
    expect((number(wrapper).element as HTMLInputElement).value).toBe('09120411899999')
    expect(number(wrapper).attributes('aria-invalid')).toBe('true')
    const started = performance.now()
    await number(wrapper).setValue('9'.repeat(10_000))
    expect(performance.now() - started).toBeLessThan(200)
    expect((number(wrapper).element as HTMLInputElement).value).toHaveLength(32)
    await number(wrapper).setValue('091')
    expect(wrapper.props('modelValue')).toBeNull()
    await number(wrapper).setValue('')
    expect(wrapper.props('modelValue')).toBeNull()
    expect(wrapper.text()).toContain('+374')
  })

  it('switches the country from a pasted international number', async () => {
    const wrapper = mountPhone({ exclude: ['AZ'] })
    await number(wrapper).setValue('+7 916 123-45-67')
    expect(wrapper.props('modelValue')).toBe('+79161234567')
    expect(wrapper.text()).toContain('+7')
    await number(wrapper).setValue('00374 91 204 118')
    expect(wrapper.props('modelValue')).toBe('+37491204118')
    await number(wrapper).setValue('+994 12 345 67 89')
    expect(wrapper.text()).toContain('+994')
    expect((number(wrapper).element as HTMLInputElement).value).toBe('(012) 345 67 89')
    expect(wrapper.props('modelValue')).toBeNull()
    expect(number(wrapper).attributes('aria-invalid')).toBe('true')
    await number(wrapper).setValue('')
    expect(wrapper.text()).toContain('+374')
  })

  it('reads an international number typed digit by digit', async () => {
    const wrapper = mountPhone()
    const input = number(wrapper).element as HTMLInputElement
    for (const char of '+79161234567') {
      await number(wrapper).setValue(input.value + char)
    }
    expect(wrapper.props('modelValue')).toBe('+79161234567')
    await number(wrapper).setValue('00')
    expect(input.value).toBe('00')
    expect(wrapper.props('modelValue')).toBeNull()
  })

  it('takes the code off an unfinished international number once its country is picked', async () => {
    const wrapper = mountPhone()
    await number(wrapper).setValue('+7')
    country(wrapper).vm.$emit('update:modelValue', 'RU')
    await wrapper.vm.$nextTick()
    expect((number(wrapper).element as HTMLInputElement).value).toBe('')
    await number(wrapper).setValue('+1')
    country(wrapper).vm.$emit('update:modelValue', 'RU')
    await wrapper.vm.$nextTick()
    expect((number(wrapper).element as HTMLInputElement).value).toBe('1')
  })

  it('cannot be filled without a country and says why', async () => {
    for (const props of [{ countries: [] }, { countries: ['AM'], exclude: ['AM'] }]) {
      const wrapper = mountPhone(props)
      expect(number(wrapper).attributes('disabled')).toBeDefined()
      expect(number(wrapper).attributes('placeholder')).toBe('No countries to choose from')
      expect(wrapper.attributes('data-disabled')).toBeDefined()
      expect(wrapper.text()).not.toContain('+')
      await wrapper.setProps({ countries: ['GE'], exclude: [] })
      expect(wrapper.text()).toContain('+995')
      expect(number(wrapper).attributes('disabled')).toBeUndefined()
    }
  })

  it('keeps a number whose country is no longer allowed and marks it', async () => {
    const wrapper = mountPhone({ 'modelValue': '+37491204118', 'valid': true, 'onUpdate:valid': (value: boolean) => wrapper.setProps({ valid: value }) })
    await wrapper.setProps({ countries: ['GE'] })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('091 204118')
    expect(wrapper.text()).toContain('+374')
    expect(wrapper.props()).toMatchObject({ modelValue: '+37491204118', valid: false })
    expect(number(wrapper).attributes('aria-invalid')).toBe('true')
    const listed = picker(wrapper).options as { value: string, disabled: boolean }[]
    expect(listed.map(option => [option.value, option.disabled])).toEqual([['GE', false], ['AM', true]])
    await wrapper.setProps({ countries: ['AM', 'GE'] })
    expect(wrapper.props('valid')).toBe(true)
    await number(wrapper).setValue('0')
    await wrapper.setProps({ countries: ['AM'] })
    expect(wrapper.props('valid')).toBe(false)
    await number(wrapper).setValue('+1')
    await wrapper.setProps({ countries: ['GE'] })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('+1')
  })

  it('stops a form with a started number, lets an empty one through and clears on every reset', async () => {
    const sent = vi.fn()
    const phone = ref<string | null>(null)
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { onSubmit: sent }, () => h(Field, { label: 'Phone' }, () => h(PhoneInput, { 'modelValue': phone.value, 'onUpdate:modelValue': (value: string | null) => (phone.value = value) }))),
    }), { attachTo: document.body })
    const input = wrapper.get<HTMLInputElement>('input[type="tel"]')
    const submit = async () => {
      await wrapper.get('form').trigger('submit')
      await flushPromises()
    }
    const label = wrapper.get('label')
    const picker = wrapper.get('[role="combobox"]')
    expect(picker.attributes('aria-labelledby')).toBe(`${label.attributes('id')} ${picker.attributes('id')}`)
    await input.setValue('091')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    await input.trigger('blur')
    expect(input.attributes('aria-invalid')).toBe('true')
    await input.setValue('')
    await submit()
    expect(sent).toHaveBeenCalledTimes(1)
    for (let round = 0; round < 2; round++) {
      await input.setValue('0912')
      await submit()
      expect(sent).toHaveBeenCalledTimes(1)
      expect(wrapper.text()).toContain('Enter the whole phone number')
      wrapper.get<HTMLFormElement>('form').element.reset()
      await flushPromises()
      await new Promise(resolve => setTimeout(resolve))
      expect(input.element.value).toBe('')
      expect(phone.value).toBeNull()
    }
    await input.setValue('091204118')
    await submit()
    expect(sent).toHaveBeenCalledTimes(2)
  })

  it('keeps the number when the country is picked again', async () => {
    const wrapper = mountPhone({ modelValue: '+37491204118' })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('091 204118')
    country(wrapper).vm.$emit('update:modelValue', 'GE')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('+995')
    country(wrapper).vm.$emit('update:modelValue', null)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('+995')
  })

  it('loads a value from outside and empties on one it cannot show', async () => {
    const wrapper = mountPhone({ modelValue: '+995555123456' })
    expect(wrapper.text()).toContain('+995')
    await wrapper.setProps({ modelValue: '+37410123456' })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('(010) 123456')
    await wrapper.setProps({ modelValue: null })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('')
    await wrapper.setProps({ modelValue: '+1234' })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('')
    expect(wrapper.text()).toContain('+374')
  })

  it('reads a national number of the default country', () => {
    const wrapper = mountPhone({ modelValue: '091 204 118' })
    expect((number(wrapper).element as HTMLInputElement).value).toBe('091 204118')
    expect(wrapper.text()).toContain('+374')
  })

  it('offers only the allowed countries, the default first, others by name', () => {
    const wrapper = mountPhone({ countries: ['FR', 'AM', 'GE', 'ZZ'], exclude: ['FR'] })
    const options = picker(wrapper).options as { value: string, label: string, description: string }[]
    expect(options.map(o => o.value)).toEqual(['AM', 'GE'])
    expect(options[0]?.description).toBe('+374')
    expect(options[1]?.label).toContain('Georgia')
  })

  it('falls back to the first allowed country when the default is not allowed', () => {
    const wrapper = mountPhone({ countries: ['GE'], defaultCountry: 'AM' })
    expect(wrapper.text()).toContain('+995')
  })
  it('refuses letters as they are typed and drops them from a paste', async () => {
    const wrapper = mountPhone()
    const input = number(wrapper).element as HTMLInputElement
    const letter = new InputEvent('beforeinput', { inputType: 'insertText', data: 'a', cancelable: true })
    input.dispatchEvent(letter)
    expect(letter.defaultPrevented).toBe(true)
    const digit = new InputEvent('beforeinput', { inputType: 'insertText', data: '7', cancelable: true })
    input.dispatchEvent(digit)
    expect(digit.defaultPrevented).toBe(false)
    const paste = new InputEvent('beforeinput', { inputType: 'insertFromPaste', data: 'tel: 091', cancelable: true })
    input.dispatchEvent(paste)
    expect(paste.defaultPrevented).toBe(false)
    const plus = new InputEvent('beforeinput', { inputType: 'insertText', data: '+', cancelable: true })
    input.setSelectionRange(0, 0)
    input.dispatchEvent(plus)
    expect(plus.defaultPrevented).toBe(false)
    await number(wrapper).setValue('091204118')
    input.setSelectionRange(3, 3)
    const late = new InputEvent('beforeinput', { inputType: 'insertText', data: '+', cancelable: true })
    input.dispatchEvent(late)
    expect(late.defaultPrevented).toBe(true)
    await number(wrapper).setValue('091 204118abc')
    await wrapper.vm.$nextTick()
    expect(input.value).toBe('091 204118')
    expect(wrapper.props('modelValue')).toBe('+37491204118')
    await number(wrapper).setValue('xyz')
    await wrapper.vm.$nextTick()
    expect(input.value).toBe('')
    expect(wrapper.props('modelValue')).toBeNull()
  })

  it('takes a whole number that a keyboard suggestion inserts at once', async () => {
    const wrapper = mountPhone({ defaultCountry: 'RU', countries: ['RU'] })
    const input = number(wrapper).element as HTMLInputElement
    const suggestion = new InputEvent('beforeinput', { inputType: 'insertText', data: '+7 912 345-67-89', cancelable: true })
    input.dispatchEvent(suggestion)
    expect(suggestion.defaultPrevented).toBe(false)
    await number(wrapper).setValue('+7 912 345-67-89')
    expect(input.value).toBe('8 (912) 345-67-89')
    expect(wrapper.props('modelValue')).toBe('+79123456789')
  })

  it('keeps the caret after a plus that starts the number', async () => {
    const wrapper = mountPhone({}, document.body)
    const input = number(wrapper).element as HTMLInputElement
    input.focus()
    input.value = '+'
    input.setSelectionRange(1, 1)
    await number(wrapper).trigger('input')
    await wrapper.vm.$nextTick()
    expect([input.value, input.selectionStart]).toEqual(['+', 1])
    wrapper.unmount()
  })

  it('keeps the caret after the same digit when the number is regrouped', async () => {
    const wrapper = mountPhone({}, document.body)
    const input = number(wrapper).element as HTMLInputElement
    input.focus()
    input.value = '0912041'
    input.setSelectionRange(4, 4)
    await number(wrapper).trigger('input')
    await wrapper.vm.$nextTick()
    expect(input.value).toBe('091 2041')
    expect(input.selectionStart).toBe(5)
    input.value = '+37491204118'
    input.setSelectionRange(12, 12)
    await number(wrapper).trigger('input')
    await wrapper.vm.$nextTick()
    expect([input.value, input.selectionStart]).toEqual(['091 204118', 10])
    input.value = 'x0912041'
    input.setSelectionRange(1, 1)
    await number(wrapper).trigger('input')
    await wrapper.vm.$nextTick()
    expect(input.selectionStart).toBe(0)
    input.value = '091 204118'
    await number(wrapper).trigger('input')
    input.setSelectionRange(10, 10)
    const extra = new InputEvent('beforeinput', { inputType: 'insertText', data: '9', cancelable: true })
    input.dispatchEvent(extra)
    expect(extra.defaultPrevented).toBe(true)
    input.setSelectionRange(0, 10)
    const over = new InputEvent('beforeinput', { inputType: 'insertText', data: '9', cancelable: true })
    input.dispatchEvent(over)
    expect(over.defaultPrevented).toBe(false)
    Object.defineProperty(input, 'selectionStart', { configurable: true, get: () => null })
    input.value = '0912'
    await number(wrapper).trigger('input')
    await wrapper.vm.$nextTick()
    expect(input.value).toBe('091 2')
    wrapper.unmount()
  })

  it('marks a number that is not complete after the field is left and reports validity', async () => {
    const wrapper = mountPhone({ 'valid': false, 'onUpdate:valid': (value: boolean) => wrapper.setProps({ valid: value }) })
    await number(wrapper).setValue('0912')
    expect(number(wrapper).attributes('aria-invalid')).toBeUndefined()
    await number(wrapper).trigger('blur')
    expect(number(wrapper).attributes('aria-invalid')).toBe('true')
    expect(wrapper.attributes('data-invalid')).toBeDefined()
    expect(wrapper.props('valid')).toBe(false)
    await number(wrapper).setValue('091204118')
    expect(number(wrapper).attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.props('valid')).toBe(true)
  })

  it('does not give a number of the right length that no operator owns', async () => {
    const wrapper = mountPhone()
    await number(wrapper).setValue('000000000')
    expect(wrapper.props('modelValue')).toBeNull()
  })
})
