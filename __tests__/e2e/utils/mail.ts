import { Page } from '@playwright/test'
import axios from 'axios'
import { FormResponseMode } from 'formsg-shared/types'

// Maildev default port is 1080.
const MAIL_URL = 'http://0.0.0.0:1080'

type MailParty = {
  address: string
  name: string
}

type MailAttachment = {
  fileName: string
  generatedFileName: string
}

type MailData = {
  id: string
  to: MailParty[]
  from: MailParty[]
  subject: string
  time: number
  html: string
  attachments: MailAttachment[] | null
}

type EmailSubmission = {
  responseId: string
  to: string[]
  from: string[]
  subject: string
  html: string
  attachments?: Record<string, string>
}

// Storage mode sends its emails after responding to the submission, and may
// first generate a PDF, so an email can land well after the page shows success.
const MAIL_WAIT_TIMEOUT_MS = 10 * 1000
const MAIL_POLL_INTERVAL_MS = 250

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Utility to manage receiving of emails
 */
const MAIL_CLIENT = {
  getAll: () =>
    axios.get<MailData[]>(`${MAIL_URL}/email`).then((res) => res.data),

  deleteAll: () => axios.delete(`${MAIL_URL}/email/all`),

  deleteById: (id: string) => axios.delete(`${MAIL_URL}/email/${id}`),

  getAttachment: (id: string, filename: string) =>
    axios.get<string>(`${MAIL_URL}/email/${id}/attachment/${filename}`),
}

/**
 * Polls the inbox until at least one email matches, or the wait times out.
 * @returns matching emails, oldest first, or an empty array on timeout
 */
const getEmailsBy = async (
  filterFn: (email: MailData) => boolean,
): Promise<MailData[]> => {
  const deadline = Date.now() + MAIL_WAIT_TIMEOUT_MS
  for (;;) {
    const inbox = await MAIL_CLIENT.getAll()
    const emails = inbox.filter(filterFn).sort((a, b) => a.time - b.time)
    if (emails.length > 0 || Date.now() >= deadline) return emails
    await sleep(MAIL_POLL_INTERVAL_MS)
  }
}

/**
 * Retrieves an OTP from the inbox.
 * @param recipient The email the OTP was sent to.
 */
export const extractOtp = async (recipient: string): Promise<string> => {
  const emails = await getEmailsBy((e) => e.to[0].address === recipient)

  const lastEmail = emails.pop()
  if (!lastEmail) throw Error(`mailbox for ${recipient} is empty`)

  // OTP emails render the code as `{3-letter prefix}-<strong|b>{OTP}</...>`.
  // react-email templates insert `<!-- -->` between adjacent text nodes, so
  // allow it around the dash.
  const otp = lastEmail.html.match(
    /[A-Z]{3}(?:<!-- -->)?-(?:<!-- -->)?<(?:strong|b)[^>]*>([A-Z0-9]{8})</,
  )?.[1]
  if (!otp) throw Error('otp was not found in email')

  return otp
}

/**
 * Retrieves an email sent by FormSG.
 * @param {string} formName title of form
 * @param {string} responseId response ID of the submission
 * @returns {object} subject, sender, recipient and html content of email
 */
export const getSubmission = async (
  page: Page,
  formName: string,
  responseId: string,
  responseMode: FormResponseMode,
): Promise<EmailSubmission> => {
  const subject = `Response received - ${formName} (${responseId})`

  const emails = await getEmailsBy((e) => e.subject === subject)

  const lastEmail = emails.pop()
  if (!lastEmail) {
    const err_msg = `mailbox does not contain subject "${subject}"`
    await page.evaluate(
      ([err_msg]) => {
        console.log(err_msg)
      },
      [err_msg],
    )
    throw Error(err_msg)
  }

  const submission = {
    responseId,
    to: lastEmail.to.map((p) => p.address),
    from: lastEmail.from.map((p) => p.address),
    subject: lastEmail.subject,
    html: lastEmail.html,
    attachments:
      responseMode === FormResponseMode.Email
        ? await getSubmissionAttachments(lastEmail)
        : undefined,
  }

  await MAIL_CLIENT.deleteById(lastEmail.id)

  return submission
}

// Fetches the file contents of each attachment and creates a record of filenames.
const getSubmissionAttachments = async (
  email: MailData,
): Promise<EmailSubmission['attachments']> => {
  if (!email.attachments) return {}
  const atts: Record<string, string> = {}
  for (const att of email.attachments) {
    const response = await MAIL_CLIENT.getAttachment(
      email.id,
      att.generatedFileName,
    )
    atts[att.fileName] = response.data
  }
  return atts
}

/**
 * Retrieves an autoreply email sent by FormSG.
 * @param {string} responseId response ID of the submission
 * @param {string} recipient email address of the form filler
 * @returns {MailData} email for the autoreply sent to the recipient
 */
export const getAutoreplyEmail = async (
  responseId: string,
  recipient: string,
): Promise<MailData> => {
  // EmailTemplate renders the Response ID label and value as separate nodes,
  // so match on the ID alone.
  const emails = await getEmailsBy(
    (email) =>
      email.to[0].address === recipient && email.html.includes(responseId),
  )

  const lastEmail = emails.pop()
  if (!lastEmail) {
    throw Error(
      `mailbox does not contain autoreply email for response ID ${responseId}`,
    )
  }

  await MAIL_CLIENT.deleteById(lastEmail.id)

  return lastEmail
}
