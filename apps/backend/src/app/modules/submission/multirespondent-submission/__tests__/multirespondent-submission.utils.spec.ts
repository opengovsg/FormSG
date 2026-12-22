import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import type { FieldResponsesV4 } from '@opengovsg/formsg-sdk'
import { ObjectId } from 'bson'
import { CLIENT_CHECKBOX_OTHERS_INPUT_VALUE } from 'formsg-shared/constants/form'
import {
  BasicField,
  FieldResponsesV3,
  FormAuthType,
  FormFieldDto,
  FormWorkflowStepConditional,
  FormWorkflowStepDto,
  LogicConditionState,
  LogicDto,
  LogicIfValue,
  LogicType,
  LongTextResponseV3,
  MyInfoAttribute,
  MyInfoChildAttributes,
  ShortTextResponseV3,
  SignatureVectorArray,
  SubmissionType,
  WorkflowEventType,
  WorkflowStatus,
  WorkflowType,
} from 'formsg-shared/types'
import { getVisibleFieldIdsV4 } from 'formsg-shared/utils/flatten-v4-to-v1'
import { omit } from 'lodash'
import moment from 'moment-timezone'
import { ok } from 'neverthrow'

import { convertToSignaturePngDataUri } from 'src/app/utils/convert-vector-array-to-png'
import {
  FormFieldSchema,
  IAddressCompoundFieldSchema,
  IAttachmentFieldSchema,
  ICheckboxFieldSchema,
  IEmailFieldSchema,
  INumberFieldSchema,
  IPopulatedForm,
  IShortTextFieldSchema,
  ISignatureFieldSchema,
  ITableFieldSchema,
  MultirespondentSubmissionData,
} from 'src/types'
import { ParsedClearFormFieldResponsesV4 } from 'src/types/api'

import * as fieldValidation from '../../../../utils/field-validation'
import { MyInfoHashDidNotMatchError } from '../../../myinfo/myinfo.errors'
import { getMyInfoChildHashKey } from '../../../myinfo/myinfo.util'
import { ValidateFieldErrorV4 } from '../../submission.errors'
import {
  adaptV4ResponsesForMyInfoHashCheck,
  buildMrfResponseJson,
  createMultirespondentSubmissionDto,
  createPublicMultirespondentSubmissionDto,
  extractRespondentCopyEmailDatas,
  getQuestionAnswerPairsForMultipleFields,
  reconcileChildTypesWithChildTypeAnswers,
  retrieveWorkflowStepEmailAddresses,
  validateMrfFieldResponses,
} from '../multirespondent-submission.utils'

describe('multirespondent-submission.utils', () => {
  const WORKFLOW_STEP_1: FormWorkflowStepDto = {
    _id: 'step_1_id',
    workflow_type: WorkflowType.Static,
    emails: ['example@example.com'],
    edit: [],
  }

  describe('extractRespondentCopyEmailDatas', () => {
    it('should return email data for only current step email fields with auto reply enabled and has answer', () => {
      // Arrange
      const inactiveEmailField = new ObjectId().toHexString()
      const activeEmailField = new ObjectId().toHexString()
      const activeEmailFieldNoAnswer = new ObjectId().toHexString()
      const activeEmailFieldNoAutoReply = new ObjectId().toHexString()
      const shortTextFieldId = new ObjectId().toHexString()
      const autoReplyOptionDefaults = {
        autoReplySubject: 'Test Subject',
        autoReplySender: 'Test Sender',
        autoReplyMessage: 'Test Body',
        includeFormSummary: true,
        hasAutoReply: true,
      }
      const formFields = [
        generateDefaultField(BasicField.Email, {
          _id: inactiveEmailField,
          autoReplyOptions: autoReplyOptionDefaults,
        }),
        generateDefaultField(BasicField.Email, {
          _id: activeEmailField,
          autoReplyOptions: autoReplyOptionDefaults,
        }),
        generateDefaultField(BasicField.Email, {
          _id: activeEmailFieldNoAnswer,
          autoReplyOptions: autoReplyOptionDefaults,
        }),
        generateDefaultField(BasicField.ShortText, {
          _id: shortTextFieldId,
          autoReplyOptions: autoReplyOptionDefaults,
        }),
        generateDefaultField(BasicField.Email, {
          _id: activeEmailFieldNoAutoReply,
          autoReplyOptions: {
            ...autoReplyOptionDefaults,
            hasAutoReply: false,
          },
        }),
      ]

      // Act
      const result = extractRespondentCopyEmailDatas({
        responses: {
          [inactiveEmailField]: {
            fieldType: BasicField.Email,
            answer: {
              value: 'notexpectedsinceinactive@email.com',
            },
          },
          [activeEmailField]: {
            fieldType: BasicField.Email,
            answer: {
              value: 'expected@email.com',
            },
          },
          [shortTextFieldId]: {
            fieldType: BasicField.ShortText,
            answer: 'short text answer',
          },
          [activeEmailFieldNoAutoReply]: {
            fieldType: BasicField.Email,
            answer: { value: 'notexpectedsincenoautoReply@email.com' },
          },
        },
        formFields,
        currentStepActiveFields: [
          activeEmailField,
          shortTextFieldId,
          activeEmailFieldNoAnswer,
          activeEmailFieldNoAutoReply,
        ],
      })

      // Assert
      expect(result).toEqual([
        {
          email: 'expected@email.com',
          subject: 'Test Subject',
          sender: 'Test Sender',
          body: 'Test Body',
          includeFormSummary: true,
        },
      ])
    })
  })

  describe('createPublicMultirespondentSubmissionDto', () => {
    const getAllTypesFormFieldsWithDropdownOptionsToRecipientsMap = () => {
      return Object.values(BasicField).map((fieldType) => {
        if (fieldType === BasicField.Dropdown) {
          return generateDefaultField(BasicField.Dropdown, {
            optionsToRecipientsMap: {
              'Option 1': ['recipient1@example.com', 'recipient2@example.com'],
              'Option 2': ['recipient3@example.com'],
            },
          })
        }
        return generateDefaultField(fieldType)
      })
    }

    it('should create a public multirespondent submission DTO sucessfully with workflow and form fields stripped', () => {
      // Arrange
      const formFields =
        getAllTypesFormFieldsWithDropdownOptionsToRecipientsMap()
      const dropdownField = formFields.find(
        (field) => field.fieldType === BasicField.Dropdown,
      )
      const emailField = formFields.find(
        (field) => field.fieldType === BasicField.Email,
      )
      const yesNoField = formFields.find(
        (field) => field.fieldType === BasicField.YesNo,
      )
      const shortTextField = formFields.find(
        (field) => field.fieldType === BasicField.ShortText,
      )
      const workflow = [
        {
          _id: new ObjectId(),
          workflow_type: WorkflowType.Static,
          emails: [], // Step 1 does not have emails, since anyone with form link is the step
          edit: [],
        },
        {
          _id: new ObjectId(),
          workflow_type: WorkflowType.Static,
          emails: ['test@open.gov.sg', 'test2@open.gov.sg'],
          edit: [emailField?.id],
          step_name: 'Static step where emails should be stripped',
        },
        {
          _id: new ObjectId(),
          workflow_type: WorkflowType.Dynamic,
          field: emailField?._id,
          edit: [dropdownField?._id],
        },
        {
          _id: new ObjectId(),
          workflow_type: WorkflowType.Conditional,
          conditional_field: dropdownField?._id,
          edit: [yesNoField?._id, shortTextField?._id],
          approval_field: yesNoField?._id,
        } as FormWorkflowStepConditional,
      ]
      const submittedSteps = [
        {
          isApproval: false,
          submittedAt: '2024-01-01T00:00:00.000Z',
        },
        {
          isApproval: false,
          submittedAt: '2024-01-02T00:00:00.000Z',
        },
      ]
      const createdDate = new Date()
      const submissionData = {
        submissionType: SubmissionType.Multirespondent,
        _id: new ObjectId(),
        created: createdDate,
        submissionPublicKey: 'some public key',
        encryptedSubmissionSecretKey: 'some encrypted secret key',
        encryptedContent: 'some encrypted content',
        workflow,
        workflowStep: 1,
        form_fields: formFields,
        form_logics: [],
        attachmentMetadata: {},
        version: 3,
        mrfVersion: 3,
        submittedSteps,
      } as unknown as MultirespondentSubmissionData
      const attachmentPresignedUrls = {
        someSubmissionId: 'some presigned url',
      }

      // Act
      const actual = createPublicMultirespondentSubmissionDto(
        submissionData,
        attachmentPresignedUrls,
      )

      // Assert
      expect(actual).toEqual({
        refNo: submissionData._id,
        submissionTime: moment(submissionData.created)
          .tz('Asia/Singapore')
          .format('ddd, D MMM YYYY, hh:mm:ss A'),
        submissionPublicKey: submissionData.submissionPublicKey,
        encryptedContent: submissionData.encryptedContent,
        encryptedSubmissionSecretKey:
          submissionData.encryptedSubmissionSecretKey,
        attachmentMetadata: attachmentPresignedUrls,
        submissionType: SubmissionType.Multirespondent,
        workflow: submissionData.workflow.map((step) =>
          step.workflow_type === WorkflowType.Static
            ? omit(step, 'emails')
            : step,
        ),
        form_fields: submissionData.form_fields.map((field) =>
          field.fieldType === BasicField.Dropdown
            ? omit(field, 'optionsToRecipientsMap')
            : field,
        ),
        form_logics: submissionData.form_logics,
        version: submissionData.version,
        workflowStep: submissionData.workflowStep,
        mrfVersion: submissionData.mrfVersion,
        mrfMeta: {
          workflowCurrentStepNumber: submittedSteps.length,
          workflowNumTotalSteps: 4,
          workflowStatus: WorkflowStatus.PENDING,
          lastSubmittedAt:
            submittedSteps[submittedSteps.length - 1].submittedAt,
          hasNextStepRecipientEmails: false,
        },
      })

      expect(actual).not.toHaveProperty('submittedSteps', expect.anything())

      const dropdownFf = actual.form_fields.find(
        (field) => field.fieldType === BasicField.Dropdown,
      )
      expect(dropdownFf).toBeDefined()
      expect(dropdownFf).not.toContainKey('optionsToRecipientsMap')

      const staticWorkflowStep = actual.workflow.find(
        (step) => step.workflow_type === WorkflowType.Static,
      )
      expect(staticWorkflowStep).toBeDefined()
      expect(staticWorkflowStep).not.toContainKey('emails')
    })

    it('should never expose encryptedStepToken in the public DTO', () => {
      // Arrange
      const submissionData = {
        submissionType: SubmissionType.Multirespondent,
        _id: new ObjectId(),
        created: new Date(),
        submissionPublicKey: 'some public key',
        encryptedSubmissionSecretKey: 'some encrypted secret key',
        encryptedContent: 'some encrypted content',
        encryptedStepToken: 'some encrypted step token',
        workflow: [],
        workflowStep: 1,
        form_fields: [],
        form_logics: [],
        attachmentMetadata: {},
        version: 3,
        mrfVersion: 3,
      } as unknown as MultirespondentSubmissionData

      // Act
      const actual = createPublicMultirespondentSubmissionDto(
        submissionData,
        {},
      )

      // Assert
      expect(actual.encryptedStepToken).toBeUndefined()
      expect(JSON.stringify(actual)).not.toContain('encryptedStepToken')
    })

    it('should never expose workflow events in the public DTO', () => {
      // Arrange
      const submissionData = {
        submissionType: SubmissionType.Multirespondent,
        _id: new ObjectId(),
        created: new Date(),
        workflow: [],
        workflowStep: 1,
        form_fields: [],
        form_logics: [],
        attachmentMetadata: {},
        version: 3,
        mrfVersion: 3,
        workflowEvents: [
          {
            type: WorkflowEventType.ReminderSent,
            actorId: new ObjectId(),
            actorEmail: 'admin@example.com',
            stepNumber: 2,
            emails: ['approver@example.com'],
            created: new Date(),
          },
        ],
      } as unknown as MultirespondentSubmissionData

      // Act
      const actual = createPublicMultirespondentSubmissionDto(
        submissionData,
        {},
      )

      // Assert
      expect(actual.workflowEvents).toBeUndefined()
      expect(JSON.stringify(actual)).not.toContain('admin@example.com')
    })
  })

  describe('createMultirespondentSubmissionDto', () => {
    it('should create an encrypted submission DTO sucessfully', () => {
      // Arrange
      const submittedSteps = [
        {
          isApproval: false,
          submittedAt: '2024-01-01T00:00:00.000Z',
        },
      ]
      const createdDate = new Date()
      const submissionData = {
        submissionType: SubmissionType.Multirespondent,
        _id: new ObjectId(),
        created: createdDate,
        submissionPublicKey: 'some public key',
        encryptedSubmissionSecretKey: 'some encrypted secret key',
        encryptedContent: 'some encrypted content',
        workflow: [WORKFLOW_STEP_1],
        workflowStep: 0,
        form_fields: [],
        form_logics: [],
        attachmentMetadata: {},
        version: 3,
        mrfVersion: 3,
        submittedSteps,
      } as unknown as MultirespondentSubmissionData
      const attachmentPresignedUrls = {
        someSubmissionId: 'some presigned url',
      }

      // Act
      const actual = createMultirespondentSubmissionDto(
        submissionData,
        attachmentPresignedUrls,
      )

      // Assert
      expect(actual).toEqual({
        refNo: submissionData._id,
        submissionTime: moment(submissionData.created)
          .tz('Asia/Singapore')
          .format('ddd, D MMM YYYY, hh:mm:ss A'),
        submissionPublicKey: submissionData.submissionPublicKey,
        encryptedContent: submissionData.encryptedContent,
        encryptedSubmissionSecretKey:
          submissionData.encryptedSubmissionSecretKey,
        attachmentMetadata: attachmentPresignedUrls,
        submissionType: SubmissionType.Multirespondent,
        workflow: submissionData.workflow,
        form_fields: submissionData.form_fields,
        form_logics: submissionData.form_logics,
        version: submissionData.version,
        workflowStep: submissionData.workflowStep,
        mrfVersion: submissionData.mrfVersion,
        mrfMeta: {
          workflowCurrentStepNumber: 1,
          workflowNumTotalSteps: 1,
          workflowStatus: WorkflowStatus.COMPLETED,
          lastSubmittedAt:
            submittedSteps[submittedSteps.length - 1].submittedAt,
          hasNextStepRecipientEmails: false,
        },
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: submittedSteps[0].submittedAt,
          },
        ],
        workflowEvents: [],
      })
    })

    it('should return workflow events to admins oldest first, without actor ids', () => {
      // Arrange
      const actorId = new ObjectId()
      const submissionData = {
        submissionType: SubmissionType.Multirespondent,
        _id: new ObjectId(),
        created: new Date(),
        workflow: [],
        workflowStep: 0,
        form_fields: [],
        form_logics: [],
        attachmentMetadata: {},
        version: 3,
        mrfVersion: 3,
        workflowEvents: [
          {
            type: WorkflowEventType.Stopped,
            actorId,
            actorEmail: 'admin@example.com',
            stepNumber: 2,
            emails: [],
            created: new Date('2026-10-09T00:00:00.000Z'),
          },
          {
            type: WorkflowEventType.ReminderSent,
            actorId,
            actorEmail: 'admin@example.com',
            stepNumber: 2,
            emails: ['approver@example.com'],
            created: new Date('2026-10-08T00:00:00.000Z'),
          },
        ],
      } as unknown as MultirespondentSubmissionData

      // Act
      const actual = createMultirespondentSubmissionDto(submissionData, {})

      // Assert
      expect(actual.workflowEvents).toEqual([
        {
          type: WorkflowEventType.ReminderSent,
          actorEmail: 'admin@example.com',
          stepNumber: 2,
          emails: ['approver@example.com'],
          created: '2026-10-08T00:00:00.000Z',
        },
        {
          type: WorkflowEventType.Stopped,
          actorEmail: 'admin@example.com',
          stepNumber: 2,
          emails: [],
          created: '2026-10-09T00:00:00.000Z',
        },
      ])
    })
  })

  describe('validateMrfFieldResponses', () => {
    afterEach(() => {
      jest.restoreAllMocks()
    })

    // Defaults for tests that are not exercising the Children gate.
    const CHILDREN_GATE_CLOSED = {
      workflowStep: 0,
      stepAuthType: FormAuthType.NIL,
      formAuthType: FormAuthType.NIL,
      isMrfChildrenEnabled: false,
    }

    it('identifies the configured field when the submitted type differs', () => {
      const fieldId = new ObjectId().toHexString()
      const result = validateMrfFieldResponses({
        ...CHILDREN_GATE_CLOSED,
        formId: 'mockFormId',
        visibleFieldIds: new Set([fieldId]),
        formFields: [
          generateDefaultField(BasicField.ShortText, { _id: fieldId }),
        ] as FormFieldDto[],
        responses: {
          [fieldId]: {
            fieldType: BasicField.LongText,
            answer: { value: 'text' },
            question: 'Question',
            provenance: {},
          },
        } as ParsedClearFormFieldResponsesV4,
      })

      expect(result._unsafeUnwrapErr()).toMatchObject({
        fieldMeta: { fieldId, fieldType: BasicField.ShortText },
      })
    })

    it.each([
      { required: false, omitted: true, accepted: true },
      { required: true, omitted: true, accepted: false },
      { required: false, omitted: false, accepted: false },
      { required: true, omitted: false, accepted: false },
    ])(
      'handles a blank V4 signature (required: $required, omitted: $omitted, accepted: $accepted)',
      ({ required, omitted, accepted }) => {
        const id = new ObjectId().toHexString()
        const result = validateMrfFieldResponses({
          ...CHILDREN_GATE_CLOSED,
          formId: 'form',
          formFields: [
            generateDefaultField(BasicField.Signature, { _id: id, required }),
          ] as FormFieldDto[],
          visibleFieldIds: new Set([id]),
          stepFieldIds: new Set([id]),
          responses: omitted
            ? {}
            : ({
                [id]: {
                  fieldType: BasicField.Signature,
                  question: 'Sign',
                  answer: { type: 'draw', value: [] },
                  provenance: {},
                },
              } as unknown as ParsedClearFormFieldResponsesV4),
        })

        expect(result.isOk()).toBe(accepted)
      },
    )

    describe('signatures from earlier steps', () => {
      const id = new ObjectId().toHexString()
      const signature = (y: number) =>
        ({
          [id]: {
            fieldType: BasicField.Signature,
            question: 'Sign',
            answer: {
              type: 'draw',
              value: [
                [
                  [10, 20, 0.5],
                  [40, y, 0.5],
                ],
              ],
            },
            provenance: {},
          },
        }) as unknown as ParsedClearFormFieldResponsesV4

      const step = {
        ...CHILDREN_GATE_CLOSED,
        workflowStep: 1,
        formId: 'form',
        formFields: [
          generateDefaultField(BasicField.Signature, { _id: id }),
        ] as FormFieldDto[],
        visibleFieldIds: new Set([id]),
        previousResponses: signature(513),
        responses: signature(513),
      }

      it('accepts an unchanged signature outside the coordinate limits', () => {
        expect(validateMrfFieldResponses(step).isOk()).toBe(true)
      })

      it('still validates a changed signature', () => {
        expect(
          validateMrfFieldResponses({
            ...step,
            responses: signature(514),
          }).isErr(),
        ).toBe(true)
      })

      it('still validates a newly supplied signature', () => {
        expect(
          validateMrfFieldResponses({
            ...step,
            previousResponses: undefined,
          }).isErr(),
        ).toBe(true)
      })

      it('still rejects an unchanged signature on a hidden field', () => {
        expect(
          validateMrfFieldResponses({
            ...step,
            visibleFieldIds: new Set(),
          }).isErr(),
        ).toBe(true)
      })
    })

    describe('Children gate', () => {
      const mockFormId = 'mockFormId'
      const childrenFieldId = new ObjectId().toHexString()
      const mockVisibleFieldIds = new Set([childrenFieldId])
      const mockFormFields = [
        generateDefaultField(BasicField.Children, {
          _id: childrenFieldId,
          childrenSubFields: [MyInfoChildAttributes.ChildName],
          myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
        }),
      ] as FormFieldDto[]
      const mockResponses = {
        [childrenFieldId]: {
          fieldType: BasicField.Children,
          question: 'Children',
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: { value: 'Phua Chu King' },
              },
            },
          },
          provenance: {},
        },
      } as unknown as ParsedClearFormFieldResponsesV4

      const actWithGate = (gate: {
        workflowStep: number
        stepAuthType: FormAuthType
        formAuthType?: FormAuthType
        isMrfChildrenEnabled: boolean
      }) =>
        validateMrfFieldResponses({
          formId: mockFormId,
          visibleFieldIds: mockVisibleFieldIds,
          formFields: mockFormFields,
          responses: mockResponses,
          // Step 1's login is the form's.
          formAuthType: gate.stepAuthType,
          ...gate,
        })

      it('should return error when the mrf-children flag is off', () => {
        const result = actWithGate({
          workflowStep: 0,
          stepAuthType: FormAuthType.MyInfo,
          isMrfChildrenEnabled: false,
        })

        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
        expect(result._unsafeUnwrapErr()).toMatchObject({
          fieldMeta: {
            fieldId: childrenFieldId,
            fieldType: BasicField.Children,
          },
        })
        expect(result._unsafeUnwrapErr().message).toBe(
          'Children field type is not supported for this MRF submission',
        )
      })

      it('should return error when the submission is not the initial step and there is no previous response', () => {
        const result = actWithGate({
          workflowStep: 1,
          stepAuthType: FormAuthType.NIL,
          formAuthType: FormAuthType.MyInfo,
          isMrfChildrenEnabled: true,
        })

        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
      })

      it('should accept an unchanged carried-forward children response on steps 2+', () => {
        jest.spyOn(fieldValidation, 'validateFieldV4').mockReturnValue(ok(true))

        const result = validateMrfFieldResponses({
          formId: mockFormId,
          visibleFieldIds: mockVisibleFieldIds,
          formFields: mockFormFields,
          responses: mockResponses,
          // Semantically identical previous answer: steps 2+ rebuild the
          // carried-forward answer from form state, so key order may differ.
          previousResponses: JSON.parse(
            JSON.stringify(mockResponses),
          ) as ParsedClearFormFieldResponsesV4,
          workflowStep: 1,
          stepAuthType: FormAuthType.NIL,
          formAuthType: FormAuthType.MyInfo,
          isMrfChildrenEnabled: true,
        })

        expect(result.isOk()).toBe(true)
      })

      it('should return error for a changed children response on steps 2+', () => {
        const tampered = JSON.parse(
          JSON.stringify(mockResponses),
        ) as ParsedClearFormFieldResponsesV4
        ;(tampered[childrenFieldId].answer as any).child0.value[
          MyInfoChildAttributes.ChildName
        ].value = 'Phua Chu Kang'

        const result = validateMrfFieldResponses({
          formId: mockFormId,
          visibleFieldIds: mockVisibleFieldIds,
          formFields: mockFormFields,
          responses: tampered,
          previousResponses: mockResponses,
          workflowStep: 1,
          stepAuthType: FormAuthType.NIL,
          formAuthType: FormAuthType.MyInfo,
          isMrfChildrenEnabled: true,
        })

        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
        expect(result._unsafeUnwrapErr().message).toBe(
          'Children field type is not supported for this MRF submission',
        )
      })

      it.each([
        { hasMyInfoLogin: false, isAllowed: false },
        { hasMyInfoLogin: true, isAllowed: true },
      ])(
        'should only carry forward a children answer on a non-MyInfo form with a later-step MyInfo login ($hasMyInfoLogin)',
        ({ hasMyInfoLogin, isAllowed }) => {
          jest
            .spyOn(fieldValidation, 'validateFieldV4')
            .mockReturnValue(ok(true))

          const result = validateMrfFieldResponses({
            formId: mockFormId,
            visibleFieldIds: mockVisibleFieldIds,
            formFields: mockFormFields,
            responses: mockResponses,
            previousResponses: mockResponses,
            workflowStep: 2,
            stepAuthType: FormAuthType.NIL,
            formAuthType: FormAuthType.NIL,
            hasMyInfoLogin,
            isMrfChildrenEnabled: true,
          })

          expect(result.isOk()).toBe(isAllowed)
        },
      )

      it('should return error when the form is not MyInfo-authed', () => {
        const result = actWithGate({
          workflowStep: 0,
          stepAuthType: FormAuthType.SP,
          isMrfChildrenEnabled: true,
        })

        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
      })

      it('should accept a children response when flag is on, step is initial and form is MyInfo-authed', () => {
        const validateFieldV4Mock = jest
          .spyOn(fieldValidation, 'validateFieldV4')
          .mockReturnValue(ok(true))

        const result = actWithGate({
          workflowStep: 0,
          stepAuthType: FormAuthType.MyInfo,
          isMrfChildrenEnabled: true,
        })

        expect(result.isOk()).toBe(true)
        expect(validateFieldV4Mock).toHaveBeenCalledWith({
          formId: mockFormId,
          formField: mockFormFields[0],
          response: mockResponses[childrenFieldId],
          isVisible: true,
        })
      })
    })

    it('should invoke validateFieldV4 with isVisible true when non-hidden and supported field type is submitted', () => {
      // Arrange
      const validateFieldV4Mock = jest
        .spyOn(fieldValidation, 'validateFieldV4')
        .mockReturnValue(ok(true))
      const mockFormId = 'mockFormId'
      const field1Id = 'field1'
      const mockVisibleFieldIds = new Set([field1Id])
      const mockFormFields = [
        generateDefaultField(BasicField.ShortText, { _id: field1Id }),
      ]
      const mockResponses = {
        [field1Id]: {
          fieldType: BasicField.ShortText,
          answer: 'Some text',
        } as ShortTextResponseV3,
      }

      // Act
      validateMrfFieldResponses({
        formId: mockFormId,
        visibleFieldIds: mockVisibleFieldIds,
        formFields: mockFormFields as FormFieldDto[],
        responses: mockResponses,
        ...CHILDREN_GATE_CLOSED,
      })

      // Assert
      expect(validateFieldV4Mock).toHaveBeenCalledWith({
        formId: mockFormId,
        formField: mockFormFields[0],
        response: mockResponses.field1,
        isVisible: true,
      })

      expect(validateFieldV4Mock).toHaveBeenCalledOnce()
    })

    it('should invoke validateFieldV4 with isVisible false when hidden and supported field type is submitted', () => {
      // Arrange
      const validateFieldV4Mock = jest
        .spyOn(fieldValidation, 'validateFieldV4')
        .mockReturnValue(ok(true))
      const mockFormId = 'mockFormId'
      const field1Id = 'field1'
      const field2Id = 'field2'
      const mockVisibleFieldIds = new Set([field2Id])
      const mockFormFields = [
        generateDefaultField(BasicField.ShortText, { _id: field1Id }),
        generateDefaultField(BasicField.LongText, { _id: field2Id }),
      ]
      const mockResponses = {
        [field1Id]: {
          fieldType: BasicField.ShortText,
          answer: 'Some text',
        } as ShortTextResponseV3,
        [field2Id]: {
          fieldType: BasicField.LongText,
          answer: 'Some long text',
        } as LongTextResponseV3,
      }

      // Act
      validateMrfFieldResponses({
        formId: mockFormId,
        visibleFieldIds: mockVisibleFieldIds,
        formFields: mockFormFields as FormFieldDto[],
        responses: mockResponses,
        ...CHILDREN_GATE_CLOSED,
      })

      // Assert
      expect(validateFieldV4Mock).toHaveBeenCalledWith({
        formId: mockFormId,
        formField: mockFormFields[0],
        response: mockResponses.field1,
        isVisible: false,
      })

      expect(validateFieldV4Mock).toHaveBeenCalledWith({
        formId: mockFormId,
        formField: mockFormFields[1],
        response: mockResponses.field2,
        isVisible: true,
      })

      expect(validateFieldV4Mock).toHaveBeenCalledTimes(2)
    })

    it('should thread previousResponses through to validateFieldV4 as prevResponse', () => {
      // Regression test: the V4 migration dropped previousResponses, causing
      // carried-forward verifiable fields (verified in an earlier MRF step,
      // whose OTP signature has since expired) to be re-authenticated and
      // rejected. Threading prevResponse lets checkIsResponseChangedV4 skip
      // fields the current respondent did not change.
      const validateFieldV4Mock = jest
        .spyOn(fieldValidation, 'validateFieldV4')
        .mockReturnValue(ok(true))
      const mockFormId = 'mockFormId'
      const emailFieldId = 'emailField'
      const mockVisibleFieldIds = new Set([emailFieldId])
      const mockFormFields = [
        generateDefaultField(BasicField.Email, { _id: emailFieldId }),
      ]
      const carriedForwardAnswer = {
        value: 'alice@example.com',
        signature: 'stale-but-unchanged-signature',
      }
      const mockResponses = {
        [emailFieldId]: {
          fieldType: BasicField.Email,
          question: 'Email',
          answer: carriedForwardAnswer,
          provenance: {},
        },
      } as unknown as ParsedClearFormFieldResponsesV4
      const mockPreviousResponses = {
        [emailFieldId]: {
          fieldType: BasicField.Email,
          question: 'Email',
          answer: carriedForwardAnswer,
          provenance: {},
        },
      } as unknown as ParsedClearFormFieldResponsesV4

      // Act
      validateMrfFieldResponses({
        formId: mockFormId,
        visibleFieldIds: mockVisibleFieldIds,
        formFields: mockFormFields as FormFieldDto[],
        responses: mockResponses,
        previousResponses: mockPreviousResponses,
        ...CHILDREN_GATE_CLOSED,
      })

      // Assert
      expect(validateFieldV4Mock).toHaveBeenCalledWith({
        formId: mockFormId,
        formField: mockFormFields[0],
        response: mockResponses[emailFieldId],
        prevResponse: mockPreviousResponses[emailFieldId],
        isVisible: true,
      })
    })

    describe('required fields left out of the submission', () => {
      const mockFormId = 'mockFormId'
      const requiredFieldId = new ObjectId().toHexString()
      const optionalFieldId = new ObjectId().toHexString()
      const mockFormFields = [
        generateDefaultField(BasicField.ShortText, {
          _id: requiredFieldId,
          required: true,
        }),
        generateDefaultField(BasicField.ShortText, {
          _id: optionalFieldId,
          required: false,
        }),
      ] as FormFieldDto[]
      const optionalOnlyResponses = {
        [optionalFieldId]: {
          fieldType: BasicField.ShortText,
          question: 'Optional',
          answer: { value: 'answered' },
          provenance: {},
        },
      } as unknown as ParsedClearFormFieldResponsesV4

      const act = ({
        visibleFieldIds = new Set([requiredFieldId, optionalFieldId]),
        stepFieldIds = new Set([requiredFieldId, optionalFieldId]),
        formFields = mockFormFields,
      }: {
        visibleFieldIds?: Set<string>
        stepFieldIds?: Set<string>
        formFields?: FormFieldDto[]
      } = {}) =>
        validateMrfFieldResponses({
          formId: mockFormId,
          visibleFieldIds,
          formFields,
          responses: optionalOnlyResponses,
          stepFieldIds,
          ...CHILDREN_GATE_CLOSED,
        })

      beforeEach(() => {
        jest.spyOn(fieldValidation, 'validateFieldV4').mockReturnValue(ok(true))
      })

      it('should return error when a required, visible, editable field is missing', () => {
        const result = act()

        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
        expect(result._unsafeUnwrapErr()).toMatchObject({
          fieldMeta: {
            fieldId: requiredFieldId,
            fieldType: BasicField.ShortText,
          },
        })
      })

      it('should accept when the missing required field is hidden by logic', () => {
        const result = act({ visibleFieldIds: new Set([optionalFieldId]) })

        expect(result.isOk()).toBe(true)
      })

      it('should accept when the missing required field is not editable in this step', () => {
        const result = act({ stepFieldIds: new Set([optionalFieldId]) })

        expect(result.isOk()).toBe(true)
      })

      it('should return error when a table field with a required column is missing', () => {
        const tableFieldId = new ObjectId().toHexString()
        const formFields = [
          ...mockFormFields.slice(1),
          generateDefaultField(BasicField.Table, {
            _id: tableFieldId,
            required: false,
            columns: [
              {
                _id: new ObjectId().toHexString(),
                title: 'Col',
                required: true,
                columnType: BasicField.ShortText,
              },
            ],
          }),
        ] as FormFieldDto[]

        const result = act({
          formFields,
          visibleFieldIds: new Set([tableFieldId, optionalFieldId]),
          stepFieldIds: new Set([tableFieldId, optionalFieldId]),
        })

        expect(result._unsafeUnwrapErr()).toBeInstanceOf(ValidateFieldErrorV4)
      })

      it('should ignore fields that take no answer', () => {
        const statementFieldId = new ObjectId().toHexString()
        const formFields = [
          ...mockFormFields.slice(1),
          generateDefaultField(BasicField.Statement, {
            _id: statementFieldId,
            required: true,
          }),
        ] as FormFieldDto[]

        const result = act({
          formFields,
          visibleFieldIds: new Set([statementFieldId, optionalFieldId]),
          stepFieldIds: new Set([statementFieldId, optionalFieldId]),
        })

        expect(result.isOk()).toBe(true)
      })
    })
  })

  describe('adaptV4ResponsesForMyInfoHashCheck', () => {
    const MYINFO_FIELD_ID = new ObjectId().toHexString()
    const NON_MYINFO_FIELD_ID = new ObjectId().toHexString()

    const makeField = (overrides: Record<string, unknown>) =>
      ({
        _id: MYINFO_FIELD_ID,
        title: 'Name',
        fieldType: BasicField.ShortText,
        myInfo: { attr: 'name' },
        ...overrides,
      }) as unknown as FormFieldDto

    const makeResponses = (
      overrides: Record<string, unknown>,
    ): ParsedClearFormFieldResponsesV4 =>
      ({
        [MYINFO_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'John Tan' },
          question: 'Name',
          provenance: {},
          ...overrides,
        },
      }) as unknown as ParsedClearFormFieldResponsesV4

    it('should adapt a MyInfo response with attr and fieldType sourced from the form definition', () => {
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        // Client-supplied myInfo meta and fieldType must be ignored; a
        // respondent stripping or mislabelling them cannot skip the check.
        makeResponses({ myInfo: undefined, fieldType: BasicField.LongText }),
        [makeField({})],
      )

      expect(adapted).toEqual([
        expect.objectContaining({
          _id: MYINFO_FIELD_ID,
          question: 'Name',
          fieldType: BasicField.ShortText,
          answer: 'John Tan',
          myInfo: { attr: 'name' },
          isVisible: true,
        }),
      ])
    })

    it('should convert V4 date answers to the format checkMyInfoHashes expects', () => {
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        makeResponses({
          fieldType: BasicField.Date,
          answer: { value: '25/12/1990' },
        }),
        [
          makeField({
            fieldType: BasicField.Date,
            myInfo: { attr: 'dob' },
            title: 'Date of Birth',
          }),
        ],
      )

      expect(adapted).toEqual([
        expect.objectContaining({
          fieldType: BasicField.Date,
          answer: '25 Dec 1990',
          myInfo: { attr: 'dob' },
        }),
      ])
    })

    it('should skip non-MyInfo fields and MyInfo fields without responses', () => {
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        {
          [NON_MYINFO_FIELD_ID]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'free text' },
            question: 'Comments',
            provenance: {},
          },
        } as unknown as ParsedClearFormFieldResponsesV4,
        [
          makeField({}), // MyInfo field, but no response submitted for it
          makeField({
            _id: NON_MYINFO_FIELD_ID,
            myInfo: undefined,
            title: 'Comments',
          }),
        ],
      )

      expect(adapted).toEqual([])
    })

    it('should adapt Children compound fields to the ProcessedChildrenResponse shape', () => {
      const childrenSubFields = [
        MyInfoChildAttributes.ChildName,
        MyInfoChildAttributes.ChildBirthCertNo,
      ]
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        makeResponses({
          fieldType: BasicField.Children,
          answer: {
            child0: {
              value: {
                // Keyed in reverse of the field subfield order: the adapter
                // must order by the field definition, name first, since
                // handleMyInfoChildHashResponse reads the name from index 0.
                [MyInfoChildAttributes.ChildBirthCertNo]: {
                  value: 'T1234567X',
                },
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
              },
            },
          },
        }),
        [
          makeField({
            fieldType: BasicField.Children,
            title: 'Children',
            childrenSubFields,
            myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
          }),
        ],
      )

      expect(adapted).toEqual([
        expect.objectContaining({
          _id: MYINFO_FIELD_ID,
          fieldType: BasicField.Children,
          answerArray: [['Phua Chu King', 'T1234567X']],
          childSubFieldsArray: childrenSubFields,
          myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
          isVisible: true,
        }),
      ])
    })

    it('should adapt missing or malformed Children subfield values to empty strings', () => {
      const childrenSubFields = [
        MyInfoChildAttributes.ChildName,
        MyInfoChildAttributes.ChildBirthCertNo,
      ]
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        makeResponses({
          fieldType: BasicField.Children,
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: { value: 'Phua Chu King' },
                // Malformed: value is not a string.
                [MyInfoChildAttributes.ChildBirthCertNo]: {
                  value: { nested: 'junk' },
                },
              },
            },
          },
        }),
        [
          makeField({
            fieldType: BasicField.Children,
            childrenSubFields,
            myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
          }),
        ],
      )

      expect(adapted).toEqual([
        expect.objectContaining({
          answerArray: [['Phua Chu King', '']],
          childSubFieldsArray: childrenSubFields,
        }),
      ])
    })

    it('should fail closed with an empty answer when a MyInfo answer is malformed', () => {
      const adapted = adaptV4ResponsesForMyInfoHashCheck(
        makeResponses({ answer: { unexpected: 'shape' } }),
        [makeField({})],
      )

      expect(adapted).toEqual([
        expect.objectContaining({
          _id: MYINFO_FIELD_ID,
          answer: '',
          myInfo: { attr: 'name' },
        }),
      ])
    })
  })

  describe('reconcileChildTypesWithChildTypeAnswers', () => {
    const CHILDREN_FIELD_ID = new ObjectId().toHexString()

    const makeChildrenField = (childrenSubFields: MyInfoChildAttributes[]) =>
      ({
        _id: CHILDREN_FIELD_ID,
        title: 'Children',
        fieldType: BasicField.Children,
        childrenSubFields,
        myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
      }) as unknown as FormFieldDto

    const makeResponses = (child0: Record<string, unknown>) =>
      ({
        [CHILDREN_FIELD_ID]: {
          fieldType: BasicField.Children,
          question: 'Children',
          answer: { child0 },
        },
      }) as unknown as ParsedClearFormFieldResponsesV4

    const childWith = (childType: string, type?: string) => ({
      value: {
        [MyInfoChildAttributes.ChildName]: { value: 'THRO RY' },
        [MyInfoChildAttributes.ChildType]: { value: childType },
      },
      ...(type && { type }),
    })

    const WITH_CHILD_TYPE = makeChildrenField([
      MyInfoChildAttributes.ChildName,
      MyInfoChildAttributes.ChildType,
    ])

    // The Child type answer of child0 passed the MyInfo hash check.
    const CHILD_TYPE_VERIFIED = new Set([
      getMyInfoChildHashKey(
        CHILDREN_FIELD_ID,
        MyInfoChildAttributes.ChildType,
        0,
        'THRO RY',
      ),
    ])

    const typeOf = (responses: ParsedClearFormFieldResponsesV4) =>
      (
        responses[CHILDREN_FIELD_ID].answer as {
          child0: { type?: string }
        }
      ).child0.type

    it('should accept a type that agrees with the verified Child type answer', () => {
      const responses = makeResponses(childWith('SPONSORED', 'sponsored'))

      const result = reconcileChildTypesWithChildTypeAnswers(
        responses,
        [WITH_CHILD_TYPE],
        CHILD_TYPE_VERIFIED,
      )

      expect(result.isOk()).toBe(true)
      expect(typeOf(responses)).toBe('sponsored')
    })

    it('should fill a missing type from the verified Child type answer', () => {
      const responses = makeResponses(childWith('SPONSORED'))

      const result = reconcileChildTypesWithChildTypeAnswers(
        responses,
        [WITH_CHILD_TYPE],
        CHILD_TYPE_VERIFIED,
      )

      expect(result.isOk()).toBe(true)
      expect(typeOf(responses)).toBe('sponsored')
    })

    it('should reject a type that disagrees with the verified Child type answer', () => {
      const responses = makeResponses(childWith('SPONSORED', 'local'))

      const result = reconcileChildTypesWithChildTypeAnswers(
        responses,
        [WITH_CHILD_TYPE],
        CHILD_TYPE_VERIFIED,
      )

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        MyInfoHashDidNotMatchError,
      )
    })

    it('should leave type alone when the Child type answer was not verified', () => {
      const responses = makeResponses(childWith('SPONSORED', 'local'))

      const result = reconcileChildTypesWithChildTypeAnswers(
        responses,
        [WITH_CHILD_TYPE],
        new Set(),
      )

      expect(result.isOk()).toBe(true)
      expect(typeOf(responses)).toBe('local')
    })

    it('should leave type alone on a field without the Child type sub-field', () => {
      const responses = makeResponses({
        value: { [MyInfoChildAttributes.ChildName]: { value: 'THRO RY' } },
        type: 'local',
      })

      const result = reconcileChildTypesWithChildTypeAnswers(
        responses,
        [makeChildrenField([MyInfoChildAttributes.ChildName])],
        CHILD_TYPE_VERIFIED,
      )

      expect(result.isOk()).toBe(true)
      expect(typeOf(responses)).toBe('local')
    })
  })

  describe('getQuestionTitleAnswerString', () => {
    it('should extract question-answer pairs for basic field types', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Short Text',
          fieldType: BasicField.ShortText,
        } as IShortTextFieldSchema,
        {
          _id: '2',
          title: 'Number',
          fieldType: BasicField.Number,
        } as INumberFieldSchema,
        {
          _id: '3',
          title: 'Email',
          fieldType: BasicField.Email,
        } as IEmailFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.ShortText,
          answer: { value: 'Test answer' },
          question: 'Short Text',
          provenance: {},
        },
        '2': {
          fieldType: BasicField.Number,
          answer: { value: '42' },
          question: 'Number',
          provenance: {},
        },
        '3': {
          fieldType: BasicField.Email,
          answer: { value: 'test@example.com' },
          question: 'Email',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'Short Text',
          answer: 'Test answer',
          fieldType: BasicField.ShortText,
        },
        { question: 'Number', answer: '42', fieldType: BasicField.Number },
        {
          question: 'Email',
          answer: 'test@example.com',
          fieldType: BasicField.Email,
        },
      ])
    })

    it('should emit section headers from the form definition even without a response', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Personal details',
          fieldType: BasicField.Section,
        } as FormFieldSchema,
        {
          _id: '2',
          title: 'Name',
          fieldType: BasicField.ShortText,
        } as IShortTextFieldSchema,
      ]
      const responses = {
        '2': {
          fieldType: BasicField.ShortText,
          answer: { value: 'Alice' },
          question: 'Name',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'Personal details',
          answer: '',
          fieldType: BasicField.Section,
        },
        { question: 'Name', answer: 'Alice', fieldType: BasicField.ShortText },
      ])
    })

    it('should omit section headers that logic hides', () => {
      const formFields = [
        { _id: '1', title: 'Category', fieldType: BasicField.Dropdown },
        { _id: '2', title: 'Shown header', fieldType: BasicField.Section },
        { _id: '3', title: 'Hidden header', fieldType: BasicField.Section },
      ] as FormFieldDto[]
      const showWhen = (show: string, value: string) => ({
        _id: `logic-${show}`,
        logicType: LogicType.ShowFields,
        show: [show],
        conditions: [
          {
            field: '1',
            state: LogicConditionState.Equal,
            value,
            ifValueType: LogicIfValue.SingleSelect,
          },
        ],
      })
      const responses = {
        '1': {
          fieldType: BasicField.Dropdown,
          answer: { value: 'A' },
          question: 'Category',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        visibleFieldIds: getVisibleFieldIdsV4({
          v4Responses: responses,
          formFields,
          formLogics: [showWhen('2', 'A'), showWhen('3', 'B')] as LogicDto[],
        }),
        keepV4ResponseFormat: false,
      })

      expect(result.map((pair) => pair.question)).toEqual([
        'Category',
        'Shown header',
      ])
    })

    it('should label attachments [attachment] by default', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'File Upload',
          fieldType: BasicField.Attachment,
        } as IAttachmentFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Attachment,
          answer: { value: 'file.pdf', hasBeenScanned: true },
          question: 'File Upload',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: '[attachment] File Upload',
          answer: 'file.pdf',
          fieldType: BasicField.Attachment,
        },
      ])
    })

    it('lists each file in a multi-file answer', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'File Upload',
          fieldType: BasicField.Attachment,
          allowMultiple: true,
        } as IAttachmentFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Attachment,
          answer: {
            fileB: {
              order: 1,
              value: { filename: 'b.jpg', hasBeenScanned: true },
            },
            fileA: {
              order: 0,
              value: { filename: 'a.pdf', hasBeenScanned: true },
            },
          },
          question: 'File Upload',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: '[attachment] File Upload',
          answer: 'a.pdf;b.jpg',
          fieldType: BasicField.Attachment,
        },
      ])
    })

    it('should keep the [Attachment] label when keep-v4-response-format is on', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'File Upload',
          fieldType: BasicField.Attachment,
        } as IAttachmentFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Attachment,
          answer: { value: 'a.pdf', hasBeenScanned: true },
          question: 'File Upload',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: true,
      })

      expect(result).toEqual([
        {
          question: '[Attachment] File Upload',
          answer: 'a.pdf',
          fieldType: BasicField.Attachment,
        },
      ])
    })

    it('should prefix [Myinfo] when the response carries provenance.myinfoVerified', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Name',
          fieldType: BasicField.ShortText,
        } as IShortTextFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.ShortText,
          answer: { value: 'PHUA CHU KANG' },
          question: 'Name',
          provenance: { myinfoVerified: true },
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: '[Myinfo] Name',
          answer: 'PHUA CHU KANG',
          fieldType: BasicField.ShortText,
        },
      ])
    })

    it('should not prefix [Myinfo] when includeVerifiedPrefix is false', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Name',
          fieldType: BasicField.ShortText,
        } as IShortTextFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.ShortText,
          answer: { value: 'PHUA CHU KANG' },
          question: 'Name',
          provenance: { myinfoVerified: true },
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        includeVerifiedPrefix: false,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'Name',
          answer: 'PHUA CHU KANG',
          fieldType: BasicField.ShortText,
        },
      ])
    })

    it('should expand children fields into one pair per child attribute', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Children',
          fieldType: BasicField.Children,
          childrenSubFields: [
            MyInfoChildAttributes.ChildName,
            MyInfoChildAttributes.ChildBirthCertNo,
          ],
        } as unknown as FormFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Children,
          answer: {
            child0: {
              value: {
                // Keyed in reverse of the field subfield order: pairs must
                // follow the field definition order, name first.
                [MyInfoChildAttributes.ChildBirthCertNo]: {
                  value: 'T1234567X',
                },
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
              },
            },
          },
          question: 'Children',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      // Question naming matches getAnswersForChild, used by email/storage
      // modes, so MRF emails render children identically.
      expect(result).toEqual([
        {
          question: 'Child 1 Name',
          answer: 'Phua Chu King',
          fieldType: BasicField.Children,
        },
        {
          question: 'Child 1 Birth certificate number',
          answer: 'T1234567X',
          fieldType: BasicField.Children,
        },
      ])
    })

    it('should prefix children questions with [Myinfo] when the response is myinfoVerified', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Children',
          fieldType: BasicField.Children,
          childrenSubFields: [
            MyInfoChildAttributes.ChildName,
            MyInfoChildAttributes.ChildBirthCertNo,
          ],
        } as unknown as FormFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Children,
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
                [MyInfoChildAttributes.ChildBirthCertNo]: {
                  value: 'T1234567X',
                },
              },
            },
          },
          question: 'Children',
          provenance: { myinfoVerified: true },
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result.map((pair) => pair.question)).toEqual([
        '[Myinfo] Child 1 Name',
        '[Myinfo] Child 1 Birth certificate number',
      ])
    })

    it('should render a missing children subfield answer as an empty string', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Children',
          fieldType: BasicField.Children,
          childrenSubFields: [
            MyInfoChildAttributes.ChildName,
            MyInfoChildAttributes.ChildVaxxStatus,
          ],
        } as unknown as FormFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Children,
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
              },
            },
          },
          question: 'Children',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'Child 1 Name',
          answer: 'Phua Chu King',
          fieldType: BasicField.Children,
        },
        {
          question: 'Child 1 Vaccination status',
          answer: '',
          fieldType: BasicField.Children,
        },
      ])
    })

    it.each([
      {
        keepV4ResponseFormat: false,
        rows: [
          ['[table] Table of Name and Age (Name, Age)', 'Alice,30'],
          ['[table] Table of Name and Age (Name, Age)', 'Bob,25'],
          ['[table] Table of Hobbies (Hobby, Years)', 'Swimming,5'],
          ['[table] Table of Hobbies (Hobby, Years)', 'Reading,10'],
        ],
      },
      {
        keepV4ResponseFormat: true,
        rows: [
          ['[Table] Table of Name and Age (Name; Age)', 'Alice; 30'],
          ['[Table] Table of Name and Age (Name; Age)', 'Bob; 25'],
          ['[Table] Table of Hobbies (Hobby; Years)', 'Swimming; 5'],
          ['[Table] Table of Hobbies (Hobby; Years)', 'Reading; 10'],
        ],
      },
    ])(
      'should handle table fields correctly (keep-v4-response-format $keepV4ResponseFormat)',
      ({ keepV4ResponseFormat, rows }) => {
        const formFields: FormFieldSchema[] = [
          {
            _id: '1',
            title: 'Table of Name and Age',
            fieldType: BasicField.Table,
            columns: [
              { _id: 'col1', title: 'Name' },
              { _id: 'col2', title: 'Age' },
            ],
          } as ITableFieldSchema,
          {
            _id: '2',
            title: 'Table of Hobbies',
            fieldType: BasicField.Table,
            columns: [
              { _id: 'col3', title: 'Hobby' },
              { _id: 'col4', title: 'Years' },
            ],
          } as ITableFieldSchema,
        ]
        const responses = {
          '1': {
            fieldType: BasicField.Table,
            answer: {
              row0: { rowNum: 0, value: { col1: 'Alice', col2: '30' } },
              row1: { rowNum: 1, value: { col1: 'Bob', col2: '25' } },
            },
            question: 'Table of Name and Age',
            provenance: {},
          },
          '2': {
            fieldType: BasicField.Table,
            answer: {
              row0: { rowNum: 0, value: { col3: 'Swimming', col4: '5' } },
              row1: { rowNum: 1, value: { col3: 'Reading', col4: '10' } },
            },
            question: 'Table of Hobbies',
            provenance: {},
          },
        } as any

        const result = getQuestionAnswerPairsForMultipleFields({
          formFields,
          responses,
          keepV4ResponseFormat,
        })

        expect(result).toEqual(
          rows.map(([question, answer]) => ({
            question,
            answer,
            fieldType: BasicField.Table,
          })),
        )
      },
    )

    it.each([
      { keepV4ResponseFormat: false, answer: '01 Jan 2025' },
      { keepV4ResponseFormat: true, answer: '01/01/2025' },
    ])(
      'should format dates like Storage unless keep-v4-response-format is on ($keepV4ResponseFormat)',
      ({ keepV4ResponseFormat, answer }) => {
        const formFields = [
          { _id: '1', title: 'Date', fieldType: BasicField.Date },
        ] as FormFieldSchema[]
        const responses = {
          '1': {
            fieldType: BasicField.Date,
            answer: { value: '01/01/2025' },
            question: 'Date',
            provenance: {},
          },
        } as any

        const result = getQuestionAnswerPairsForMultipleFields({
          formFields,
          responses,
          keepV4ResponseFormat,
        })

        expect(result).toEqual([
          { question: 'Date', answer, fieldType: BasicField.Date },
        ])
      },
    )

    it.each([
      {
        keepV4ResponseFormat: false,
        answer: 'Option 1, Option 2, Others: Custom Option',
      },
      {
        keepV4ResponseFormat: true,
        answer: 'Option 1, Option 2, Custom Option',
      },
    ])(
      'should prefix a checkbox Others answer like Storage unless keep-v4-response-format is on ($keepV4ResponseFormat)',
      ({ keepV4ResponseFormat, answer }) => {
        const formFields: FormFieldSchema[] = [
          {
            _id: '1',
            title: 'Checkbox',
            fieldType: BasicField.Checkbox,
          } as ICheckboxFieldSchema,
        ]
        const responses = {
          '1': {
            fieldType: BasicField.Checkbox,
            answer: {
              value: [
                'Option 1',
                'Option 2',
                CLIENT_CHECKBOX_OTHERS_INPUT_VALUE,
              ],
              othersInput: 'Custom Option',
            },
            question: 'Checkbox',
            provenance: {},
          },
        } as any

        const result = getQuestionAnswerPairsForMultipleFields({
          formFields,
          responses,
          keepV4ResponseFormat,
        })

        expect(result).toEqual([
          {
            question: 'Checkbox',
            answer,
            fieldType: BasicField.Checkbox,
          },
        ])
      },
    )

    it('should handle address fields correctly', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Address',
          fieldType: BasicField.Address,
        } as IAddressCompoundFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Address,
          answer: {
            postalCode: { value: '650161' },
            blockNumber: { value: '161' },
            streetName: { value: 'BUKIT BATOK STREET 11' },
            buildingName: { value: '' },
            levelNumber: { value: '1' },
            unitNumber: { value: '1' },
          },
          question: 'Address',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'Address',
          answer: '161, BUKIT BATOK STREET 11, #1-1, SINGAPORE 650161',
          fieldType: BasicField.Address,
        },
      ])
    })

    it('should handle signature fields correctly when includeSignatureDataPngUri is true', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Signature',
          fieldType: BasicField.Signature,
        } as ISignatureFieldSchema,
      ]

      const MOCK_SIGNATURE_VALUE: SignatureVectorArray = [
        [[10, 20, 0.5]],
        [[40, 40, 0.5]],
      ]

      const responses = {
        '1': {
          fieldType: BasicField.Signature,
          answer: {
            type: 'draw',
            value: MOCK_SIGNATURE_VALUE,
          },
          question: 'Signature',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        includeSignatureDataPngDataUri: true,
        keepV4ResponseFormat: false,
      })

      const expectedSignatureDataPngDataUri =
        convertToSignaturePngDataUri(MOCK_SIGNATURE_VALUE)

      expect(result).toEqual([
        {
          question: '[signature] Signature',
          answer: 'Signature captured',
          fieldType: BasicField.Signature,
          signatureDataPngDataUri: expectedSignatureDataPngDataUri,
        },
      ])
    })

    it('should handle signature fields correctly when includeSignatureDataPngUri is false', () => {
      const formFields: FormFieldSchema[] = [
        {
          _id: '1',
          title: 'Signature',
          fieldType: BasicField.Signature,
        } as ISignatureFieldSchema,
      ]

      const responses = {
        '1': {
          fieldType: BasicField.Signature,
          answer: {
            type: 'draw',
            value: [[[10, 20, 0.5]], [[40, 40, 0.5]]],
          },
          question: 'Signature',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: '[signature] Signature',
          answer: 'Signature captured',
          fieldType: BasicField.Signature,
          signatureDataPngDataUri: undefined,
        },
      ])
    })

    it('should handle Ndi fields correctly', () => {
      const formFields: FormFieldSchema[] = []
      const responses = {
        'SingPass Validated NRIC': {
          fieldType: BasicField.Nric,
          answer: { value: 'S1234567A' },
          question: 'SingPass Validated NRIC',
          provenance: {},
        },
      } as any

      const result = getQuestionAnswerPairsForMultipleFields({
        formFields,
        responses,
        keepV4ResponseFormat: false,
      })

      expect(result).toEqual([
        {
          question: 'SingPass Validated NRIC',
          answer: 'S1234567A',
          fieldType: BasicField.Nric,
        },
      ])
    })
  })

  describe('retrieveWorkflowStepEmailAddresses', () => {
    describe('conditional workflow type', () => {
      it('should return correct emails for response for conditional routing workflow step', () => {
        // Arrange
        const mockConditionalFieldId = 'conditionalField'
        const mockShortTextFieldId = 'shortTextField'
        const mockForm = {
          form_fields: [
            generateDefaultField(BasicField.Dropdown, {
              _id: mockConditionalFieldId,
              fieldOptions: ['Option A', 'Option B'],
              optionsToRecipientsMap: {
                'Option A': ['test1@example.com'],
                'Option B': ['test2@example.com', 'test3@example.com'],
              },
            }),
            generateDefaultField(BasicField.ShortText, {
              _id: mockShortTextFieldId,
            }),
          ],
        } as IPopulatedForm

        // Test Option A
        const mockResponsesA = {
          [mockConditionalFieldId]: {
            fieldType: BasicField.Dropdown,
            answer: { value: 'Option A' },
            question: 'Dropdown',
            provenance: {},
          },
          [mockShortTextFieldId]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'Some text response' },
            question: 'Short Text',
            provenance: {},
          },
        } as any

        const mockWorkflowStep = {
          workflow_type: WorkflowType.Conditional,
          conditional_field: mockConditionalFieldId,
        } as FormWorkflowStepDto

        // Act & Assert for Option A
        const resultA = retrieveWorkflowStepEmailAddresses(
          mockForm,
          mockWorkflowStep,
          mockResponsesA,
        )
        expect(resultA._unsafeUnwrap()).toEqual(['test1@example.com'])

        // Test Option B
        const mockResponsesB = {
          [mockConditionalFieldId]: {
            fieldType: BasicField.Dropdown,
            answer: { value: 'Option B' },
            question: 'Dropdown',
            provenance: {},
          },
          [mockShortTextFieldId]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'Some text response' },
            question: 'Short Text',
            provenance: {},
          },
        } as any

        // Act & Assert for Option B
        const resultB = retrieveWorkflowStepEmailAddresses(
          mockForm,
          mockWorkflowStep,
          mockResponsesB,
        )
        expect(resultB._unsafeUnwrap()).toEqual([
          'test2@example.com',
          'test3@example.com',
        ])
      })

      it('should return empty array if response for field id not found', () => {
        // Arrange
        const mockConditionalFieldId = 'conditionalField'
        const mockForm = {
          form_fields: [
            generateDefaultField(BasicField.Dropdown, {
              _id: mockConditionalFieldId,
              fieldOptions: ['Option A', 'Option B'],
              optionsToRecipientsMap: {
                'Option A': ['test1@example.com'],
                'Option B': ['test2@example.com'],
              },
            }),
          ],
        } as IPopulatedForm
        const mockResponses = {} as FieldResponsesV3
        const mockWorkflowStep = {
          workflow_type: WorkflowType.Conditional,
          conditional_field: mockConditionalFieldId,
        } as FormWorkflowStepDto

        // Act
        const result = retrieveWorkflowStepEmailAddresses(
          mockForm,
          mockWorkflowStep,
          mockResponses,
        )

        // Assert
        expect(result._unsafeUnwrap()).toEqual([])
      })

      it('should return empty array if response is not a dropdown field', () => {
        // Arrange
        const mockConditionalFieldId = 'conditionalField'
        const mockForm = {
          form_fields: [
            generateDefaultField(BasicField.ShortText, {
              _id: mockConditionalFieldId,
            }),
          ],
        } as IPopulatedForm
        const mockResponses = {
          [mockConditionalFieldId]: {
            fieldType: BasicField.ShortText,
            answer: 'Some text',
          },
        } as FieldResponsesV3
        const mockWorkflowStep = {
          workflow_type: WorkflowType.Conditional,
          conditional_field: mockConditionalFieldId,
        } as FormWorkflowStepDto

        // Act
        const result = retrieveWorkflowStepEmailAddresses(
          mockForm,
          mockWorkflowStep,
          mockResponses,
        )

        // Assert
        expect(result._unsafeUnwrap()).toEqual([])
      })

      it('should return empty array if no optionsToRecipientsMap is found for the conditional field', () => {
        // Arrange
        const mockConditionalFieldId = 'conditionalField'
        const mockForm = {
          form_fields: [
            generateDefaultField(BasicField.Dropdown, {
              _id: mockConditionalFieldId,
              fieldOptions: ['Option A', 'Option B'],
            }),
          ],
        } as IPopulatedForm
        const mockResponses = {
          [mockConditionalFieldId]: {
            fieldType: BasicField.Dropdown,
            answer: 'Option A',
          },
        } as FieldResponsesV3
        const mockWorkflowStep = {
          workflow_type: WorkflowType.Conditional,
          conditional_field: mockConditionalFieldId,
        } as FormWorkflowStepDto

        // Act
        const result = retrieveWorkflowStepEmailAddresses(
          mockForm,
          mockWorkflowStep,
          mockResponses,
        )

        // Assert
        expect(result._unsafeUnwrap()).toEqual([])
      })
    })

    it('should return an empty array for a conditional step with no dropdown chosen', () => {
      const mockForm = {
        form_fields: [
          generateDefaultField(BasicField.Dropdown, {
            _id: 'someOtherField',
            fieldOptions: ['Option A'],
          }),
        ],
      } as IPopulatedForm

      const result = retrieveWorkflowStepEmailAddresses(
        mockForm,
        { workflow_type: WorkflowType.Conditional } as FormWorkflowStepDto,
        {} as FieldResponsesV4,
      )

      expect(result._unsafeUnwrap()).toEqual([])
    })

    it('should return an empty array if the optionsToRecipientsMap does not contain an email mapping for the option selected', () => {
      // Arrange
      const mockConditionalFieldId = 'conditionalField'
      const mockForm = {
        form_fields: [
          generateDefaultField(BasicField.Dropdown, {
            _id: mockConditionalFieldId,
            fieldOptions: ['Option A', 'Option B'],
            optionsToRecipientsMap: {
              'Option A': ['test1@example.com'],
              'Option B': ['test2@example.com'],
            },
          }),
        ],
      } as IPopulatedForm
      const mockResponses = {
        [mockConditionalFieldId]: {
          fieldType: BasicField.Dropdown,
          answer: 'Option C', // Option not in mapping
        },
      } as FieldResponsesV3
      const mockWorkflowStep = {
        workflow_type: WorkflowType.Conditional,
        conditional_field: mockConditionalFieldId,
      } as FormWorkflowStepDto

      // Act
      const result = retrieveWorkflowStepEmailAddresses(
        mockForm,
        mockWorkflowStep,
        mockResponses,
      )

      // Assert
      expect(result._unsafeUnwrap()).toEqual([])
    })

    it('should return each recipient of a hybrid step once, keeping the first spelling', () => {
      const mockForm = {
        form_fields: [
          generateDefaultField(BasicField.Email, { _id: 'emailA' }),
          generateDefaultField(BasicField.Email, { _id: 'emailB' }),
          generateDefaultField(BasicField.Dropdown, {
            _id: 'dropdownA',
            fieldOptions: ['Finance'],
            optionsToRecipientsMap: {
              Finance: ['finance@example.com', 'applicant@example.com'],
            },
          }),
          generateDefaultField(BasicField.Dropdown, {
            _id: 'dropdownB',
            fieldOptions: ['Legal'],
            optionsToRecipientsMap: { Legal: ['legal@example.com'] },
          }),
        ],
      } as IPopulatedForm
      const mockResponses = {
        emailA: {
          fieldType: BasicField.Email,
          answer: { value: 'Applicant@example.com' },
        },
        emailB: {
          fieldType: BasicField.Email,
          answer: { value: 'LEAD@example.com' },
        },
        dropdownA: {
          fieldType: BasicField.Dropdown,
          answer: { value: 'Finance' },
        },
      } as unknown as FieldResponsesV4
      const mockWorkflowStep = {
        workflow_type: WorkflowType.Hybrid,
        emails: ['lead@example.com'],
        email_fields: ['emailA', 'emailB'],
        dropdown_fields: ['dropdownA', 'dropdownB'],
      } as FormWorkflowStepDto

      const result = retrieveWorkflowStepEmailAddresses(
        mockForm,
        mockWorkflowStep,
        mockResponses,
      )

      expect(result._unsafeUnwrap()).toEqual([
        'lead@example.com',
        'Applicant@example.com',
        'finance@example.com',
      ])
    })
  })

  it('should return an empty array when formFields is not iterable', () => {
    const formFields = null as unknown as FormFieldSchema[]
    const responses: FieldResponsesV3 = {
      '1': {
        fieldType: BasicField.ShortText,
        answer: 'Test answer',
      } as ShortTextResponseV3,
    }

    const result = getQuestionAnswerPairsForMultipleFields({
      formFields,
      responses,
      keepV4ResponseFormat: false,
    })

    expect(result).toEqual([])
  })

  it('should return an empty array when responses is undefined or null', () => {
    const formFields: FormFieldSchema[] = [
      {
        _id: '1',
        title: 'Short Text',
        fieldType: BasicField.ShortText,
      } as IShortTextFieldSchema,
    ]

    const undefinedResult = getQuestionAnswerPairsForMultipleFields({
      formFields,
      responses: undefined as unknown as FieldResponsesV3,
      keepV4ResponseFormat: false,
    })
    expect(undefinedResult).toEqual([])

    const nullResult = getQuestionAnswerPairsForMultipleFields({
      formFields,
      responses: null as unknown as FieldResponsesV3,
      keepV4ResponseFormat: false,
    })
    expect(nullResult).toEqual([])
  })

  describe('buildMrfResponseJson', () => {
    const BASE_ARGS = {
      formId: 'form123',
      responseId: 'abc123',
      timestamp: '1 Jan 2025',
      getVisibleFieldIds: () => new Set<string>(),
      keepV4ResponseFormat: false,
    }

    it('should emit one entry per child attribute for children responses', () => {
      const formFields = [
        {
          _id: '1',
          title: 'Children',
          fieldType: BasicField.Children,
          childrenSubFields: [
            MyInfoChildAttributes.ChildName,
            MyInfoChildAttributes.ChildBirthCertNo,
          ],
        } as unknown as FormFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.Children,
          question: 'Children',
          provenance: {},
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
                [MyInfoChildAttributes.ChildBirthCertNo]: {
                  value: 'T1234567X',
                },
              },
            },
          },
        },
      } as unknown as FieldResponsesV4

      const json = buildMrfResponseJson({
        ...BASE_ARGS,
        formFields,
        responses,
      })

      expect(JSON.parse(json)).toEqual(
        expect.arrayContaining([
          { question: 'Child 1 Name', answer: 'Phua Chu King' },
          {
            question: 'Child 1 Birth certificate number',
            answer: 'T1234567X',
          },
        ]),
      )
    })

    it('should carry raw question text for myinfoVerified responses, children included', () => {
      const formFields = [
        {
          _id: '1',
          title: 'Name',
          fieldType: BasicField.ShortText,
        } as unknown as FormFieldSchema,
        {
          _id: '2',
          title: 'Children',
          fieldType: BasicField.Children,
          childrenSubFields: [MyInfoChildAttributes.ChildName],
        } as unknown as FormFieldSchema,
      ]
      const responses = {
        '1': {
          fieldType: BasicField.ShortText,
          question: 'Name',
          provenance: { myinfoVerified: true },
          answer: { value: 'PHUA CHU KANG' },
        },
        '2': {
          fieldType: BasicField.Children,
          question: 'Children',
          provenance: { myinfoVerified: true },
          answer: {
            child0: {
              value: {
                [MyInfoChildAttributes.ChildName]: {
                  value: 'Phua Chu King',
                },
              },
            },
          },
        },
      } as unknown as FieldResponsesV4

      const result = JSON.parse(
        buildMrfResponseJson({ ...BASE_ARGS, formFields, responses }),
      )

      expect(result).toEqual(
        expect.arrayContaining([
          { question: 'Name', answer: 'PHUA CHU KANG' },
          { question: 'Child 1 Name', answer: 'Phua Chu King' },
        ]),
      )
      expect(JSON.stringify(result)).not.toContain('[Myinfo]')
    })

    it('should prepend Form ID as the first entry, before Response ID and Timestamp', () => {
      const result = JSON.parse(
        buildMrfResponseJson({ ...BASE_ARGS, formFields: [], responses: {} }),
      )
      expect(result[0]).toEqual({ question: 'Form ID', answer: 'form123' })
    })

    it('should include Response ID and Timestamp after Form ID', () => {
      const result = JSON.parse(
        buildMrfResponseJson({ ...BASE_ARGS, formFields: [], responses: {} }),
      )
      expect(result[1]).toEqual({ question: 'Response ID', answer: 'abc123' })
      expect(result[2]).toEqual({ question: 'Timestamp', answer: '1 Jan 2025' })
    })

    it('should include question and answer for a basic field', () => {
      const fieldId = '1'
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: fieldId,
              title: 'Name',
              fieldType: BasicField.ShortText,
            } as IShortTextFieldSchema,
          ],
          responses: {
            [fieldId]: {
              fieldType: BasicField.ShortText,
              answer: { value: 'Alice' },
              question: 'Name',
              provenance: {},
            },
          } as any,
        }),
      )
      expect(result[3]).toEqual({ question: 'Name', answer: 'Alice' })
    })

    it('should output address sub-fields as separate flat entries in Storage order', () => {
      const fieldId = '1'
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: fieldId,
              title: 'Home Address',
              fieldType: BasicField.Address,
            } as IAddressCompoundFieldSchema,
          ],
          responses: {
            [fieldId]: {
              fieldType: BasicField.Address,
              answer: {
                postalCode: { value: '650161' },
                blockNumber: { value: '161' },
                streetName: { value: 'BUKIT BATOK STREET 11' },
                buildingName: { value: '' },
                levelNumber: { value: '01' },
                unitNumber: { value: '02' },
              },
              question: 'Home Address',
              provenance: {},
            },
          } as any,
        }),
      )
      expect(result[3]).toEqual({
        question: 'Home Address - blockNumber',
        answer: '161',
      })
      expect(result[4]).toEqual({
        question: 'Home Address - streetName',
        answer: 'BUKIT BATOK STREET 11',
      })
      expect(result[5]).toEqual({
        question: 'Home Address - buildingName',
        answer: '',
      })
      expect(result[6]).toEqual({
        question: 'Home Address - levelNumber',
        answer: '01',
      })
      expect(result[7]).toEqual({
        question: 'Home Address - unitNumber',
        answer: '02',
      })
      expect(result[8]).toEqual({
        question: 'Home Address - postalCode',
        answer: '650161',
      })
    })

    it.each([
      {
        visibleFieldIds: new Set(['1']),
        keepV4ResponseFormat: false,
        entries: [
          'blockNumber',
          'streetName',
          'buildingName',
          'levelNumber',
          'unitNumber',
          'postalCode',
        ].map((key) => ({ question: `Home Address - ${key}`, answer: '' })),
      },
      {
        visibleFieldIds: new Set<string>(),
        keepV4ResponseFormat: false,
        entries: [],
      },
      {
        visibleFieldIds: new Set<string>(),
        keepV4ResponseFormat: true,
        entries: [{ question: 'Home Address', answer: '' }],
      },
    ])(
      'should key an unanswered address like Storage: blanks when visible, nothing when hidden (visible $visibleFieldIds, keep-v4-response-format $keepV4ResponseFormat)',
      ({ visibleFieldIds, keepV4ResponseFormat, entries }) => {
        const result = JSON.parse(
          buildMrfResponseJson({
            ...BASE_ARGS,
            getVisibleFieldIds: () => visibleFieldIds,
            keepV4ResponseFormat,
            formFields: [
              {
                _id: '1',
                title: 'Home Address',
                fieldType: BasicField.Address,
              } as IAddressCompoundFieldSchema,
            ],
            responses: {},
          }),
        )
        expect(result.slice(3)).toEqual(entries)
      },
    )

    it('should not add [Verified] prefix to email field questions', () => {
      const fieldId = '1'
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: fieldId,
              title: 'Email',
              fieldType: BasicField.Email,
            } as IEmailFieldSchema,
          ],
          responses: {
            [fieldId]: {
              fieldType: BasicField.Email,
              answer: { value: 'alice@example.com', signature: 'sig' },
              question: 'Email',
              provenance: {},
            },
          } as any,
        }),
      )
      expect(result[3]).toEqual({
        question: 'Email',
        answer: 'alice@example.com',
      })
    })

    it('should output empty string for fields with no response', () => {
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: '1',
              title: 'Unanswered',
              fieldType: BasicField.ShortText,
            } as IShortTextFieldSchema,
          ],
          responses: {},
        }),
      )
      expect(result[3]).toEqual({ question: 'Unanswered', answer: '' })
    })

    it('should exclude non-response fields (Section, Statement, Image)', () => {
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: '1',
              title: 'Section Header',
              fieldType: BasicField.Section,
            } as FormFieldSchema,
            {
              _id: '2',
              title: 'Statement',
              fieldType: BasicField.Statement,
            } as FormFieldSchema,
            {
              _id: '3',
              title: 'Image',
              fieldType: BasicField.Image,
            } as FormFieldSchema,
            {
              _id: '4',
              title: 'Name',
              fieldType: BasicField.ShortText,
            } as IShortTextFieldSchema,
          ],
          responses: {
            '4': {
              fieldType: BasicField.ShortText,
              answer: { value: 'Alice' },
              question: 'Name',
              provenance: {},
            },
          } as any,
        }),
      )
      expect(result).toHaveLength(4) // Form ID + Response ID + Timestamp + Name
      expect(result[3]).toEqual({ question: 'Name', answer: 'Alice' })
    })

    it('should not include fieldType in output entries', () => {
      const fieldId = '1'
      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          formFields: [
            {
              _id: fieldId,
              title: 'Name',
              fieldType: BasicField.ShortText,
            } as IShortTextFieldSchema,
          ],
          responses: {
            [fieldId]: {
              fieldType: BasicField.ShortText,
              answer: { value: 'Alice' },
              question: 'Name',
              provenance: {},
            },
          } as any,
        }),
      )
      expect(result[3]).not.toHaveProperty('fieldType')
    })

    it('should label an unanswered attachment or signature like an answered one', () => {
      const formFields = [
        {
          _id: '1',
          title: 'Passport',
          fieldType: BasicField.Attachment,
        } as unknown as FormFieldSchema,
        {
          _id: '2',
          title: 'Signature',
          fieldType: BasicField.Signature,
        } as unknown as FormFieldSchema,
      ]

      const result = JSON.parse(
        buildMrfResponseJson({ ...BASE_ARGS, formFields, responses: {} }),
      )

      expect(result.slice(3)).toEqual([
        { question: '[attachment] Passport', answer: '' },
        { question: '[signature] Signature', answer: '' },
      ])
    })

    it('should leave an unanswered attachment or signature unlabelled when keep-v4-response-format is on', () => {
      const formFields = [
        {
          _id: '1',
          title: 'Passport',
          fieldType: BasicField.Attachment,
        } as unknown as FormFieldSchema,
        {
          _id: '2',
          title: 'Signature',
          fieldType: BasicField.Signature,
        } as unknown as FormFieldSchema,
      ]

      const result = JSON.parse(
        buildMrfResponseJson({
          ...BASE_ARGS,
          keepV4ResponseFormat: true,
          formFields,
          responses: {},
        }),
      )

      expect(result.slice(3)).toEqual([
        { question: 'Passport', answer: '' },
        { question: 'Signature', answer: '' },
      ])
    })

    it.each([
      {
        keepV4ResponseFormat: false,
        entries: [
          { question: '[table] Hobbies (Hobby, Years)', answer: ',' },
          { question: '[table] Hobbies (Hobby, Years)', answer: ',' },
        ],
      },
      {
        keepV4ResponseFormat: true,
        entries: [{ question: 'Hobbies', answer: '' }],
      },
    ])(
      'should key an unanswered table like Storage unless keep-v4-response-format is on ($keepV4ResponseFormat)',
      ({ keepV4ResponseFormat, entries }) => {
        const formFields = [
          {
            _id: '1',
            title: 'Hobbies',
            fieldType: BasicField.Table,
            minimumRows: 2,
            columns: [
              { _id: 'col1', title: 'Hobby' },
              { _id: 'col2', title: 'Years' },
            ],
          } as unknown as FormFieldSchema,
        ]

        const result = JSON.parse(
          buildMrfResponseJson({
            ...BASE_ARGS,
            keepV4ResponseFormat,
            formFields,
            responses: {},
          }),
        )

        expect(result.slice(3)).toEqual(entries)
      },
    )
  })
})
