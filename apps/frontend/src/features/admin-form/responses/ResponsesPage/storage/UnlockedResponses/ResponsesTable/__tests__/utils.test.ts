import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import {
  AdminFormDto,
  BasicField,
  FormFieldDto,
  FormResponseMode,
  SubmissionMetadata,
  WorkflowStatus,
} from 'formsg-shared/types'
import { centsToDollars } from 'formsg-shared/utils/payments'

import i18n from '~/i18n/i18n'

import {
  getFieldColumnSources,
  getIsPaymentsForm,
  getNetAmount,
  getReminderButtonState,
  getResponseCells,
  isSameFieldColumnSources,
} from '../utils'

describe('getIsPaymentsForm', () => {
  it('should return false when form is undefined', () => {
    // Act
    const result = getIsPaymentsForm(undefined)
    // Assert
    expect(result).toBe(false)
  })

  it('should return false for a non-payments-capable form', () => {
    // Arrange
    const form = {
      responseMode: FormResponseMode.Email,
    } as AdminFormDto
    // Act
    const result = getIsPaymentsForm(form)
    // Assert
    expect(result).toBe(false)
  })

  it('should return payments_field.enabled for an Encrypt form', () => {
    // Arrange
    const form = {
      responseMode: FormResponseMode.Encrypt,
      payments_field: { enabled: true },
    } as AdminFormDto
    // Act
    const result = getIsPaymentsForm(form)
    // Assert
    expect(result).toBe(true)
  })

  it('should return payments_field.enabled for a Multirespondent form', () => {
    // Arrange
    const form = {
      responseMode: FormResponseMode.Multirespondent,
      payments_field: { enabled: true },
    } as AdminFormDto
    // Act
    const result = getIsPaymentsForm(form)
    // Assert
    expect(result).toBe(true)
  })

  it('should return false when a Multirespondent form has payments disabled', () => {
    // Arrange
    const form = {
      responseMode: FormResponseMode.Multirespondent,
      payments_field: { enabled: false },
    } as AdminFormDto
    // Act
    const result = getIsPaymentsForm(form)
    // Assert
    expect(result).toBe(false)
  })
})

describe('getNetAmount', () => {
  it('should return empty string when no payments are provided', () => {
    // Arrange
    const nullInput = null
    // Act
    const result = getNetAmount(nullInput)
    // Assert
    expect(result).toBe('')
  })

  it('should return empty string when no there is no transaction fees', () => {
    // Arrange
    const emptyObjectInput = {} as SubmissionMetadata['payments']
    // Act
    const result = getNetAmount(emptyObjectInput)
    // Assert
    expect(result).toBe('')
  })

  it('should return 0 when traansaction fee is < 0', () => {
    // Arrange
    const zeroTransactionFee = {
      transactionFee: -1,
    } as SubmissionMetadata['payments']
    // Act
    const result = getNetAmount(zeroTransactionFee)
    // Assert
    expect(result).toBe('')
  })

  it('should display as estimates when payment is not final', () => {
    // Arrange
    const zeroTransactionFee = {
      transactionFee: 0,
      paymentAmt: 100,
      payoutDate: null,
    } as SubmissionMetadata['payments']
    // Act
    const result = getNetAmount(zeroTransactionFee)
    // Assert
    expect(result).toContain('Est')
  })

  it('should not display as estimate when payout is provided', () => {
    // Arrange
    const zeroTransactionFee = {
      transactionFee: 0,
      paymentAmt: 100,
      payoutDate: Date(),
    } as SubmissionMetadata['payments']
    // Act
    const result = getNetAmount(zeroTransactionFee)
    // Assert
    expect(result).not.toContain('Est')
  })

  it('should return gross amount if transaction fee is 0', () => {
    // Arrange
    const EXPECTED_PAYMENT_AMOUNT = 123
    const zeroTransactionFee = {
      transactionFee: 0,
      paymentAmt: EXPECTED_PAYMENT_AMOUNT,
      payoutDate: Date(),
    } as SubmissionMetadata['payments']
    // Act
    const result = getNetAmount(zeroTransactionFee)
    // Assert
    expect(result).toContain(centsToDollars(EXPECTED_PAYMENT_AMOUNT))
  })
})

describe('getReminderButtonState', () => {
  const pending: SubmissionMetadata['mrf'] = {
    workflowStatus: WorkflowStatus.PENDING,
    workflowCurrentStepNumber: 1,
    workflowNumTotalSteps: 3,
    lastSubmittedAt: undefined,
    hasNextStepRecipientEmails: true,
  }

  it('enables the reminder for a pending step with recipients', () => {
    expect(getReminderButtonState(pending)).toBe('enabled')
  })

  it('disables the reminder once the workflow is stopped', () => {
    expect(
      getReminderButtonState({
        ...pending!,
        stoppedAt: '2026-10-07T08:00:00.000Z',
      }),
    ).toBe('disabled')
  })

  it('hides the reminder when the step has no recipients', () => {
    expect(
      getReminderButtonState({
        ...pending!,
        hasNextStepRecipientEmails: false,
      }),
    ).toBe('hidden')
  })

  it('hides the reminder once the workflow is no longer pending', () => {
    expect(
      getReminderButtonState({
        ...pending!,
        workflowStatus: WorkflowStatus.APPROVED,
      }),
    ).toBe('hidden')
  })
})

describe('getFieldColumnSources', () => {
  const formField = (
    _id: string,
    title: string,
    fieldType = BasicField.ShortText,
  ) => ({ _id, title, fieldType }) as FormFieldDto
  const response = (
    _id: string,
    question: string,
    fieldType = BasicField.ShortText,
  ): FormField => ({ _id, question, fieldType, answer: 'answer' })

  it("lists the form's answerable fields in form order", () => {
    const result = getFieldColumnSources({
      formFields: [
        formField('name', 'Name'),
        formField('intro', 'Intro', BasicField.Section),
        formField('email', 'Email', BasicField.Email),
      ],
      submissionIdsNewestFirst: [],
    })

    expect(result).toEqual([
      { id: 'name', title: 'Name', fieldType: BasicField.ShortText },
      { id: 'email', title: 'Email', fieldType: BasicField.Email },
    ])
  })

  it('keeps a deleted field that a submission answered, after the current fields', () => {
    const result = getFieldColumnSources({
      formFields: [formField('name', 'Name')],
      responsesBySubmissionId: new Map([
        ['s1', [response('name', 'Name'), response('phone', 'Phone')]],
      ]),
      submissionIdsNewestFirst: ['s1'],
    })

    expect(result.map(({ id }) => id)).toEqual(['name', 'phone'])
    expect(result[1].title).toBe('Phone')
  })

  it('titles a deleted field with the question from the newest submission', () => {
    const result = getFieldColumnSources({
      formFields: [],
      responsesBySubmissionId: new Map([
        ['old', [response('phone', 'Phone number')]],
        ['new', [response('phone', 'Mobile number')]],
      ]),
      submissionIdsNewestFirst: ['new', 'old'],
    })

    expect(result).toEqual([
      { id: 'phone', title: 'Mobile number', fieldType: BasicField.ShortText },
    ])
  })

  it('skips headers and non-answerable deleted fields', () => {
    const result = getFieldColumnSources({
      formFields: [],
      responsesBySubmissionId: new Map([
        [
          's1',
          [
            { ...response('header', 'Section'), isHeader: true },
            response('statement', 'Read this', BasicField.Statement),
          ],
        ],
      ]),
      submissionIdsNewestFirst: ['s1'],
    })

    expect(result).toEqual([])
  })
})

describe('getResponseCells', () => {
  const response = (overrides: Partial<FormField>) =>
    ({
      _id: 'a',
      question: 'A',
      fieldType: BasicField.ShortText,
      answer: 'first',
      ...overrides,
    }) as FormField

  it('keys cell text by field, keeping the first response for a field', () => {
    const cells = getResponseCells(
      [
        response({}),
        response({ answer: 'second' }),
        response({
          _id: 'b',
          fieldType: BasicField.Checkbox,
          answer: undefined,
          answerArray: ['x', 'y'],
        }),
      ],
      i18n.t,
    )

    expect(cells.get('a')).toBe('first')
    expect(cells.get('b')).toBe('x; y')
  })

  it('builds the cells once per responses array', () => {
    const responses = [response({})]

    expect(getResponseCells(responses, i18n.t)).toBe(
      getResponseCells(responses, i18n.t),
    )
    expect(getResponseCells([response({})], i18n.t)).not.toBe(
      getResponseCells(responses, i18n.t),
    )
  })
  it('rebuilds the cells when the translation function changes', () => {
    const responses = [
      response({ fieldType: BasicField.Signature, answer: 'draw;' }),
    ]
    const otherT = (() => 'translated') as unknown as typeof i18n.t

    expect(getResponseCells(responses, i18n.t).get('a')).toBe(
      'Signature captured.',
    )
    expect(getResponseCells(responses, otherT).get('a')).toBe('translated')
  })
})

describe('isSameFieldColumnSources', () => {
  const source = { id: 'a', title: 'A', fieldType: BasicField.ShortText }

  it('matches sources with the same ids, titles and types in order', () => {
    expect(isSameFieldColumnSources([source], [{ ...source }])).toBe(true)
    expect(
      isSameFieldColumnSources([source], [{ ...source, title: 'Renamed' }]),
    ).toBe(false)
    expect(isSameFieldColumnSources([source], [source, source])).toBe(false)
  })
})
