import { enSG as billing } from './billing'
import { enSG as emergencyContact } from './emergency-contact'
import { enSG as transferOwnership } from './transfer-ownership'

export const enSG = {
  backendErrors: {
    unexpected: 'Something went wrong. Please try again.',
  },
  billing,
  emergencyContact,
  transferOwnership,
}
