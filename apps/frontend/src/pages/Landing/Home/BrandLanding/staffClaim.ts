/** Fictional walkthrough data. Never read real responses into the demo. */
export const staffClaim = {
  id: '#212',
  name: 'Sam Example',
  firstName: 'Sam',
  email: 'sam@example.com',
  amount: 32.5,
} as const

const currency = new Intl.NumberFormat('en-SG', {
  style: 'currency',
  currency: 'SGD',
})
export const formatAmount = (value: number) => currency.format(value)
