import { StatusCodes } from 'http-status-codes'
import { ResultAsync } from 'neverthrow'

import { createLoggerWithLabel } from '../../config/logger'
import { ControllerHandler } from '../core/core.types'
import * as FormService from '../form/form.service'
import { checkFormIsEncryptModeOrMultirespondent } from '../submission/submission.utils'

import { getPaymentLogMeta } from './payment.service.utils'
import * as PaymentProofService from './payment-proof.service'
import * as PaymentService from './payments.service'

const logger = createLoggerWithLabel(module)
/**
 * Handler for GET /api/v3/payments/:formId/:paymentId/invoice/download
 * Receives Stripe webhooks and updates the database with transaction details.
 *
 * @returns 200 if webhook is successfully processed
 * @returns 404 if the PaymentId is not found
 * @returns 404 if the FormId is not found
 * @returns 404 if payment.completedPayment?.receiptUrl is not found
 */
export const downloadPaymentInvoice: ControllerHandler<{
  formId: string
  paymentId: string
}> = async (req, res) => {
  const { formId, paymentId } = req.params
  const logMeta = {
    action: 'downloadPaymentInvoice',
    formId,
    paymentId,
  }
  logger.info({
    message: 'downloadPaymentInvoice endpoint called',
    meta: logMeta,
  })

  return ResultAsync.combine([
    PaymentService.findPaymentById(paymentId),
    FormService.retrieveFullFormById(formId).andThen(
      checkFormIsEncryptModeOrMultirespondent,
    ),
  ])
    .andThen(([payment, populatedForm]) => {
      logger.info({
        message: 'Found paymentId in payment document',
        meta: {
          action: 'downloadPaymentInvoice',
          payment: getPaymentLogMeta(payment),
        },
      })

      return PaymentProofService.generatePaymentInvoiceUrl(
        payment,
        populatedForm,
      )
    })
    .map((pdfUrl) => {
      logger.info({
        message: `received generated payment invoice url, redirecting to ${pdfUrl}`,
        meta: {
          action: 'downloadPaymentInvoice',
          formId,
          paymentId,
        },
      })
      return res.redirect(pdfUrl)
    })
    .mapErr((error) => {
      logger.error({
        message: 'Error retrieving invoice',
        meta: {
          action: 'downloadPaymentInvoice',
          formId,
          paymentId,
        },
        error,
      })
      return res.status(StatusCodes.NOT_FOUND).json({
        message:
          'Your proof of payment could not be retrieved. Please try again later.',
      })
    })
}
