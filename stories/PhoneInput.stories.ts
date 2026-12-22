import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { formatPhone, PhoneInput, phoneExample } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'

const meta: Meta<typeof PhoneInput> = {
  title: 'Phone/PhoneInput',
  component: PhoneInput,
  args: { defaultCountry: 'AM', size: 'md', disabled: false, invalid: false, required: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    defaultCountry: { control: 'select', options: ['AM', 'RU', 'US', 'GE', 'FR', 'DE', 'AE'] },
  },
  parameters: docs(`
A phone number with a country picker. The number is formatted as typed, \`v-model\` is E.164 (\`+37491204118\`) once the number is possible and \`null\` before.

- The placeholder is a reserved example of the picked country from \`libphonenumber-js\`.
- A pasted \`+…\` or \`00…\` number switches the country by itself.
- \`countries\` limits the list, \`exclude\` removes countries, the default country goes first.
- Inside \`Field\` it takes the label, the hint, the error, the size and \`required\` of the field.
`),
  render: args => ({
    components: kit,
    setup: () => ({ args }),
    data: () => ({ phone: null as string | null }),
    template: `
      <div class="sb-form">
        <Field label="Phone"><PhoneInput v-bind="args" v-model="phone" /></Field>
        <span class="sb-code">v-model: {{ phone ?? 'null' }}</span>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Filled: Story = {
  parameters: note('A stored E.164 number shows in the national form of its country.'),
  render: () => ({
    components: kit,
    data: () => ({ phone: '+37491204118' as string | null }),
    template: `
      <div class="sb-form">
        <Field label="Phone"><PhoneInput v-model="phone" /></Field>
        <span class="sb-code">v-model: {{ phone ?? 'null' }}</span>
      </div>`,
  }),
}

export const Countries: Story = {
  parameters: note('`countries` limits the picker to the countries a clinic works with, `exclude` removes some from the full list.'),
  render: () => ({
    components: kit,
    data: () => ({ near: null, without: null }),
    template: `
      <div class="sb-form">
        <Field label="Armenia, Georgia or Russia"><PhoneInput v-model="near" :countries="['AM', 'GE', 'RU']" /></Field>
        <Field label="Any country but the US and Canada"><PhoneInput v-model="without" default-country="FR" :exclude="['US', 'CA']" /></Field>
      </div>`,
  }),
}

export const Sizes: Story = {
  render: () => ({
    components: kit,
    data: () => ({ phone: '+37491204118' }),
    template: `
      <div class="sb-form">
        <Field v-for="size in ['sm', 'md', 'lg']" :key="size" :label="'Size ' + size" :size="size"><PhoneInput v-model="phone" /></Field>
      </div>`,
  }),
}

export const States: Story = {
  parameters: note('The field passes `required`, `disabled` and the error to both parts of the input.'),
  render: () => ({
    components: kit,
    data: () => ({ empty: null, wrong: null, locked: '+74951234567' }),
    template: `
      <div class="sb-form">
        <Field label="Phone" required hint="For the reminder a day before the visit"><PhoneInput v-model="empty" /></Field>
        <Field label="Phone" error="The number is too short for Armenia"><PhoneInput v-model="wrong" /></Field>
        <Field label="Phone" disabled><PhoneInput v-model="locked" /></Field>
      </div>`,
  }),
}

export const Placeholder: Story = {
  parameters: note('A placeholder of your own replaces the example of the country.'),
  render: () => ({
    components: kit,
    data: () => ({ phone: null }),
    template: `<div class="sb-form"><Field label="Phone"><PhoneInput v-model="phone" placeholder="Mobile number" /></Field></div>`,
  }),
}

export const InForm: Story = {
  parameters: note('In a booking form next to the name: `Form` checks that the number is there before sending.'),
  render: () => ({
    components: kit,
    data: () => ({ visit: { name: '', phone: null as string | null }, sent: '' }),
    template: `
      <Form :values="visit" class="sb-form" @submit="sent = visit.name + ', ' + visit.phone">
        <Field name="name" label="Name" required><Input v-model="visit.name" /></Field>
        <Field name="phone" label="Phone" required><PhoneInput v-model="visit.phone" /></Field>
        <div class="sb-row"><Button type="submit">Book</Button><span class="sb-caption">{{ sent }}</span></div>
      </Form>`,
  }),
}

export const Helpers: Story = {
  parameters: note('`phoneExample(country)` gives the reserved example, `formatPhone(e164, home)` shows a stored number: national at home, international otherwise.'),
  render: () => ({
    components: kit,
    setup: () => ({
      rows: ['AM', 'RU', 'US', 'GE'].map(country => ({ country, example: phoneExample(country) })),
      numbers: ['+37491204118', '+74951234567', '+12015550123'].map(number => ({ number, home: formatPhone(number), abroad: formatPhone(number, 'US') })),
    }),
    template: `
      <div class="sb-stack">
        <DescriptionList :items="rows.map(row => ({ key: row.country, label: 'Example in ' + row.country, value: row.example, ltr: true }))" />
        <DescriptionList :columns="1" :items="numbers.map(row => ({ key: row.number, label: row.number, value: row.home + ', from the US ' + row.abroad, ltr: true }))" />
      </div>`,
  }),
}

export const Unstyled: Story = {
  args: { unstyled: true },
}

const checked = (props: string) => ({
  components: kit,
  data: () => ({ phone: null as string | null, valid: false }),
  template: `
    <div class="sb-form">
      <Field label="Phone"><PhoneInput v-model="phone" v-model:valid="valid" ${props} /></Field>
      <span class="sb-code" data-testid="model">{{ phone ?? 'null' }}, {{ valid ? 'valid' : 'not valid' }}</span>
    </div>`,
})

export const Pasted: Story = {
  parameters: note('A pasted international number brings its country. A digit put into the middle keeps the caret where it was typed.'),
  render: () => checked(''),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const number = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Phone' })
    const model = canvas.getByTestId('model')
    await userEvent.click(number)
    await userEvent.paste('+995 555 12 34 56')
    await expect(model).toHaveTextContent('+995555123456, valid')
    await expect(canvas.getByRole('combobox', { name: 'Phone Country code' })).toHaveTextContent('+995')
    const whole = number.value
    const middle = whole.indexOf('12') + 1
    await userEvent.type(number, '{Backspace}', { initialSelectionStart: middle, initialSelectionEnd: middle })
    await expect(model).toHaveTextContent('null, not valid')
    const caret = number.selectionStart as number
    await expect(number.value.slice(0, caret).replace(/\D/g, '')).toBe(whole.slice(0, middle - 1).replace(/\D/g, ''))
    await userEvent.keyboard('1')
    await expect(number).toHaveValue(whole)
    await expect(model).toHaveTextContent('+995555123456, valid')
  },
}

export const OutsideTheList: Story = {
  parameters: note('With `countries` a number of another country stays in the field, turns it red and never reaches `v-model`.'),
  render: () => checked(`:countries="['AM', 'GE']"`),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const number = canvas.getByRole('textbox', { name: 'Phone' })
    await userEvent.click(number)
    await userEvent.paste('+1 201 555 0123')
    await expect(canvas.getByTestId('model')).toHaveTextContent('null, not valid')
    await expect(number).toHaveAttribute('aria-invalid', 'true')
    await userEvent.clear(number)
    await userEvent.paste('+374 91 204118')
    await expect(number).not.toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByTestId('model')).toHaveTextContent('+37491204118, valid')
  },
}

export const Unfinished: Story = {
  parameters: note('A short number turns red once the focus leaves the field, and the red goes away with the last digit.'),
  render: () => checked(''),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const number = canvas.getByRole('textbox', { name: 'Phone' })
    await userEvent.type(number, '91 204')
    await expect(number).not.toHaveAttribute('aria-invalid', 'true')
    await userEvent.tab()
    await expect(number).toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByTestId('model')).toHaveTextContent('null, not valid')
    await userEvent.type(number, '118')
    await expect(number).not.toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByTestId('model')).toHaveTextContent('+37491204118, valid')
  },
}
