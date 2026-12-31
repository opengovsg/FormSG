import {
  generateSingleAnswerFormData,
  generateSingleAnswerJson,
} from '__tests__/unit/backend/helpers/generate-email-data'
import {
  generateNewAttachmentResponse,
  generateNewCheckboxResponse,
  generateNewSingleAnswerResponse,
  generateNewTableResponse,
} from '__tests__/unit/backend/helpers/generate-form-data'
import { types as basicTypes } from 'formsg-shared/constants/field/basic'
import {
  BasicField,
  FormAuthType,
  MyInfoAttribute,
  TableRow,
} from 'formsg-shared/types'

import {
  ATTACHMENT_PREFIX,
  MYINFO_PREFIX,
  TABLE_PREFIX,
  VERIFIED_PREFIX,
} from '../email-submission.constants'
import { SubmissionEmailObj } from '../email-submission.util'

const ALL_SINGLE_SUBMITTED_RESPONSES = basicTypes
  // Attachments are special cases, requiring filename and content
  // Section fields are not submitted
  .filter(
    (t) =>
      !t.answerArray &&
      ![BasicField.Attachment, BasicField.Section].includes(t.name),
  )
  .map((t) => generateNewSingleAnswerResponse(t.name))

describe('email-submission.util', () => {
  describe('Submission Email Object', () => {
    it('should return email data correctly for all single answer field types', () => {
      const emailData = new SubmissionEmailObj(
        ALL_SINGLE_SUBMITTED_RESPONSES,
        new Set(),
        FormAuthType.NIL,
      )
      const expectedDataCollationData = ALL_SINGLE_SUBMITTED_RESPONSES.map(
        generateSingleAnswerJson,
      )
      const expectedFormData = ALL_SINGLE_SUBMITTED_RESPONSES.map(
        generateSingleAnswerFormData,
      )
      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should exclude section fields from JSON data', () => {
      const response = generateNewSingleAnswerResponse(BasicField.Section)

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )
      expect(emailData.dataCollationData).toEqual([])
      expect(emailData.formData).toEqual([
        generateSingleAnswerFormData(response),
      ])
    })

    it('keeps hidden answers in JSON but omits them from the email, preserving order and blank answers', () => {
      const emailData = new SubmissionEmailObj(
        [
          generateNewSingleAnswerResponse(BasicField.ShortText, {
            question: 'Name',
            answer: 'Alex',
            isVisible: true,
          }),
          generateNewSingleAnswerResponse(BasicField.ShortText, {
            question: 'Nickname',
            answer: '',
            isVisible: true,
          }),
          generateNewSingleAnswerResponse(BasicField.LongText, {
            question: 'Notes',
            answer: 'Hidden',
            isVisible: false,
          }),
          generateNewSingleAnswerResponse(BasicField.Mobile, {
            question: 'Phone',
            answer: '',
            isVisible: undefined,
          }),
        ],
        new Set(),
        FormAuthType.NIL,
      )

      expect(emailData.dataCollationData).toEqual([
        { question: 'Name', answer: 'Alex' },
        { question: 'Nickname', answer: '' },
        { question: 'Notes', answer: 'Hidden' },
        { question: 'Phone', answer: '' },
      ])
      expect(emailData.formData).toEqual([
        {
          question: 'Name',
          answer: 'Alex',
          answerTemplate: ['Alex'],
          fieldType: BasicField.ShortText,
        },
        {
          question: 'Nickname',
          answer: '',
          answerTemplate: [''],
          fieldType: BasicField.ShortText,
        },
        {
          question: 'Phone',
          answer: '',
          answerTemplate: [''],
          fieldType: BasicField.Mobile,
        },
      ])
    })

    it('should generate table answers with [table] prefix in form and JSON data', () => {
      const response = generateNewTableResponse()

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const question = response.question
      const firstRow = response.answerArray[0].join(',')
      const secondRow = response.answerArray[1].join(',')

      const expectedDataCollationData = [
        { question: `${TABLE_PREFIX}${question}`, answer: firstRow },
        { question: `${TABLE_PREFIX}${question}`, answer: secondRow },
      ]

      const expectedFormData = [
        {
          question: `${TABLE_PREFIX}${question}`,
          answer: firstRow,
          answerTemplate: [firstRow],
          fieldType: BasicField.Table,
        },
        {
          question: `${TABLE_PREFIX}${question}`,
          answer: secondRow,
          answerTemplate: [secondRow],
          fieldType: BasicField.Table,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should generate checkbox answers correctly', () => {
      const response = generateNewCheckboxResponse()

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, answerArray, fieldType } = response
      const answer = answerArray.join(', ')

      const expectedDataCollationData = [{ question, answer }]
      const expectedFormData = [
        {
          question,
          answer,
          answerTemplate: [answer],
          fieldType,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should generate attachment answers with [attachment] prefix in form and JSON data', () => {
      const response = generateNewAttachmentResponse()

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, answer, fieldType } = response

      const expectedDataCollationData = [
        { question: `${ATTACHMENT_PREFIX}${question}`, answer },
      ]
      const expectedFormData = [
        {
          question: `${ATTACHMENT_PREFIX}${question}`,
          answer,
          answerTemplate: [answer],
          fieldType,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('lists each file in a multi-file answer', () => {
      const response = {
        ...generateNewAttachmentResponse(),
        answer: 'a.pdf;b.jpg',
        answerArray: ['a.pdf', 'b.jpg'],
      }

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      expect(emailData.formData[0]).toMatchObject({
        answer: 'a.pdf;b.jpg',
        answerTemplate: ['a.pdf;b.jpg'],
      })
      expect(emailData.dataCollationData[0]).toMatchObject({
        answer: 'a.pdf;b.jpg',
      })
    })

    it('should split single answer fields by newline', () => {
      const answer = 'first line\nsecond line'
      const response = generateNewSingleAnswerResponse(BasicField.ShortText, {
        answer,
      })

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, fieldType } = response

      const expectedDataCollationData = [{ question, answer }]
      const expectedFormData = [
        {
          question,
          answer,
          answerTemplate: ['first line', 'second line'],
          fieldType,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should split table answers by newline', () => {
      const answerArray = [
        ['firstLine\nsecondLine', 'thirdLine\nfourthLine'],
      ] as TableRow[]
      const response = generateNewTableResponse({ answerArray })

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, fieldType } = response

      const answer = answerArray[0].join(',')

      const expectedDataCollationData = [
        { question: `${TABLE_PREFIX}${question}`, answer },
      ]
      const expectedFormData = [
        {
          question: `${TABLE_PREFIX}${question}`,
          answer,
          answerTemplate: ['firstLine', 'secondLine,thirdLine', 'fourthLine'],
          fieldType,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should split checkbox answers by newline', () => {
      const answerArray = ['firstLine\nsecondLine', 'thirdLine\nfourtLine']
      const response = generateNewCheckboxResponse({ answerArray })

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, fieldType } = response
      const answer = answerArray.join(', ')

      const expectedDataCollationData = [{ question, answer }]
      const expectedFormData = [
        {
          question,
          answer,
          answerTemplate: ['firstLine', 'secondLine, thirdLine', 'fourtLine'],
          fieldType,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should prefix verified fields with [verified] only in form data', () => {
      const response = generateNewSingleAnswerResponse(BasicField.Email, {
        isUserVerified: true,
      })

      const emailData = new SubmissionEmailObj(
        [response],
        new Set(),
        FormAuthType.NIL,
      )

      const { question, answer } = response

      const expectedDataCollationData = [{ question, answer }]
      const expectedFormData = [
        {
          question: `${VERIFIED_PREFIX}${question}`,
          answer,
          answerTemplate: [answer],
          fieldType: BasicField.Email,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })

    it('should prefix MyInfo-verified fields with [MyInfo] only in form data', () => {
      // MyInfo-verified
      const nameResponse = generateNewSingleAnswerResponse(
        BasicField.ShortText,
        {
          myInfo: { attr: MyInfoAttribute.Name },
          answer: 'name',
        },
      )

      // MyInfo field but not MyInfo-verified
      const vehicleResponse = generateNewSingleAnswerResponse(
        BasicField.ShortText,
        {
          myInfo: { attr: MyInfoAttribute.VehicleNo },
          answer: 'vehiclenumber',
        },
      )

      const emailData = new SubmissionEmailObj(
        [nameResponse, vehicleResponse],
        new Set([nameResponse._id]),
        FormAuthType.MyInfo,
      )

      const expectedDataCollationData = [
        { question: nameResponse.question, answer: nameResponse.answer },
        {
          question: vehicleResponse.question,
          answer: vehicleResponse.answer,
        },
      ]
      const expectedFormData = [
        {
          // Prefixed because its ID was in the Set
          question: `${MYINFO_PREFIX}${nameResponse.question}`,
          answer: nameResponse.answer,
          answerTemplate: [nameResponse.answer],
          fieldType: BasicField.ShortText,
        },
        {
          // Not prefixed because ID not in Set
          question: vehicleResponse.question,
          answer: vehicleResponse.answer,
          answerTemplate: [vehicleResponse.answer],
          fieldType: BasicField.ShortText,
        },
      ]

      expect(emailData.dataCollationData).toEqual(expectedDataCollationData)
      expect(emailData.formData).toEqual(expectedFormData)
    })
  })
})
