import { render } from '@react-email/render'
import tracer from 'dd-trace'
import { DEFAULT_RESPONDENT_COPY_EMAIL } from 'formsg-shared/constants/mail'
import { centsToDollars } from 'formsg-shared/utils/payments'
import { getPaymentInvoiceDownloadUrlPath } from 'formsg-shared/utils/urls'
import { HASH_EXPIRE_AFTER_SECONDS } from 'formsg-shared/utils/verification'
import { get, inRange, isEmpty } from 'lodash'
import moment from 'moment-timezone'
import { errAsync, fromPromise, okAsync, Result, ResultAsync } from 'neverthrow'
import Mail from 'nodemailer/lib/mailer'
import promiseRetry from 'promise-retry'
import validator from 'validator'

import {
  BounceType,
  EmailDataField,
  IFormHasEmailSchema,
  IPopulatedForm,
  ISubmissionSchema,
} from '../../../types'
import config from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'
import { getAdminEmails } from '../../modules/form/form.utils'
import { BounceNotification } from '../../views/templates/BounceNotification'
import {
  EmailAddressVerificationOtp,
  EmailAddressVerificationOtpHtmlData,
} from '../../views/templates/EmailAddressVerificationOtp'
import {
  EmailData,
  EmailTemplate,
  QuestionAnswer,
  WorkflowOutcome,
} from '../../views/templates/EmailTemplate'
import { FormDeactivatedNotification } from '../../views/templates/FormDeactivatedNotification'
import { FormScheduledClosureNotification } from '../../views/templates/FormScheduledClosureNotification'
import { SmsThresholdWarningNotification } from '../../views/templates/SmsThresholdWarningNotification'
import { smsThreshold } from '../sms/sms.utils'

import { EMAIL_HEADERS, EmailType } from './mail.constants'
import {
  AutoreplyPdfGenerationError,
  MailGenerationError,
  MailSendError,
} from './mail.errors'
import {
  AutoReplyMailData,
  AutoreplySummaryRenderData,
  BounceNotificationHtmlData,
  FormDeactivatedNotificationHtmlData,
  FormScheduledClosureNotificationHtmlData,
  IssueReportedNotificationData,
  MailOptions,
  MailServiceParams,
  SendAutoReplyEmailsArgs,
  SendMailOptions,
  SendSingleAutoreplyMailArgs,
  SmsThresholdWarningNotificationHtmlData,
  SubmissionToAdminHtmlData,
} from './mail.types'
import {
  generateAutoreplyHtml,
  generateIssueReportedNotificationHtml,
  generateLoginOtpHtml,
  generatePaymentOnboardingHtml,
  generateSubmissionToAdminHtml,
  isToFieldValid,
} from './mail.utils'

const logger = createLoggerWithLabel(module)

const DEFAULT_RETRY_PARAMS: MailServiceParams['retryParams'] = {
  retries: 3,
  // Exponential backoff.
  factor: 2,
  minTimeout: 5000,
}

/** How the step email opens when an admin reminds or adds the people on it. */
const MRF_ADMIN_ACTION_LINES = {
  reminder: 'The admin sent you a reminder.',
  assigned: 'The admin assigned this to you.',
}

export class MailService {
  /**
   * The application name to be shown in some sent emails' fields such as mail
   * subject or mail body.
   */
  #appName: Required<MailServiceParams>['appName']
  /**
   * The application URL to be shown in some sent emails' fields such as mail
   * subject or mail body.
   */
  #appUrl: Required<MailServiceParams>['appUrl']
  /**
   * The transporter to be used to send mail (SES in SG).
   */
  #transporter: Required<MailServiceParams>['transporter']
  /**
   * The email string to denote the "from" field of the email.
   */
  #senderMail: Required<MailServiceParams>['senderMail']
  /**
   * The full string that can be shown in the mail's "from" field created from
   * the given `appName` and `senderMail` arguments.
   *
   * E.g. `FormSG <test@example.com>`
   */
  #senderFromString: string

  /**
   * Sets the retry parameters for sendNodeMail retries.
   */
  #retryParams: MailServiceParams['retryParams']

  /**
   * The official mail account that recipients can reply to
   */
  #officialMail: string

  constructor({
    appName = config.app.title,
    appUrl = config.app.appUrl,
    transporter = config.mail.transporter,
    senderMail = config.mail.mailFrom,
    officialMail = config.mail.official,
    retryParams = DEFAULT_RETRY_PARAMS,
  }: MailServiceParams = {}) {
    // Email validation
    if (!validator.isEmail(senderMail)) {
      const invalidMailError = new Error(
        `MailService constructor: senderMail: ${senderMail} is not a valid email`,
      )
      logger.error({
        message: `senderMail: ${senderMail} is not a valid email`,
        meta: {
          action: 'constructor',
        },
      })
      throw invalidMailError
    }

    this.#appName = appName
    this.#appUrl = appUrl
    this.#senderMail = senderMail
    this.#senderFromString = `${appName} <${senderMail}>`
    this.#transporter = transporter
    this.#officialMail = officialMail
    this.#retryParams = retryParams
  }

  /**
   * Private function to wrap the sending of email using SES / Direct transport with retries.
   * @param mail Mail data to send with
   * @param loggerMeta optional object to pass into logger
   * @returns true on successful mail sending
   * @throws error if mail still fails to send after retries
   */
  #sendMailWithRetries = (
    mail: MailOptions,
    loggerMeta?: Record<string, unknown>,
  ): Promise<true> => {
    const logMeta = {
      action: '#sendMailWithRetries',
      mailFrom: mail.from,
      mailSubject: mail.subject,
      ...loggerMeta,
    }

    return promiseRetry<true>(async (retry, attemptNum) => {
      logger.info({
        message: `Attempt ${attemptNum} to send mail`,
        meta: logMeta,
      })

      try {
        const info = await tracer.trace('nodemailer/sendMail', () =>
          this.#transporter.sendMail(mail),
        )

        logger.info({
          message: `Mail successfully sent on attempt ${attemptNum}`,
          meta: { ...logMeta, info },
        })

        return true
      } catch (error) {
        // Pass errors to the callback
        logger.error({
          message: `Send mail failure on attempt ${attemptNum}`,
          meta: logMeta,
          error,
        })

        const respCode: number | undefined = get(error, 'responseCode')
        // Retry only on 4xx errors.
        if (!!respCode && inRange(respCode, 400, 500)) {
          return retry(error)
        }

        // Not 4xx error, rethrow error.
        throw error
      }
    }, this.#retryParams)
  }

  /**
   * Private function to send email using SES / Direct transport.
   * @param mail Mail data to send with
   * @param sendOptions Extra options to better identify mail, such as form or mail id.
   * @returns ok(true) on successful mail sending
   * @returns err(MailSendError) if any errors occurs whilst sending mail
   */
  #sendNodeMail = (
    mail: MailOptions,
    sendOptions?: SendMailOptions,
  ): ResultAsync<true, MailSendError> => {
    const logMeta = {
      action: '#sendNodeMail',
      mailId: sendOptions?.mailId,
      formId: sendOptions?.formId,
      mailFrom: mail.from,
      mailSubject: mail.subject,
    }

    // Guard against missing mail info.
    if (!mail || isEmpty(mail.to)) {
      logger.error({
        message: 'Undefined mail',
        meta: logMeta,
      })

      return errAsync(new MailSendError('Mail undefined error'))
    }

    // Guard against invalid emails.
    if (!isToFieldValid(mail.to)) {
      logger.error({
        message: `${mail.to} is not a valid email`,
        meta: logMeta,
      })
      return errAsync(new MailSendError('Invalid email error'))
    }

    return ResultAsync.fromPromise(
      this.#sendMailWithRetries(
        {
          ...mail,
          headers: config.mail.sesConfigSet
            ? {
                'X-SES-CONFIGURATION-SET': config.mail.sesConfigSet,
                ...mail.headers,
              }
            : mail.headers,
        },
        {
          mailId: sendOptions?.mailId,
          formId: sendOptions?.formId,
        },
      ),
      (error) => {
        logger.error({
          message: 'Error returned from sendMail retries',
          meta: logMeta,
          error,
        })

        return new MailSendError('Failed to send mail', {
          originalError: error,
        })
      },
    )
  }

  /**
   * Private function to send a single autoreply mail to recipients.
   * @param arg the autoreply mail arguments
   * @param arg.autoReplyMailData the main mail data to populate mail params
   * @param arg.attachments the attachments to add to the mail
   * @param arg.form the form mongoose object to populate the email subject or to retrieve the sender from
   * @param arg.submission the submission mongoose object to retrieve id from for metadata
   * @param arg.index the index metadata of this mail for logging purposes
   */
  #sendSingleAutoreplyMail = ({
    autoReplyMailData,
    attachments,
    formSummaryRenderData,
    form,
    submission,
    index,
    isPaymentEnabled,
  }: SendSingleAutoreplyMailArgs): ResultAsync<
    true,
    MailSendError | MailGenerationError
  > => {
    const emailSubject =
      autoReplyMailData.subject ||
      DEFAULT_RESPONDENT_COPY_EMAIL.subject.replace('{formTitle}', form.title)

    // Sender's name appearing after "("" symbol gets truncated. Escaping it
    // solves the problem.
    const emailSender = (
      autoReplyMailData.sender || form.admin.agency.fullName
    ).replace('(', '\\(')

    const autoReplyBody = (
      autoReplyMailData.body ||
      DEFAULT_RESPONDENT_COPY_EMAIL.content.replace(
        '{agencyName}',
        form.admin.agency.fullName,
      )
    ).split('\n')

    const templateData = {
      submissionId: submission.id,
      autoReplyBody,
      // Only destructure formSummaryRenderData if form summary is included
      // and there aren't any active payment fields (defaults to false)
      ...(autoReplyMailData.includeFormSummary &&
        !(isPaymentEnabled ?? false) &&
        formSummaryRenderData),
    }

    return generateAutoreplyHtml(templateData).andThen((mailHtml) => {
      const mail: MailOptions = {
        to: autoReplyMailData.email,
        // Quotes necessary to allow for special characters in emailSender, e.g. comma.
        // See https://github.com/nodemailer/nodemailer/issues/377
        from: `"${emailSender}" <${this.#senderMail}>`,
        subject: emailSubject,
        // Only send attachments if the admin has the box checked for email
        // fields.
        attachments: autoReplyMailData.includeFormSummary ? attachments : [],
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.formId]: String(form._id),
          [EMAIL_HEADERS.submissionId]: String(submission.id),
          [EMAIL_HEADERS.emailType]: EmailType.EmailConfirmation,
        },
      }

      return this.#sendNodeMail(mail, {
        mailId: `${submission.id}-${index}`,
        formId: form._id,
      })
    })
  }

  /**
   * Private helper to render EmailTemplate with consistent error handling
   * @param htmlData the data to pass to EmailTemplate
   * @param actionName the action name for logging purposes
   * @param errorMessage the error message if rendering fails
   * @returns ResultAsync with rendered HTML or MailGenerationError
   */
  #renderEmailTemplate = (
    htmlData: EmailData,
    actionName: string,
    errorMessage: string,
  ): ResultAsync<string, MailGenerationError> => {
    return fromPromise(render(EmailTemplate(htmlData)), (e) => {
      logger.error({
        message: 'Failed to render EmailTemplate',
        meta: {
          action: actionName,
          error: e,
        },
      })
      return new MailGenerationError(errorMessage)
    })
  }

  /**
   * Private helper to send MRF emails with EmailTemplate
   * @param emails recipient email addresses
   * @param formId the form ID for logging
   * @param subject the email subject
   * @param htmlData the data to pass to EmailTemplate
   * @param attachments optional attachments to include
   * @param from optional custom sender (defaults to senderFromString)
   * @param emailType the email type header value
   * @param actionName the action name for logging and error messages
   * @returns ResultAsync with true on success or MailGenerationError/MailSendError on failure
   */
  #sendEmailWithTemplate = ({
    emails,
    formId,
    subject,
    htmlData,
    attachments,
    from,
    replyTo,
    emailType,
    actionName,
    submissionId,
  }: {
    emails: string | string[]
    formId: string
    subject: string
    htmlData: EmailData
    attachments?: Mail.Attachment[]
    from?: string
    replyTo?: string
    emailType: EmailType
    actionName: string
    submissionId?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    return this.#renderEmailTemplate(
      htmlData,
      actionName,
      `Error generating ${actionName}`,
    ).andThen((mailHtml) => {
      const mail: MailOptions = {
        to: Array.isArray(emails) ? emails : [emails],
        from: from || this.#senderFromString,
        subject,
        html: mailHtml,
        attachments,
        headers: {
          [EMAIL_HEADERS.formId]: formId,
          [EMAIL_HEADERS.emailType]: emailType,
          ...(submissionId && {
            [EMAIL_HEADERS.submissionId]: submissionId,
          }),
        },
        ...(replyTo && { replyTo }),
      }
      return this.#sendNodeMail(mail, {
        formId,
        mailId: `workflowNotification`,
      })
    })
  }

  /**
   * Sends a verification otp to a valid email
   * @param recipient the recipient email address
   * @param otp the otp to send
   * @param otpPrefix the otpPrefix to identify
   * @throws error if mail fails, to be handled by the caller
   */
  sendVerificationOtp = (
    recipient: string,
    otp: string,
    otpPrefix: string,
  ): ResultAsync<true, MailSendError> => {
    const minutesToExpiry = Math.floor(HASH_EXPIRE_AFTER_SECONDS / 60)

    const htmlData: EmailAddressVerificationOtpHtmlData = {
      appName: this.#appName,
      minutesToExpiry,
      otp,
      otpPrefix,
    }
    const generatedHtml = fromPromise(
      render(EmailAddressVerificationOtp(htmlData)),
      (e) => {
        logger.error({
          message: 'Failed to render EmailAddressVerificationOtp',
          meta: {
            action: 'sendVerificationOtp',
            error: e,
          },
        })

        return new MailGenerationError(
          'Error generating email address otp verification email',
        )
      },
    )

    return generatedHtml.andThen((mailHtml) => {
      const mail: MailOptions = {
        to: recipient,
        from: this.#senderFromString,
        subject: `Your One-Time Password (OTP) for submitting a form on ${this.#appName}`,
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.VerificationOtp,
        },
      }
      return this.#sendNodeMail(mail, { mailId: 'verify' }).mapErr((error) => {
        logger.error({
          message: 'Error sending email address otp verification email',
          meta: {
            action: 'sendVerificationOtp',
            htmlData,
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends a login otp email to a valid email
   * @param recipient the recipient email address
   * @param otp the OTP to send
   * @returns ok(never) if sending of mail succeeds
   * @returns err(MailSendError) if sending of mail fails, to be handled by the caller
   */
  sendLoginOtp = ({
    recipient,
    otp,
    otpPrefix,
    ipAddress,
  }: {
    recipient: string
    otp: string
    otpPrefix: string
    ipAddress: string
  }): ResultAsync<true, MailSendError> => {
    return generateLoginOtpHtml({
      appName: this.#appName,
      appUrl: this.#appUrl,
      ipAddress: ipAddress,
      otp,
      otpPrefix,
    }).andThen((loginHtml) => {
      const mail: MailOptions = {
        to: recipient,
        from: this.#senderFromString,
        subject: `One-Time Password (OTP) for ${this.#appName}`,
        html: loginHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.LoginOtp,
        },
      }

      return this.#sendNodeMail(mail, { mailId: 'OTP' }).mapErr((error) => {
        // Add additional logging.
        logger.error({
          message: 'Error sending login OTP to email',
          meta: {
            action: 'sendLoginOtp',
            recipient,
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends a notification for critical bounce
   * @param args the parameter object
   * @param args.emailRecipients emails to send to
   * @param args.bouncedRecipients the emails which caused the critical bounce
   * @param args.bounceType bounce type given by SNS
   * @param args.formTitle title of form
   * @param args.formId ID of form
   * @throws error if mail fails, to be handled by the caller
   */
  sendBounceNotification = ({
    emailRecipients,
    bouncedRecipients,
    bounceType,
    formTitle,
    formId,
  }: {
    emailRecipients: string[]
    bouncedRecipients: string[]
    bounceType: BounceType | undefined
    formTitle: string
    formId: string
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: BounceNotificationHtmlData = {
      formTitle,
      formLink: `${this.#appUrl}/${formId}`,
      bouncedRecipients: bouncedRecipients.join(', '),
      appName: this.#appName,
    }

    const generatedHtml = fromPromise(
      render(BounceNotification(htmlData)),
      (e) => {
        logger.error({
          message: 'Failed to render BounceNotification',
          meta: {
            action: 'sendBounceNotification',
            error: e,
          },
        })

        return new MailGenerationError(
          'Error generating bounce notification email',
        )
      },
    )

    return generatedHtml.andThen((mailHtml) => {
      const mail: MailOptions = {
        to: emailRecipients,
        from: this.#senderFromString,
        subject: '[Urgent] FormSG Response Delivery Failure / Bounce',
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.AdminBounce,
          [EMAIL_HEADERS.formId]: formId,
        },
      }

      return this.#sendNodeMail(mail, { mailId: 'bounce' }).mapErr((error) => {
        // Add additional logging.
        logger.error({
          message: 'Error sending bounce notification email',
          meta: {
            action: 'sendBounceNotification',
            bounceType,
            formTitle,
            formId,
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends a notification for critical bounce
   * @param args the parameter object
   * @param args.emailRecipients emails to send to
   * @param args.formTitle title of form
   * @param args.formId ID of form
   * @throws error if mail fails, to be handled by the caller
   */
  sendFormDeactivatedNotification = ({
    emailRecipients,
    formTitle,
    formId,
  }: {
    emailRecipients: string[]
    formTitle: string
    formId: string
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: FormDeactivatedNotificationHtmlData = {
      formTitle,
      formLink: `${this.#appUrl}/${formId}`,
      appName: this.#appName,
    }

    const generatedHtml = fromPromise(
      render(FormDeactivatedNotification(htmlData)),
      (e) => {
        logger.error({
          message: 'Failed to render FormDeactivatedNotification',
          meta: {
            action: 'sendFormDeactivatedNotification',
            error: e,
          },
        })

        return new MailGenerationError(
          'Error generating form deactivated notification email',
        )
      },
    )

    return generatedHtml.andThen((mailHtml) => {
      const mail: MailOptions = {
        to: emailRecipients,
        from: this.#senderFromString,
        subject: 'Form Deactivated due to exceeding free sms threshold',
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.WarningNotification,
          [EMAIL_HEADERS.formId]: formId,
        },
      }

      return this.#sendNodeMail(mail, { mailId: 'warning' }).mapErr((error) => {
        // Add additional logging.
        logger.error({
          message: 'Error sending form deactivated notification email',
          meta: {
            action: 'sendFormDeactivatedNotification',
            formTitle,
            formId,
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends a notification that a form has closed by reaching its scheduled
   * expiry date. Unlike sendFormDeactivatedNotification this needs no
   * remediation, only confirmation.
   *
   * @param args the parameter object
   * @param args.emailRecipients emails to send to
   * @param args.formTitle title of form
   * @param args.formId ID of form
   * @param args.closedAt human-readable close instant, pre-formatted in SGT
   */
  sendFormScheduledClosureNotification = ({
    emailRecipients,
    formTitle,
    formId,
    closedAt,
  }: {
    emailRecipients: string[]
    formTitle: string
    formId: string
    closedAt: string
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: FormScheduledClosureNotificationHtmlData = {
      formTitle,
      formLink: `${this.#appUrl}/${formId}`,
      formSettingsLink: `${this.#appUrl}/admin/form/${formId}/settings`,
      closedAt,
    }

    const generatedHtml = fromPromise(
      render(FormScheduledClosureNotification(htmlData)),
      (e) => {
        logger.error({
          message: 'Failed to render FormScheduledClosureNotification',
          meta: {
            action: 'sendFormScheduledClosureNotification',
            error: e,
          },
        })

        return new MailGenerationError(
          'Error generating form scheduled closure notification email',
        )
      },
    )

    return generatedHtml.andThen((mailHtml) => {
      const mail: MailOptions = {
        to: emailRecipients,
        from: this.#senderFromString,
        subject: `Form closed as scheduled - ${formTitle} (${formId})`,
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.WarningNotification,
          [EMAIL_HEADERS.formId]: formId,
        },
      }

      return this.#sendNodeMail(mail, { mailId: 'scheduled-closure' }).mapErr(
        (error) => {
          logger.error({
            message: 'Error sending form scheduled closure notification email',
            meta: {
              action: 'sendFormScheduledClosureNotification',
              formTitle,
              formId,
            },
            error,
          })
          return error
        },
      )
    })
  }

  /**
   * Sends a notification for sms threshold hit warning
   * @param args the parameter object
   * @param args.emailRecipients emails to send to
   * @param args.formTitle title of form
   * @param args.formId ID of form
   * @throws error if mail fails, to be handled by the caller
   */
  sendSmsThresholdWarningNotification = ({
    emailRecipients,
    formTitle,
    formId,
    smsThreshold,
  }: {
    emailRecipients: string[]
    formTitle: string
    formId: string
    smsThreshold: smsThreshold
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: SmsThresholdWarningNotificationHtmlData = {
      formTitle,
      formLink: `${this.#appUrl}/${formId}`,
      appName: this.#appName,
      smsThreshold,
    }

    const generatedHtml = fromPromise(
      render(SmsThresholdWarningNotification(htmlData)),
      (e) => {
        logger.error({
          message: 'Failed to render SmsThresholdWarningNotification',
          meta: {
            action: 'sendSmsThresholdWarningNotification',
            error: e,
          },
        })

        return new MailGenerationError(
          'Error generating sms threshold warning notification email',
        )
      },
    )

    return generatedHtml.andThen((mailHtml) => {
      const mail: MailOptions = {
        to: emailRecipients,
        from: this.#senderFromString,
        subject: `[Alert] SMS usage for your form has reached ${smsThreshold * 100}% of the free limit`,
        html: mailHtml,
        headers: {
          [EMAIL_HEADERS.emailType]: EmailType.AdminBounce,
          [EMAIL_HEADERS.formId]: formId,
        },
      }

      return this.#sendNodeMail(mail, { mailId: 'warning' }).mapErr((error) => {
        // Add additional logging.
        logger.error({
          message: 'Error sending sms threshold warning notification email',
          meta: {
            action: 'sendSmsThresholdWarningNotification',
            formTitle,
            formId,
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends a submission response email to the admin of the given form.
   * @param args the parameter object
   * @param args.replyToEmails emails to set replyTo, if any
   * @param args.form the form document to retrieve some email data from
   * @param args.submission the submission document to retrieve some email data from
   * @param args.submissionAttachments files from attachment fields in the submission to be included in the email notifications.
   * @param args.pdfAttachment response PDF attachment to be included in the email notifications.
   * @param args.dataCollationData the data to use in the data collation tool to be appended to the end of the email
   * @param args.formData the form data to display to in the body in table form
   */
  sendSubmissionToAdmin = ({
    replyToEmails,
    form,
    submission,
    submissionAttachments = [],
    dataCollationData,
    formData,
    pdfAttachment,
    useStandardisedEmailTemplate,
    includeFormIdInResponseJson,
  }: {
    replyToEmails?: string[]
    form: Pick<IFormHasEmailSchema, '_id' | 'title' | 'emails'>
    submission: Pick<ISubmissionSchema, 'id' | 'created'>
    submissionAttachments?: Mail.Attachment[]
    formData: EmailDataField[]
    dataCollationData?: {
      question: string
      answer: string | number
    }[]
    pdfAttachment?: Mail.Attachment
    useStandardisedEmailTemplate?: boolean
    includeFormIdInResponseJson?: boolean
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const logMeta = {
      action: 'sendSubmissionToAdmin',
      formId: form._id,
      submissionId: submission.id,
    }

    const adminEmailsToNotify = form.emails
    if (!adminEmailsToNotify) {
      return okAsync(true)
    }

    const attachmentsToInclude = [
      ...submissionAttachments,
      ...(pdfAttachment ? [pdfAttachment] : []),
    ]

    logger.info({
      message: 'Sending admin notification mail',
      meta: logMeta,
    })

    const refNo = String(submission.id)
    const formTitle = form.title
    const formId = String(form._id)
    const submissionTime = moment(submission.created)
      .tz('Asia/Singapore')
      .format('ddd, DD MMM YYYY hh:mm:ss A')

    // Add in additional metadata to dataCollationData.
    // Unshift is not used as it mutates the array.
    const htmlData: SubmissionToAdminHtmlData = {
      appName: this.#appName,
      formTitle,
      refNo,
      submissionTime,
      formData,
    }

    let fullDataCollationData
    if (dataCollationData) {
      fullDataCollationData = [
        // Surface the form ID first so admins feeding this JSON through an
        // automation can tell which form a response came from. Form ID is the
        // stable identifier automations should route on.
        ...(includeFormIdInResponseJson
          ? [
              {
                question: 'Form ID',
                answer: formId,
              },
            ]
          : []),
        {
          question: 'Response ID',
          answer: refNo,
        },
        {
          question: 'Timestamp',
          answer: submissionTime,
        },
        ...dataCollationData,
      ]
      htmlData.dataCollationData = fullDataCollationData
    }

    const adminEmails: string[] = getAdminEmails(form)

    //TODO (email-standardisation): remove when email standardisation is GA
    if (useStandardisedEmailTemplate) {
      const formQuestionAnswers: QuestionAnswer[] = formData.map(
        ({ question, answerTemplate, fieldType }) => ({
          question,
          answer: answerTemplate.join('\n'),
          fieldType,
        }),
      )
      const emailData: EmailData = {
        formTitle,
        responseId: refNo,
        timestamp: submissionTime,
        formQuestionAnswers,
        responseJson: JSON.stringify(fullDataCollationData),
      }

      return this.#sendEmailWithTemplate({
        emails: adminEmails,
        formId,
        subject: `Response received - ${formTitle} (${refNo})`,
        htmlData: emailData,
        attachments: attachmentsToInclude,
        replyTo: replyToEmails?.join(', '),
        emailType: EmailType.AdminResponse,
        actionName: 'sendSubmissionToAdmin',
        submissionId: refNo,
      })
    }

    return generateSubmissionToAdminHtml(htmlData).andThen((mailHtml) => {
      const mail: MailOptions = {
        to: adminEmails,
        from: this.#senderFromString,
        subject: `formsg-auto: ${formTitle} (#${refNo})`,
        html: mailHtml,
        attachments: attachmentsToInclude,
        headers: {
          [EMAIL_HEADERS.formId]: String(form._id),
          [EMAIL_HEADERS.submissionId]: refNo,
          [EMAIL_HEADERS.emailType]: EmailType.AdminResponse,
        },
        // replyTo options only allow string format.
        replyTo: replyToEmails?.join(', '),
      }

      return this.#sendNodeMail(mail, {
        mailId: refNo,
        formId: String(form._id),
      }).mapErr((error) => {
        // Add additional logging.
        logger.error({
          message: 'Error sending submission to admin email',
          meta: {
            action: 'sendSubmissionToAdmin',
          },
          error,
        })
        return error
      })
    })
  }

  /**
   * Sends an autoreply emails to the filler of the given form.
   * @param args the arguments object
   * @param args.form the form document to retrieve some email data from
   * @param args.submission the submission document to retrieve some email data from
   * @param args.attachments attachments to append to the email, if any
   * @param args.responsesData the array of response data to use in rendering
   * the mail body or summary pdf
   * @param args.submissionAttachments files from attachment fields in the submission that will be included in email notifications.
   * @param args.pdfAttachment response PDF attachment to be included in the email notifications.
   * @param args.autoReplyMailDatas array of objects that contains autoreply mail data to override with defaults
   * @param args.autoReplyMailDatas[].email contains the recipient of the mail
   * @param args.autoReplyMailDatas[].subject if available, sends the mail out with this subject instead of the default subject
   * @param args.autoReplyMailDatas[].sender if available, shows the given string as the sender instead of the default sender
   * @param args.autoReplyMailDatas[].includeFormSummary if true, adds the given attachments into the sent mail
   */
  sendAutoReplyEmails = async ({
    form,
    submission,
    responsesData,
    autoReplyMailDatas,
    submissionAttachments = [],
    pdfAttachment,
    isPaymentEnabled,
    useStandardisedEmailTemplate,
  }: SendAutoReplyEmailsArgs): Promise<
    PromiseSettledResult<
      Result<
        true,
        MailSendError | MailGenerationError | AutoreplyPdfGenerationError
      >
    >[]
  > => {
    // Data to render both the submission details mail HTML body and PDF.

    const strippedRenderData: AutoreplySummaryRenderData = {
      refNo: submission.id,
      formTitle: form.title,
      submissionTime: moment(submission.created)
        .tz('Asia/Singapore')
        .format('ddd, DD MMM YYYY hh:mm:ss A'),
      // strip answer from renderData to always use answerTemplate for email body responses
      formData: responsesData.map(({ question, answerTemplate }) => ({
        question,
        answerTemplate,
      })),
      formUrl: `${this.#appUrl}/${form._id}`,
    }

    const getAttachmentsToInclude = (mailData: AutoReplyMailData) => {
      const shouldPdfAttachmentBeIncluded =
        !isPaymentEnabled && mailData.includeFormSummary

      if (shouldPdfAttachmentBeIncluded && !pdfAttachment) {
        logger.error({
          message:
            'Could not find PDF attachment required for autoReply email. Continuing to send without PDF attachment.',
          meta: {
            action: 'sendAutoReplyEmails',
            formId: String(form._id),
            submissionId: String(submission.id),
          },
        })
      }

      return pdfAttachment && shouldPdfAttachmentBeIncluded
        ? [...submissionAttachments, pdfAttachment]
        : [...submissionAttachments]
    }

    // Prepare mail sending for each autoreply mail.
    return Promise.allSettled(
      autoReplyMailDatas.map((mailData, index) => {
        //TODO (email-standardisation): remove when email standardisation is GA
        if (useStandardisedEmailTemplate) {
          const formQuestionAnswers: QuestionAnswer[] = responsesData.map(
            ({ question, answerTemplate, fieldType }) => ({
              question,
              answer: String(answerTemplate), // fallback to answerTemplate if answer is empty to still show the question in the email
              fieldType,
            }),
          )

          return this.sendRespondentCopyEmail({
            formId: form._id,
            formTitle: form.title,
            responseId: submission.id,
            timestamp: moment(submission.created)
              .tz('Asia/Singapore')
              .format('ddd, DD MMM YYYY hh:mm:ss A'),
            attachments: getAttachmentsToInclude(mailData),
            autoReplyMailData: mailData,
            agencyName: form.admin.agency.fullName,
            hasStatusTracker: false, // encrypt mode emails has no status tracker
            ...(mailData.includeFormSummary && { formQuestionAnswers }),
          })
        }
        return this.#sendSingleAutoreplyMail({
          form,
          submission,
          attachments: getAttachmentsToInclude(mailData),
          autoReplyMailData: mailData,
          formSummaryRenderData: strippedRenderData,
          index,
          isPaymentEnabled,
        })
      }),
    )
  }

  /**
   * Sends a payment confirmation to a valid email
   * @param email the recipient email address
   * @param formTitle the form title of the payment form
   * @param submissionId the response ID
   * @param formId the payment form ID
   * @param paymentId the payment ID
   * @returns err(MailSendError) when there was an error in sending the mail
   */
  sendPaymentConfirmationEmail = ({
    email,
    formTitle,
    submissionId,
    formId,
    paymentId,
    paymentAmount,
  }: {
    email: string
    formTitle: string
    submissionId: string
    formId: string
    paymentId: string
    paymentAmount: number
  }): ResultAsync<true, MailSendError | MailGenerationError> => {
    const formattedPaymentAmount = `S$${centsToDollars(paymentAmount)}`

    const emailData: EmailData = {
      emailTitle: `Your payment on ${formTitle} has been received`,
      formTitle,
      responseId: String(submissionId),
      paymentAmount: formattedPaymentAmount,
      paymentUrl: `${this.#appUrl}/api/v3/${getPaymentInvoiceDownloadUrlPath(
        formId,
        paymentId,
      )}`,
    }

    return this.#sendEmailWithTemplate({
      emails: email,
      formId,
      subject: `Your payment on ${this.#appName} was successful`,
      htmlData: emailData,
      emailType: EmailType.PaymentConfirmation,
      actionName: 'sendPaymentConfirmationEmail',
    })
  }

  /**
   * Sends a payment onboarding email to a valid email
   * @param email the recipient email address
   * @returns err(MailSendError) when there was an error in sending the mail
   */
  sendPaymentOnboardingEmail = ({
    email,
  }: {
    email: string
  }): ResultAsync<true, MailSendError> => {
    const mail: MailOptions = {
      to: email,
      from: this.#senderFromString,
      subject: `Getting started with FormSG Payments`,
      html: generatePaymentOnboardingHtml({ appName: this.#appName }),
      headers: {
        [EMAIL_HEADERS.emailType]: EmailType.PaymentOnboarding,
      },
    }
    return this.#sendNodeMail(mail, { mailId: 'paymentOnboarding' })
  }

  /**
   * Sends a notification email to the admin of the given form for issue
   * reported by the public users.
   * @param form form object in which the issue is being reported
   */
  sendFormIssueReportedNotificationToAdmin = ({
    form,
  }: {
    form: IPopulatedForm
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: IssueReportedNotificationData = {
      appName: this.#appName,
      formTitle: form.title,
      formResultUrl: `${this.#appUrl}/admin/form/${form._id}/results/feedback`,
    }
    return generateIssueReportedNotificationHtml({ htmlData }).andThen(
      (html) => {
        const mail: MailOptions = {
          to: form.admin.email,
          cc: form.permissionList.map(({ email }) => email),
          from: this.#senderFromString,
          subject: `Respondents are facing issues on ${form.title}`,
          html: html,
          headers: {
            [EMAIL_HEADERS.emailType]: EmailType.IssueReportedNotification,
          },
        }
        return this.#sendNodeMail(mail, {
          formId: form._id.toString(),
          mailId: 'issueReportedNotification',
        })
      },
    )
  }

  // Utility method to send a mail during local dev (to maildev)
  // The sender and receipent are both form's internal mailing address
  sendLocalDevMail = (
    subject: string,
    mailHtml: string,
  ): ResultAsync<true, MailGenerationError | MailSendError> => {
    const mailOptions: MailOptions = {
      to: this.#officialMail,
      from: this.#senderFromString,
      html: mailHtml,
      subject: subject,
      replyTo: this.#officialMail,
      bcc: this.#senderMail,
    }
    return this.#sendNodeMail(mailOptions, {
      mailId: 'sendWarningMailForAdmin',
    })
  }

  /**
   * For MRF forms - sends a workflow notification to the valid email addresses
   * @param emails the recipient email addresses
   * @param formTitle the form title of the MRF form
   * @param responseUrl the response url which includes the secret key
   * @param adminAction set when an admin reminded or added these people, so the email says so
   * @param remarks what the admin wrote, if anything
   * @returns err(MailSendError) when there was an error in sending the mail
   */
  sendMRFWorkflowStepEmail = ({
    emails,
    formId,
    formTitle,
    responseId,
    responseUrl,
    adminAction,
    remarks,
    formQuestionAnswers,
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    responseUrl: string
    adminAction?: 'reminder' | 'assigned'
    remarks?: string
    formQuestionAnswers?: QuestionAnswer[]
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const htmlData: EmailData = {
      emailTitle: `Review and complete your part of ${formTitle}`,
      emailBody: adminAction && MRF_ADMIN_ACTION_LINES[adminAction],
      remarks,
      formTitle,
      responseId: responseId.toString(),
      reviewUrl: responseUrl,
      formQuestionAnswers,
    }

    const emailSubject =
      (adminAction === 'reminder' ? '[Reminder] ' : '') +
      `Action required - ${formTitle} (${responseId})`

    return this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: emailSubject,
      htmlData,
      emailType: EmailType.WorkflowNotification,
      actionName: 'sendMRFWorkflowStepEmail',
    })
  }

  sendMrfWorkflowCompletionEmail = ({
    emails,
    formId,
    formTitle,
    responseId,
    submissionId,
    timestamp,
    formQuestionAnswers,
    responseJson,
    attachments,
    replyTo,
    emailType = EmailType.WorkflowCompletion,
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    submissionId?: string
    timestamp: string
    formQuestionAnswers: QuestionAnswer[]
    responseJson?: string
    attachments?: Mail.Attachment[]
    replyTo?: string
    emailType?: EmailType.WorkflowCompletion | EmailType.AdminResponse
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const emailTemplateData: EmailData = {
      formTitle,
      responseId: responseId.toString(),
      timestamp,
      formQuestionAnswers,
      responseJson,
    }

    return this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: `Response received - ${formTitle} (${responseId})`,
      htmlData: emailTemplateData,
      attachments,
      emailType,
      actionName: 'sendMrfWorkflowCompletionEmail',
      submissionId,
      replyTo,
    })
  }

  #sendMrfOutcomeEmail = ({
    emailTitle,
    emailBody,
    remarks,
    outcome,
    emailType,
    actionName,
    emails,
    formId,
    formTitle,
    responseId,
    submissionId,
    timestamp,
    formQuestionAnswers,
    responseJson,
    attachments,
    replyTo,
  }: {
    emailTitle?: string
    emailBody?: string
    remarks?: string
    outcome: WorkflowOutcome
    emailType: EmailType
    actionName: string
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    submissionId?: string
    timestamp: string
    formQuestionAnswers?: QuestionAnswer[]
    responseJson?: string
    attachments?: Mail.Attachment[]
    replyTo?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: `${outcome} - ${formTitle} (${responseId})`,
      htmlData: {
        emailTitle,
        emailBody,
        remarks,
        formTitle,
        responseId: responseId.toString(),
        timestamp,
        outcome,
        formQuestionAnswers,
        responseJson,
      },
      attachments,
      emailType,
      actionName,
      submissionId,
      replyTo,
    })

  sendMrfApprovalEmail = ({
    isRejected,
    ...props
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    submissionId?: string
    timestamp: string
    isRejected: boolean
    formQuestionAnswers: QuestionAnswer[]
    responseJson?: string
    attachments?: Mail.Attachment[]
    replyTo?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendMrfOutcomeEmail({
      ...props,
      outcome: isRejected
        ? WorkflowOutcome.NOT_APPROVED
        : WorkflowOutcome.APPROVED,
      emailType: EmailType.WorkflowApproval,
      actionName: 'sendMrfApprovalEmail',
    })

  sendMrfWorkflowSentBackEmail = ({
    emails,
    formId,
    formTitle,
    responseId,
    responseUrl,
    remarks,
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    responseUrl: string
    remarks?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: `Amendments requested - ${formTitle} (${responseId})`,
      htmlData: {
        emailTitle: `Amend your part of ${formTitle}`,
        emailBody:
          'The form admin has sent this response back to you for amendments. The answers given so far are filled in.',
        remarks,
        formTitle,
        responseId,
        reviewUrl: responseUrl,
      },
      emailType: EmailType.WorkflowSentBack,
      actionName: 'sendMrfWorkflowSentBackEmail',
    })

  sendMrfWorkflowFixStepEmail = ({
    emails,
    formId,
    formTitle,
    responseId,
    responseUrl,
    remarks,
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    responseUrl: string
    remarks?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: `Fix requested - ${formTitle} (${responseId})`,
      htmlData: {
        emailTitle: `Fix your part of ${formTitle}`,
        emailBody:
          'The form admin has asked you to fix your answers. Once you submit, the response goes back to the step it was at.',
        remarks,
        formTitle,
        responseId,
        reviewUrl: responseUrl,
      },
      emailType: EmailType.WorkflowFixStep,
      actionName: 'sendMrfWorkflowFixStepEmail',
    })

  sendMrfWorkflowStepFixedEmail = ({
    emails,
    formId,
    formTitle,
    responseId,
    responseUrl,
  }: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    responseUrl: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendEmailWithTemplate({
      emails,
      formId,
      subject: `Ready for you again - ${formTitle} (${responseId})`,
      htmlData: {
        emailTitle: `Continue your part of ${formTitle}`,
        emailBody:
          'An earlier step was fixed, so the link you had no longer works. Use this link to complete your step.',
        formTitle,
        responseId,
        reviewUrl: responseUrl,
      },
      emailType: EmailType.WorkflowFixStep,
      actionName: 'sendMrfWorkflowStepFixedEmail',
    })

  sendMrfWorkflowStoppedEmail = (props: {
    emails: string[]
    formId: string
    formTitle: string
    responseId: string
    submissionId: string
    timestamp: string
    remarks?: string
  }): ResultAsync<true, MailGenerationError | MailSendError> =>
    this.#sendMrfOutcomeEmail({
      ...props,
      emailTitle: 'This workflow has been stopped',
      emailBody: 'The admin stopped this workflow.',
      outcome: WorkflowOutcome.STOPPED,
      emailType: EmailType.WorkflowStopped,
      actionName: 'sendMrfWorkflowStoppedEmail',
    })

  sendRespondentCopyEmail = ({
    formId,
    formTitle,
    responseId,
    timestamp,
    formQuestionAnswers,
    attachments,
    autoReplyMailData,
    agencyName,
    hasStatusTracker,
  }: {
    formId: string
    formTitle: string
    responseId: string
    timestamp: string
    formQuestionAnswers?: QuestionAnswer[]
    attachments?: Mail.Attachment[]
    autoReplyMailData: AutoReplyMailData
    agencyName: string
    hasStatusTracker: boolean
  }): ResultAsync<true, MailGenerationError | MailSendError> => {
    const defaultBody = DEFAULT_RESPONDENT_COPY_EMAIL.content.replace(
      '{agencyName}',
      agencyName,
    )

    const htmlData: EmailData = {
      emailBody: autoReplyMailData.body || defaultBody,
      formTitle,
      responseId,
      timestamp,
      formQuestionAnswers,
      ...(hasStatusTracker && {
        statusTrackerUrl: `${this.#appUrl}/${formId}/status/${responseId}`,
      }),
    }

    const senderName = autoReplyMailData.sender || agencyName
    const emailSender = `${senderName.replace('(', '\\(')} <${this.#senderMail}>`

    const emailSubject =
      autoReplyMailData.subject ||
      `Thank you for submitting ${formTitle} (${responseId})`

    return this.#sendEmailWithTemplate({
      emails: autoReplyMailData.email,
      formId,
      subject: emailSubject,
      htmlData,
      attachments,
      from: emailSender,
      emailType: EmailType.EmailConfirmation,
      actionName: 'sendRespondentCopyEmail',
      submissionId: responseId,
    })
  }
}

export default new MailService()
