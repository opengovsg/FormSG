/** Fictional walkthrough data. Never read real responses into the demo. */
export const staffClaim = {
  id: '#212',
  name: 'Sam Example',
  email: 'sam@example.com',
  amount: '$32.50',
} as const

export type Claim = { id: string; name: string; amount: string }
