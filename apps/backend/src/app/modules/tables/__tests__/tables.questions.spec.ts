import {
  BasicField,
  FormFieldDto,
  FormWorkflowDto,
  LogicDto,
  WebhookFieldResponse,
} from 'formsg-shared/types'
import { FieldResponsesV4Input } from 'formsg-shared/utils/v4-answer'

import {
  getMadeUpAnswers,
  getMultirespondentAnswers,
  getStorageAnswers,
  toAnsweredQuestions,
  toQuestions,
} from '../tables.questions'
import { TablesQuestion } from '../tables.types'

import addedExample from './examples/question-added.json'
import deletedExample from './examples/question-deleted.json'
import renamedExample from './examples/question-renamed.json'
import questionsExample from './examples/questions.json'
import responseExample from './examples/response.json'
import step1Example from './examples/step-1.json'
import step2Example from './examples/step-2.json'
import testExample from './examples/test.json'

type Example = Omit<TablesQuestion, 'answer'> & { answer?: unknown }

const toField = ({ id, title, type, options, columns }: Example) =>
  ({
    _id: id,
    title,
    fieldType: type,
    fieldOptions: options,
    columns: columns?.map((name, index) => ({
      _id: `column${index}`,
      title: name,
      columnType: BasicField.ShortText,
    })),
  }) as unknown as FormFieldDto

const toFields = (questions: Example[]) => questions.map(toField)

/** The examples have a shorter list of countries than forms do. */
const withoutCountries = (questions: Example[]) =>
  questions.filter(({ type }) => type !== BasicField.CountryRegion)

const send = (value: unknown) => JSON.parse(JSON.stringify(value))

describe('tables.questions', () => {
  describe('toQuestions', () => {
    it('should list the questions of the shared example', () => {
      const questions = withoutCountries(questionsExample.questions)

      expect(send(toQuestions(toFields(questions)))).toEqual(questions)
    })

    it('should leave out headings, statements and images', () => {
      const fields = [
        BasicField.Section,
        BasicField.Statement,
        BasicField.Image,
      ].map((type) => toField({ id: type, title: type, type }))

      expect(toQuestions(fields)).toEqual([])
    })

    it('should list countries as they are answered', () => {
      const [question] = toQuestions([
        toField({ id: 'a', title: 'Country', type: BasicField.CountryRegion }),
      ])

      expect(question.options).toEqual(
        expect.arrayContaining(['SINGAPORE', 'MALAYSIA']),
      )
    })

    it('should name the columns of a children question', () => {
      const field = {
        ...toField({ id: 'a', title: 'Children', type: BasicField.Children }),
        childrenSubFields: ['childname', 'childbirthcertno'],
      } as unknown as FormFieldDto

      expect(toQuestions([field])[0].columns).toEqual([
        'Name',
        'Birth certificate number',
      ])
    })
  })

  describe('storage mode', () => {
    it('should create the questions of the shared example', () => {
      const examples = withoutCountries(responseExample.questions)
      const responses = examples
        .filter(({ answer }) => answer !== undefined)
        .map(({ id, title, type, answer }) => ({
          _id: id,
          question: title,
          fieldType: type,
          ...(type === BasicField.Signature
            ? { answer: '[[[0,0,0]]]' }
            : Array.isArray(answer)
              ? { answerArray: answer }
              : { answer }),
        })) as unknown as WebhookFieldResponse[]

      expect(
        send(
          toAnsweredQuestions(toFields(examples), getStorageAnswers(responses)),
        ),
      ).toEqual(examples)
    })

    it.each([
      [BasicField.ShortText, { answer: '' }, ''],
      [BasicField.Checkbox, { answerArray: [] }, []],
      [BasicField.Attachment, { answer: '' }, []],
      [BasicField.Attachment, { answer: 'a.pdf' }, ['a.pdf']],
      [BasicField.Attachment, { answerArray: ['a.pdf'] }, ['a.pdf']],
      [BasicField.Signature, { answer: '' }, ''],
      [BasicField.Address, { answerArray: ['', '', '', '', '', ''] }, []],
      [BasicField.Table, { answerArray: [['', '']] }, []],
      [
        BasicField.Table,
        {
          answerArray: [
            ['a', ''],
            ['', ''],
          ],
        },
        [
          ['a', ''],
          ['', ''],
        ],
      ],
    ])('should turn %s %j into %j', (fieldType, answer, expected) => {
      const answers = getStorageAnswers([
        { _id: 'a', question: 'A', fieldType, ...answer },
      ] as unknown as WebhookFieldResponse[])

      expect(answers.get('a')).toEqual(expected)
    })
  })

  describe('multi-respondent', () => {
    const fields = toFields(step1Example.questions)
    const [organisation, size, decision, remarks] = fields.map(({ _id }) => _id)
    const workflow = [
      { edit: [organisation, size] },
      { edit: [size, decision, remarks] },
    ] as unknown as FormWorkflowDto
    const firstStep: FieldResponsesV4Input = {
      [organisation]: {
        fieldType: BasicField.ShortText,
        answer: { value: 'Example Bakery' },
      },
      [size]: {
        fieldType: BasicField.Radio,
        answer: { value: 'Small', isOthersInput: false },
      },
    }

    const answer = (
      responses: FieldResponsesV4Input,
      submittedStepCount: number,
      options: { logics?: LogicDto[]; workflow?: FormWorkflowDto } = {},
    ) =>
      getMultirespondentAnswers({
        fields,
        logics: options.logics ?? [],
        workflow: options.workflow ?? workflow,
        submittedStepCount,
        responses,
      })

    it('should leave out the answers of steps still to come', () => {
      expect(send(toAnsweredQuestions(fields, answer(firstStep, 1)))).toEqual(
        step1Example.questions,
      )
    })

    it('should send the answers of all steps, and blank ones as empty', () => {
      const responses = {
        ...firstStep,
        [size]: {
          fieldType: BasicField.Radio,
          answer: { value: 'Large', isOthersInput: false },
        },
        [decision]: {
          fieldType: BasicField.Dropdown,
          answer: { value: 'Approved' },
        },
      }

      expect(send(toAnsweredQuestions(fields, answer(responses, 2)))).toEqual(
        step2Example.questions,
      )
    })

    describe('when the form has changed since the first step', () => {
      const current = (example: { questions: Example[] }) =>
        toFields(
          example.questions.filter(
            (question) => !('deleted' in question && question.deleted),
          ),
        )
      const responses = (name: string, boothSize: string) => ({
        [organisation]: {
          fieldType: BasicField.ShortText,
          answer: { value: name },
        },
        [size]: {
          fieldType: BasicField.Radio,
          answer: { value: boothSize, isOthersInput: false },
        },
      })

      it('should send the new title of the shared example', () => {
        const answers = answer(responses('Example Florist', 'Large'), 1)

        expect(
          send(toAnsweredQuestions(current(renamedExample), answers, fields)),
        ).toEqual(renamedExample.questions)
      })

      it('should send the new question of the shared example', () => {
        const newFields = current(addedExample)
        const electricity = newFields[newFields.length - 1]._id
        const answers = getMultirespondentAnswers({
          fields: newFields,
          logics: [],
          workflow: [
            { edit: [organisation, size, electricity] },
          ] as unknown as FormWorkflowDto,
          submittedStepCount: 1,
          responses: {
            ...responses('Example Books', 'Small'),
            [electricity]: {
              fieldType: BasicField.Radio,
              answer: { value: 'Needed', isOthersInput: false },
            },
          },
        })

        expect(
          send(toAnsweredQuestions(newFields, answers, newFields)),
        ).toEqual(addedExample.questions)
      })

      it('should mark the deleted question of the shared example', () => {
        const answers = answer(
          {
            ...responses('Example Florist', 'Large'),
            [decision]: {
              fieldType: BasicField.Dropdown,
              answer: { value: 'Approved' },
            },
          },
          2,
        )

        expect(
          send(toAnsweredQuestions(current(deletedExample), answers, fields)),
        ).toEqual(deletedExample.questions)
      })
    })

    it('should send a question left blank when the form has no steps', () => {
      const answers = answer({}, 1, { workflow: [] })

      expect(answers.get(remarks)).toBe('')
    })

    it('should leave out a question hidden by logic', () => {
      const logics = [
        {
          _id: 'logic',
          logicType: 'showFields',
          show: [remarks],
          conditions: [
            {
              field: size,
              state: 'is equals to',
              value: 'Large',
              ifValueType: 'single-select',
            },
          ],
        },
      ] as unknown as LogicDto[]

      const answers = answer(firstStep, 2, { logics })

      expect(answers.has(remarks)).toBe(false)
      expect(answers.has(decision)).toBe(true)
    })

    it('should mark text typed under Others', () => {
      const answers = answer(
        {
          [size]: {
            fieldType: BasicField.Radio,
            answer: { value: 'Tiny', isOthersInput: true },
          },
        },
        1,
      )

      expect(answers.get(size)).toBe('Others: Tiny')
    })

    it('should keep the answer to a question deleted since', () => {
      const current = fields.slice(1)

      const ids = toAnsweredQuestions(
        current,
        answer(firstStep, 1),
        fields,
      ).map(({ id }) => id)

      expect(ids).toEqual([size, decision, remarks, organisation])
    })
  })

  describe('made-up answers', () => {
    it('should answer every question of the shared example', () => {
      const fields = toFields(testExample.questions)
      const answers = getMadeUpAnswers(fields)

      expect([...answers.keys()]).toEqual(fields.map(({ _id }) => _id))
      expect([...answers.values()]).not.toContain(undefined)
    })

    it('should only pick options that exist', () => {
      const fields = toFields(testExample.questions)
      const answers = getMadeUpAnswers(fields)

      const choices = withoutCountries(testExample.questions).filter(
        ({ options }) => options,
      )
      expect(choices.map(({ id }) => answers.get(id))).toEqual(
        choices.map(({ answer }) => answer),
      )
    })
  })
})
