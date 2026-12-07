import type { Meta, StoryObj } from '@storybook/vue3-vite'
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
