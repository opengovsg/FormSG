import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ConditionInterface, GrowthBook } from '@growthbook/growthbook'
import { ObjectId } from 'bson'
import { featureFlags } from 'formsg-shared/constants/feature-flags'
import { FormResponseMode } from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'
import { okAsync } from 'neverthrow'
import Stripe from 'stripe'

import { stripe } from 'src/app/loaders/stripe'
import {
  IPaymentSchema,
  IPendingSubmissionSchema,
  IPopulatedForm,
} from 'src/types'

import * as FormService from '../../form/form.service'
import * as PendingSubmissionService from '../../pending-submission/pending-submission.service'
import * as PaymentService from '../payments.service'
import * as StripeController from '../stripe.controller'
import * as StripeService from '../stripe.service'

jest.mock('../../form/form.service')
jest.mock('../../pending-submission/pending-submission.service')
jest.mock('../payments.service')
jest.mock('../stripe.service')

const MockFormService = jest.mocked(FormService)
const MockPendingSubmissionService = jest.mocked(PendingSubmissionService)
const MockPaymentService = jest.mocked(PaymentService)
const MockStripeService = jest.mocked(StripeService)

const TARGETED_FORM_ID = new ObjectId().toHexString()
const OTHER_FORM_ID = new ObjectId().toHexString()
const PAYMENT_ID = new ObjectId().toHexString()
const PENDING_SUBMISSION_ID = new ObjectId().toHexString()
const TARGET_ACCOUNT_ID = 'acct_test'
const TARGETED_ADMIN_EMAIL = 'targeted-admin@example.com'
const OTHER_ADMIN_EMAIL = 'other-admin@example.com'

const createGrowthbook = (
  condition: ConditionInterface = {
    formId: { $in: [TARGETED_FORM_ID] },
  },
) =>
  new GrowthBook({
    features: {
      [featureFlags.paymentServerConfirmation]: {
        defaultValue: true,
        rules: [{ condition, force: true }, { force: false }],
      },
    },
  })

const arrangeForm = (formId: string, adminEmail = OTHER_ADMIN_EMAIL) => {
  MockPaymentService.findPaymentById.mockReturnValue(
    okAsync({
      _id: PAYMENT_ID,
      pendingSubmissionId: PENDING_SUBMISSION_ID,
      targetAccountId: TARGET_ACCOUNT_ID,
      paymentIntentId: 'pi_test',
    } as unknown as IPaymentSchema),
  )
  MockPendingSubmissionService.findPendingSubmissionById.mockReturnValue(
    okAsync({ form: formId } as unknown as IPendingSubmissionSchema),
  )
  MockFormService.retrieveFullFormById.mockReturnValue(
    okAsync({
      _id: new ObjectId(formId),
      responseMode: FormResponseMode.Encrypt,
      admin: { email: adminEmail, agency: { shortName: 'test' } },
      payments_channel: {
        target_account_id: TARGET_ACCOUNT_ID,
        publishable_key: 'pk_test',
      },
    } as unknown as IPopulatedForm),
  )
}

describe('stripe.controller growthbook targeting', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('getPaymentInfo', () => {
    beforeEach(() => {
      jest.spyOn(stripe.paymentIntents, 'retrieve').mockResolvedValue({
        status: 'requires_payment_method',
        client_secret: 'pi_test_secret',
      } as unknown as Stripe.Response<Stripe.PaymentIntent>)
    })

    it('should enable server confirmation for a form targeted by formId', async () => {
      arrangeForm(TARGETED_FORM_ID)
      const mockReq = expressHandler.mockRequest({
        params: { paymentId: PAYMENT_ID },
        others: { growthbook: createGrowthbook() },
      })
      const mockRes = expressHandler.mockResponse()

      await StripeController.getPaymentInfo(mockReq, mockRes, jest.fn())

      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.OK)
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ use_server_confirmation: true }),
      )
    })

    it('should enable server confirmation for a form whose admin is targeted by adminEmail', async () => {
      arrangeForm(OTHER_FORM_ID, TARGETED_ADMIN_EMAIL)
      const mockReq = expressHandler.mockRequest({
        params: { paymentId: PAYMENT_ID },
        others: {
          growthbook: createGrowthbook({
            adminEmail: { $in: [TARGETED_ADMIN_EMAIL] },
          }),
        },
      })
      const mockRes = expressHandler.mockResponse()

      await StripeController.getPaymentInfo(mockReq, mockRes, jest.fn())

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ use_server_confirmation: true }),
      )
    })

    it('should not enable server confirmation for a form outside the targeting', async () => {
      arrangeForm(OTHER_FORM_ID)
      const mockReq = expressHandler.mockRequest({
        params: { paymentId: PAYMENT_ID },
        others: { growthbook: createGrowthbook() },
      })
      const mockRes = expressHandler.mockResponse()

      await StripeController.getPaymentInfo(mockReq, mockRes, jest.fn())

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ use_server_confirmation: false }),
      )
    })
  })

  describe('handleConfirmPayment', () => {
    it('should confirm on the server for a form targeted by formId', async () => {
      arrangeForm(TARGETED_FORM_ID)
      MockStripeService.confirmPaymentIntentWithPaymentMethod.mockReturnValue(
        okAsync({ status: 'succeeded' } as Stripe.PaymentIntent),
      )
      const mockReq = expressHandler.mockRequest({
        params: { paymentId: PAYMENT_ID },
        body: { paymentMethodId: 'pm_test' },
        others: { growthbook: createGrowthbook() },
      })
      const mockRes = expressHandler.mockResponse()

      await StripeController.handleConfirmPayment(mockReq, mockRes, jest.fn())

      expect(
        MockStripeService.confirmPaymentIntentWithPaymentMethod,
      ).toHaveBeenCalledTimes(1)
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.OK)
    })

    it('should refuse to confirm for a form outside the targeting', async () => {
      arrangeForm(OTHER_FORM_ID)
      const mockReq = expressHandler.mockRequest({
        params: { paymentId: PAYMENT_ID },
        body: { paymentMethodId: 'pm_test' },
        others: { growthbook: createGrowthbook() },
      })
      const mockRes = expressHandler.mockResponse()

      await StripeController.handleConfirmPayment(mockReq, mockRes, jest.fn())

      expect(
        MockStripeService.confirmPaymentIntentWithPaymentMethod,
      ).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
    })
  })
})
