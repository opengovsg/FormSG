// Use 'stripe-event-types' for better type discrimination.
/// <reference types="stripe-event-types" />
import { GrowthBook } from '@growthbook/growthbook'
import { celebrate, Joi, Segments } from 'celebrate'
import {
  DISALLOW_CONNECT_NON_WHITELIST_STRIPE_ACCOUNT,
  ERROR_QUERY_PARAM_KEY,
  featureFlags,
} from 'formsg-shared/constants'
import {
  ConfirmPaymentDto,
  ErrorDto,
  GetPaymentInfoDto,
  IncompletePaymentsDto,
  ReconciliationEventsReportLine,
  ReconciliationReport,
} from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'
import { errAsync, okAsync, ResultAsync } from 'neverthrow'
import querystring from 'querystring'
import Stripe from 'stripe'

import { IPopulatedForm } from '../../../types'
import config from '../../config/config'
import { createLoggerWithLabel } from '../../config/logger'
import { stripe } from '../../loaders/stripe'
import { createReqMeta } from '../../utils/request'
import { InvalidDomainError } from '../auth/auth.errors'
import { ControllerHandler } from '../core/core.types'
import * as FormService from '../form/form.service'
import * as PendingSubmissionModel from '../pending-submission/pending-submission.service'
import { checkFormIsEncryptModeOrMultirespondent } from '../submission/submission.utils'

import { getPaymentLogMeta } from './payment.service.utils'
import { PaymentAccountInformationError } from './payments.errors'
import * as PaymentService from './payments.service'
import {
  PaymentServerConfirmationUnavailableError,
  StripeFetchError,
  StripeMetadataIncorrectEnvError,
  StripeMetadataInvalidError,
  StripeMetadataNotFormsgError,
} from './stripe.errors'
import * as StripeService from './stripe.service'
import { mapRouteError } from './stripe.utils'

const logger = createLoggerWithLabel(module)

export const checkPaymentReceiptStatus: ControllerHandler<{
  formId: string
  paymentId: string
}> = async (req, res) => {
  const { formId, paymentId } = req.params
  logger.info({
    message: 'getPaymentStatus endpoint called',
    meta: {
      action: 'getPaymentStatus',
      formId,
      paymentId,
    },
  })

  return PaymentService.findPaymentById(paymentId)
    .map((payment) => {
      logger.info({
        message: 'Found paymentId in payment document',
        meta: {
          action: 'checkPaymentReceiptStatus',
          payment: getPaymentLogMeta(payment),
        },
      })

      if (!payment.completedPayment?.receiptUrl) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ isReady: false, paymentDate: null })
      }
      return res.status(StatusCodes.OK).json({
        isReady: true,
        paymentDate: payment.completedPayment?.paymentDate,
      })
    })
    .mapErr(() => {
      return res.status(StatusCodes.NOT_FOUND).json({
        message:
          'Your proof of payment could not be retrieved. Please try again later.',
      })
    })
}

const _handleConnectOauthCallback: ControllerHandler<
  unknown,
  unknown,
  unknown,
  { code?: string; state: string }
> = async (req, res) => {
  const { code, state } = req.query
  // Step 0: Extract state parameter previously signed and stored in cookies.
  // Compare state values to ensure that no tampering has occurred.
  const { stripeState } = req.signedCookies
  if (state !== stripeState) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      message: 'Invalid state parameter',
    })
  }

  // Step 1: Retrieve formId from state.
  // Redirect user back to payments page if code is undefined
  const formId = state.split('.')[0]
  const redirectUrl = `${config.app.appUrl}/admin/form/${formId}/settings/payments`
  if (!code) {
    return res.redirect(redirectUrl)
  }

  // Step 2: Retrieve currently logged-in user.
  return (
    FormService.retrieveFullFormById(formId)
      .andThen(checkFormIsEncryptModeOrMultirespondent)
      .andThen((form) =>
        StripeService.exchangeCodeForAccessToken(code).andThen((token) => {
          // Step 4: Store access token in form.
          return StripeService.linkStripeAccountToForm(form, {
            accountId: token.stripe_user_id,
            publishableKey: token.stripe_publishable_key,
          })
        }),
      )
      .map(() => {
        // Step 5: Redirect back to settings page.
        return res.redirect(redirectUrl)
      })
      // Also redirect back to settings page if there is an error.
      .mapErr((error) => {
        logger.error({
          message: 'Error handling stripe oauth callback',
          meta: {
            action: 'handleConnectOauthCallback',
            ...createReqMeta(req),
          },
          error,
        })
        if (error.constructor === InvalidDomainError) {
          const queryString = querystring.stringify({
            [ERROR_QUERY_PARAM_KEY]:
              DISALLOW_CONNECT_NON_WHITELIST_STRIPE_ACCOUNT,
          })
          return res.redirect(redirectUrl + '?' + queryString)
        }
        return res.redirect(redirectUrl)
      })
  )
}

export const _handleConnectOauthCallbackForTest = _handleConnectOauthCallback

export const handleConnectOauthCallback = [
  celebrate({
    [Segments.QUERY]: Joi.object({
      code: Joi.string(),
      state: Joi.string().required(),
    }).unknown(true),
  }),
  _handleConnectOauthCallback,
] as ControllerHandler[]

const setPaymentGrowthbookAttributes = (
  form: IPopulatedForm,
  growthbook?: GrowthBook,
): void => {
  void growthbook?.setAttributes({
    ...growthbook.getAttributes(),
    formId: form._id.toString(),
    adminEmail: form.admin.email,
    adminAgency: form.admin.agency?.shortName,
  })
}

export const getPaymentInfo: ControllerHandler<
  { paymentId: string },
  GetPaymentInfoDto | ErrorDto
> = async (req, res) => {
  const { paymentId } = req.params

  const logMeta = {
    action: 'getPaymentInfo',
    paymentId,
  }

  logger.info({
    message: 'getPaymentInfo endpoint called',
    meta: logMeta,
  })

  return PaymentService.findPaymentById(paymentId)
    .andThen((payment) => {
      return PendingSubmissionModel.findPendingSubmissionById(
        payment.pendingSubmissionId,
      )
        .andThen((submission) =>
          FormService.retrieveFullFormById(submission.form),
        )
        .andThen(checkFormIsEncryptModeOrMultirespondent) // Payment-capable modes
        .andThen((form) => {
          const stripeAccount = payment.targetAccountId
          // Early termination to prevent consumption of QPS limit to stripe
          if (stripeAccount !== form.payments_channel.target_account_id) {
            logger.error({
              message:
                'Target stripe account for this form has changed, unable to get payment info',
              meta: logMeta,
            })
            return errAsync(new PaymentAccountInformationError())
          }

          const paymentIntentId = payment.paymentIntentId
          return ResultAsync.fromPromise(
            stripe.paymentIntents.retrieve(paymentIntentId, {
              stripeAccount,
            }),
            (error) => {
              logger.error({
                message: 'Calling stripe.paymentIntents.retrieve failed',
                meta: {
                  ...logMeta,
                  paymentIntentId,
                  error,
                },
              })
              return new StripeFetchError(
                'Your payment details could not be loaded. Refresh the page and try again.',
              )
            },
          ).map((paymentIntent) => {
            const paymentIsActionable = !['succeeded', 'canceled'].includes(
              paymentIntent.status,
            )
            setPaymentGrowthbookAttributes(form, req.growthbook)
            const fullInfoFormat =
              req.growthbook?.getFeatureValue<boolean>(
                featureFlags.paymentInfoFormat,
                true,
              ) ?? true
            const useServerConfirmation =
              req.growthbook?.getFeatureValue<boolean>(
                featureFlags.paymentServerConfirmation,
                false,
              ) ?? false
            return res.status(StatusCodes.OK).json({
              ...((paymentIsActionable || fullInfoFormat) &&
              paymentIntent.client_secret
                ? { client_secret: paymentIntent.client_secret }
                : {}),
              status: paymentIntent.status,
              description: paymentIntent.description,
              use_server_confirmation: useServerConfirmation,
              publishableKey: form.payments_channel.publishable_key,
              submissionId: payment.pendingSubmissionId,
              products: payment.products,
              amount: payment.amount,
              // Empty {} is returned for backwards compatibility during migration.
              // Can be removed after set-payment-fields-snapshot.js script has been completely executed
              payment_fields_snapshot: payment.payment_fields_snapshot || {},
            })
          })
        })
    })
    .mapErr((error) => {
      const { errorMessage, statusCode } = mapRouteError(error)
      return res.status(statusCode).json({ message: errorMessage })
    })
}

export const validateConfirmPaymentParams = celebrate({
  [Segments.BODY]: Joi.object().keys({
    paymentMethodId: Joi.string()
      .required()
      .pattern(/^pm_[a-zA-Z0-9]+$/),
  }),
})

/**
 * Handler for POST /payments/:paymentId/confirm
 * Confirms the payment intent for this payment on the server with the given
 * payment method.
 *
 * @returns 200 with the resulting payment intent status
 * @returns 400 if the payment method was declined or invalid
 * @returns 404 if the payment does not exist or server confirmation is disabled
 * @returns 409 if the payment intent can no longer be confirmed
 * @returns 500 if an unexpected error occurs
 */
export const handleConfirmPayment: ControllerHandler<
  { paymentId: string },
  ConfirmPaymentDto | ErrorDto,
  { paymentMethodId: string }
> = (req, res) => {
  const { paymentId } = req.params
  const { paymentMethodId } = req.body

  const logMeta = {
    action: 'handleConfirmPayment',
    paymentId,
  }

  logger.info({
    message: 'handleConfirmPayment endpoint called',
    meta: logMeta,
  })

  return PaymentService.findPaymentById(paymentId)
    .andThen((payment) =>
      PendingSubmissionModel.findPendingSubmissionById(
        payment.pendingSubmissionId,
      )
        .andThen((submission) =>
          FormService.retrieveFullFormById(submission.form),
        )
        .andThen(checkFormIsEncryptModeOrMultirespondent)
        .andThen((form) => {
          const stripeAccount = payment.targetAccountId
          if (stripeAccount !== form.payments_channel.target_account_id) {
            logger.error({
              message:
                'Target stripe account for this form has changed, unable to confirm payment',
              meta: logMeta,
            })
            return errAsync(new PaymentAccountInformationError())
          }

          setPaymentGrowthbookAttributes(form, req.growthbook)
          const useServerConfirmation =
            req.growthbook?.getFeatureValue<boolean>(
              featureFlags.paymentServerConfirmation,
              false,
            ) ?? false
          if (!useServerConfirmation) {
            logger.warn({
              message:
                'Server-side confirmation requested while the feature is disabled',
              meta: logMeta,
            })
            return errAsync(new PaymentServerConfirmationUnavailableError())
          }

          const applyFormMcc =
            req.growthbook?.getFeatureValue<boolean>(
              featureFlags.paymentFormMcc,
              false,
            ) ?? false

          return StripeService.confirmPaymentIntentWithPaymentMethod({
            paymentIntentId: payment.paymentIntentId,
            paymentMethodId,
            stripeAccount,
            mccByCardBrand: applyFormMcc
              ? (form.payments_channel.mcc_by_card_brand ?? {})
              : {},
            returnUrl: `${config.app.appUrl}/${form._id}/payment/${paymentId}`,
          })
        }),
    )
    .map((paymentIntent) => {
      const paymentIsActionable = !['succeeded', 'canceled'].includes(
        paymentIntent.status,
      )
      return res.status(StatusCodes.OK).json({
        status: paymentIntent.status,
        ...(paymentIsActionable && paymentIntent.client_secret
          ? { client_secret: paymentIntent.client_secret }
          : {}),
      })
    })
    .mapErr((error) => {
      const { errorMessage, statusCode } = mapRouteError(error)
      return res.status(statusCode).json({ message: errorMessage })
    })
}

/**
 * Handler for GET /payments/reconcile/incompletePayments
 * Retrieves payments that are in Pending or Failed states
 *
 * @returns 200 with found payment records
 * @returns 500 if there were unexpected errors in retrieving payment data
 */
export const getIncompletePayments: ControllerHandler<
  never,
  IncompletePaymentsDto | ErrorDto
> = (_req, res) => {
  return PaymentService.getIncompletePayments()
    .andThen((payments) =>
      ResultAsync.combine(
        payments.map((payment) =>
          okAsync({
            stripeAccount: payment.targetAccountId,
            paymentId: payment._id,
          }),
        ),
      ),
    )
    .map((paymentMetas) => {
      return res.status(StatusCodes.OK).json(paymentMetas)
    })
    .mapErr((error) => {
      return res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: error.message })
    })
}

/**
 * Handler for POST /payments/reconcile/account/:stripeAccount?maxAgeHrs=<number>
 * Fetches undelivered stripe webhooks and replays event for the supplied account
 *
 * @param {string} stripeAccount the Stripe account id of the account to be reconciles
 * @body {string[]} paymentIds the list of payment ids to reconcile
 * @query {number} (optional) maxAgeHrs the max age of events to attempt reconciliation for, in hours before now; if omitted, it is treated as infinite
 *
 * @returns 200 with two report arrays, one for event processing and another for payment status verification
 * @returns 500 if there were unexpected errors in retrieving data from Stripe
 */
export const reconcileAccount: ControllerHandler<
  { stripeAccount: string },
  ReconciliationReport | ErrorDto,
  { paymentIds: string[] },
  { maxAgeHrs?: number }
> = (req, res) => {
  const { stripeAccount } = req.params
  const { paymentIds } = req.body
  const { maxAgeHrs } = req.query

  const logMeta = {
    action: 'reconcileAccount',
    stripeAccount,
    paymentIds,
    maxAgeHrs,
  }

  logger.info({
    message: 'Reconciling account started',
    meta: logMeta,
  })

  const eventsReport: ReconciliationEventsReportLine[] = []

  return StripeService.getUndeliveredStripeEventsForAccount(
    stripeAccount,
    maxAgeHrs,
  )
    .forEach(async (event) => {
      logger.info({
        message: 'Started processing Stripe event while reconciling account',
        meta: { ...logMeta, event },
      })

      await StripeService.handleStripeEvent(
        event as Stripe.DiscriminatedEvent,
        req.growthbook,
      )
        .andThen(() => {
          logger.warn({
            message:
              'Successfully processed Stripe event while reconciling account',
            meta: { ...logMeta, event },
          })
          eventsReport.push({ event })
          return okAsync(undefined)
        })
        .orElse((error) => {
          if (
            error instanceof StripeMetadataIncorrectEnvError ||
            error instanceof StripeMetadataNotFormsgError ||
            error instanceof StripeMetadataInvalidError
          ) {
            // Intercept this as it is not really an error.
            // StripeMetadataIncorrectEnvError: the request will be processed by another environment server.
            // StripeMetadataNotFormsgError: Agencies are using the Stripe account to process payments outside of FormSG.
            // StripeMetadataInvalidError: Agencies are using the Stripe account to process payments outside of FormSG.
            return okAsync(undefined)
          }
          logger.error({
            message: 'Failed to process Stripe event while reconciling account',
            meta: { ...logMeta, event },
            error,
          })
          eventsReport.push({
            event,
            error: error.message,
          })
          return okAsync(undefined)
        })
    })
    .andThen(() =>
      // Validate all the associated payments with Stripe
      ResultAsync.combineWithAllErrors(
        paymentIds.map(StripeService.verifyPaymentStatusWithStripe),
      ),
    )
    .match(
      (reconciliationReport) =>
        res.status(StatusCodes.OK).json({ eventsReport, reconciliationReport }),
      (errors) => {
        const errorsAsArray = errors instanceof Array ? errors : [errors]
        const message = errorsAsArray.map((error) => error.message).join('; ')
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message })
      },
    )
}
