import { CLIENT_CHECKBOX_OTHERS_INPUT_VALUE } from '../../constants/form'
import {
  computeAddressAnswerValue,
  computeAttachmentAnswerValue,
  computeCheckboxAnswerValue,
  computeChildrenAnswerValue,
  computeDateAnswerValue,
  computeMultiAttachmentAnswerValue,
  computeRadioAnswerValue,
  computeSectionAnswerValue,
  computeSignatureAnswerValue,
  computeSingleAnswerValue,
  computeTableAnswerValue,
  computeVerifiableAnswerValue,
  computeYesNoAnswerValue,
} from '../response-value-rules'

/**
 * The per-field-type value rules that decide what a storage-mode V1 entry's
 * answer keys contain.
 *
 * NOTE: We assert on `JSON.stringify` since the JSON is used as the delivered output.
 */

const TABLE_COLUMNS = [
  { _id: 'col-a', title: 'Col A' },
  { _id: 'col-b', title: 'Col B' },
]

const cases = {
  verifiable: {
    answered: () =>
      computeVerifiableAnswerValue({
        value: 'ada@example.com',
        signature: 'a-signature',
      }),
    answeredJson: '{"answer":"ada@example.com","signature":"a-signature"}',
    unanswered: () => computeVerifiableAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },
  'single answer': {
    answered: () => computeSingleAnswerValue('  padded\nparagraph  '),
    answeredJson: '{"answer":"padded\\nparagraph"}',
    unanswered: () => computeSingleAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },
  // Not trimmed, and reformatted from the DATE_PARSE_FORMAT the input carries.
  date: {
    answered: () => computeDateAnswerValue('09/09/2026'),
    answeredJson: '{"answer":"09 Sep 2026"}',
    unanswered: () => computeDateAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },

  // Not trimmed either — Yes/No is a closed set.
  yesno: {
    answered: () => computeYesNoAnswerValue('Yes'),
    answeredJson: '{"answer":"Yes"}',
    unanswered: () => computeYesNoAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },

  attachment: {
    answered: () => computeAttachmentAnswerValue('my document.pdf'),
    answeredJson: '{"answer":"my document.pdf"}',
    unanswered: () => computeAttachmentAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },

  // Others moves to the END of the array, not into the slot it was selected in.
  checkbox: {
    answered: () =>
      computeCheckboxAnswerValue({
        value: ['a', CLIENT_CHECKBOX_OTHERS_INPUT_VALUE, 'b'],
        othersInput: 'my other',
      }),
    answeredJson: '{"answerArray":["a","b","Others: my other"]}',
    unanswered: () => computeCheckboxAnswerValue(undefined),
    unansweredJson: '{"answerArray":[]}',
  },

  radio: {
    answered: () => computeRadioAnswerValue({ value: 'Option A' }),
    answeredJson: '{"answer":"Option A"}',
    unanswered: () => computeRadioAnswerValue(undefined),
    unansweredJson: '{"answer":""}',
  },

  // Composes the column titles into the question, trims each cell, and
  // synthesises `minimumRows` blank rows when there is no input at all.
  table: {
    answered: () =>
      computeTableAnswerValue({
        title: 'Table',
        columns: TABLE_COLUMNS,
        minimumRows: 2,
        input: [{ 'col-a': ' cell a ', 'col-b': 'cell b' }],
      }),
    answeredJson:
      '{"answerArray":[["cell a","cell b"]],"question":"Table (Col A, Col B)"}',
    unanswered: () =>
      computeTableAnswerValue({
        title: 'Table',
        columns: TABLE_COLUMNS,
        minimumRows: 2,
      }),
    unansweredJson:
      '{"answerArray":[["",""],["",""]],"question":"Table (Col A, Col B)"}',
  },

  children: {
    answered: () =>
      computeChildrenAnswerValue({
        numberOfSubFields: 2,
        input: { child: [['Kid One', '01/01/2015']] },
      }),
    answeredJson: '{"answerArray":[["Kid One","01/01/2015"]]}',
    unanswered: () => computeChildrenAnswerValue({ numberOfSubFields: 2 }),
    unansweredJson: '{"answerArray":[["",""]]}',
  },

  // Postal code moves to the end of the array.
  address: {
    answered: () =>
      computeAddressAnswerValue({
        addressSubFields: {
          postalCode: '123456',
          blockNumber: '10',
          streetName: 'Main Street',
          buildingName: 'The Building',
          levelNumber: '05',
          unitNumber: '09',
        },
      }),
    answeredJson:
      '{"answerArray":["10","Main Street","The Building","05","09","123456"]}',
    unanswered: () => computeAddressAnswerValue(undefined),
    unansweredJson: '{"answerArray":[]}',
  },

  signature: {
    answered: () =>
      computeSignatureAnswerValue({ type: 'draw', value: [[[1, 2, 0.5]]] }),
    answeredJson: '{"answerArray":["draw","[[[1,2,0.5]]]"]}',
    unanswered: () => computeSignatureAnswerValue(undefined),
    unansweredJson: '{"answerArray":["",""]}',
  },
}

describe('response value rules', () => {
  it.each([
    ['  +6561234567  ', '+6561234567'],
    ['  42  ', '42'],
    ['  4.2  ', '4.2'],
    ['  Option A  ', 'Option A'],
    ['  5  ', '5'],
    ['  S1234567D  ', 'S1234567D'],
    ['  T09LL0001B  ', 'T09LL0001B'],
  ])('trims only surrounding whitespace in %j', (input, expected) => {
    expect(computeSingleAnswerValue(input)).toEqual({ answer: expected })
  })

  it('marks a section as a header with an empty answer', () => {
    expect(JSON.stringify(computeSectionAnswerValue())).toBe(
      '{"answer":"","isHeader":true}',
    )
  })

  it('omits the signature from the bytes for an unverified answer', () => {
    expect(
      JSON.stringify(computeVerifiableAnswerValue({ value: '+6598765432' })),
    ).toBe('{"answer":"+6598765432"}')
  })

  describe.each(Object.entries(cases))('%s', (_name, ruleCase) => {
    it('serializes the answered value', () => {
      expect(JSON.stringify(ruleCase.answered())).toBe(ruleCase.answeredJson)
    })

    it('serializes the unanswered value', () => {
      expect(JSON.stringify(ruleCase.unanswered())).toBe(
        ruleCase.unansweredJson,
      )
    })
  })

  it('keeps an absent verifiable signature as a present key', () => {
    expect('signature' in computeVerifiableAnswerValue(undefined)).toBe(true)
  })

  it('lists multi-file names in answerArray only, like a checkbox', () => {
    expect(
      JSON.stringify(computeMultiAttachmentAnswerValue(['a.pdf', 'b.jpg'])),
    ).toBe('{"answerArray":["a.pdf","b.jpg"]}')
  })

  describe('checkbox', () => {
    it('leaves a selection without Others in its original order', () => {
      expect(computeCheckboxAnswerValue({ value: ['b', 'a'] })).toEqual({
        answerArray: ['b', 'a'],
      })
    })

    it('treats an untouched checkbox group as unanswered', () => {
      // `false` is a react-hook-form artifact of a group that never fired a
      // change event.
      expect(
        computeCheckboxAnswerValue({ value: false, othersInput: 'ignored' }),
      ).toEqual({ answerArray: [] })
    })

    /**
     * RATIONALE: The browser holds a present-but-`undefined` `othersInput`;
     * V4 content omits the key instead. The rule must coalesce the value,
     * not test for the key, so both cases produce the same bytes and neither
     * shows the consumer a literal `"undefined"`.
     */
    it('renders a present but undefined othersInput as a bare prefix', () => {
      expect(
        computeCheckboxAnswerValue({
          value: ['a', CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
          othersInput: undefined,
        }),
      ).toEqual({ answerArray: ['a', 'Others: '] })
    })

    it('renders an absent othersInput key as a bare prefix', () => {
      expect(
        computeCheckboxAnswerValue({
          value: ['a', CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
        }),
      ).toEqual({ answerArray: ['a', 'Others: '] })
    })
  })

  describe('radio', () => {
    it('prefixes the Others free-text answer', () => {
      expect(
        computeRadioAnswerValue({
          value: '!!FORMSG_INTERNAL_RADIO_OTHERS_VALUE!!',
          othersInput: 'my other',
        }),
      ).toEqual({ answer: 'Others: my other' })
    })

    it('accepts the V3 Others-only response shape', () => {
      expect(computeRadioAnswerValue({ othersInput: 'from v3' })).toEqual({
        answer: 'from v3',
      })
    })
  })

  describe('table', () => {
    it('synthesises no rows when minimumRows is absent', () => {
      expect(
        computeTableAnswerValue({ title: 'Table', columns: TABLE_COLUMNS }),
      ).toEqual({ answerArray: [], question: 'Table (Col A, Col B)' })
    })

    it("treats the form builder's empty-string minimumRows as no minimum", () => {
      expect(
        computeTableAnswerValue({
          title: 'Table',
          columns: TABLE_COLUMNS,
          minimumRows: '',
        }),
      ).toEqual({ answerArray: [], question: 'Table (Col A, Col B)' })
    })

    it('orders cells by the column order, not the input key order', () => {
      expect(
        computeTableAnswerValue({
          title: 'Table',
          columns: TABLE_COLUMNS,
          input: [{ 'col-b': 'b', 'col-a': 'a' }],
        }).answerArray,
      ).toEqual([['a', 'b']])
    })
  })
})
