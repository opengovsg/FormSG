import { validateEmailDomains } from 'formsg-shared/utils/email-domain-validation'
import { Schema } from 'mongoose'

import { IEmailFieldSchema } from '../../../types'

const createEmailFieldSchema = (): Schema<IEmailFieldSchema> => {
  const EmailFieldSchema = new Schema<IEmailFieldSchema>({
    autoReplyOptions: {
      hasAutoReply: {
        type: Boolean,
        default: false,
      },
      autoReplySubject: {
        type: String,
        trim: true,
        default: '',
      },
      autoReplySender: {
        type: String,
        trim: true,
        default: '',
        match: [/^[^:]+$/, 'Please do not include : in sender name'],
      },
      autoReplyMessage: {
        type: String,
        trim: true,
        default: '',
      },
      includeFormSummary: {
        type: Boolean,
        default: false,
      },
    },

    isVerifiable: {
      type: Boolean,
      default: false,
    },
    hasAllowedEmailDomains: {
      type: Boolean,
      default: false,
    },
    allowedEmailDomains: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
        },
      ],
      // If allowedEmailDomains is empty, then all email domains should be allowed.
      default: [],
      validate: [
        // Check for duplicate or invalid email domains
        {
          validator: (emailDomains: string[]): boolean => {
            return validateEmailDomains(emailDomains)
          },
          message: 'There are one or more duplicate or invalid email domains.',
        },
        // Check that allowedEmailDomains is empty if hasAllowedEmailDomains is false
        {
          validator: function (this: IEmailFieldSchema): boolean {
            if (
              !this.hasAllowedEmailDomains &&
              this.allowedEmailDomains.length !== 0
            ) {
              return false
            }
            return true
          },
          message:
            'Remove the allowed email domains, or turn on Restrict email domains.',
        },
        // Check that allowedEmailDomains is not empty if hasAllowedEmailDomains is true
        {
          validator: function (this: IEmailFieldSchema): boolean {
            if (
              this.hasAllowedEmailDomains &&
              this.allowedEmailDomains.length === 0
            ) {
              return false
            }
            return true
          },
          message:
            'The list of allowed email domains is empty. Enter at least one email domain, or turn off Restrict email domains.',
        },
      ],
    },
  })

  return EmailFieldSchema
}

export default createEmailFieldSchema
