import {
  adaptV3ToV4,
  MAX_V3_CHILD_FIELDS,
  MAX_V3_CHILDREN_CELLS,
  MAX_V3_FIELDS,
  MAX_V3_TABLE_ROWS,
  MAX_V3_TOTAL_CELLS,
} from '../../src/adapt-v3-to-v4'
import { FieldType, FormFieldsV3 } from '../../src/types'
import { AddressAnswerV4 } from '../../src/types-v4'

describe('adaptV3ToV4', () => {
  describe('generic string fields', () => {
    const stringFieldTypes = [
      'section',
      'number',
      'decimal',
      'textfield',
      'textarea',
      'homeno',
      'dropdown',
      'rating',
      'nric',
      'uen',
      'date',
      'country_region',
    ] as const

    it.each(stringFieldTypes)(
      'should convert %s field answer to { value } shape',
      (fieldType) => {
        const v3: FormFieldsV3 = {
          field1: { fieldType, answer: 'hello' },
        }

        const result = adaptV3ToV4(v3)

        expect(result.field1).toEqual(
          expect.objectContaining({
            fieldType,
            answer: { value: 'hello' },
          })
        )
      }
    )
  })

  describe('yes_no field', () => {
    it('should convert Yes answer', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'yes_no', answer: 'Yes' },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({ value: 'Yes' })
    })

    it('should convert No answer', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'yes_no', answer: 'No' },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({ value: 'No' })
    })
  })

  describe('email field', () => {
    it('should convert email answer with signature', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'email',
          answer: { value: 'test@example.com', signature: 'abc123' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: 'test@example.com',
        signature: 'abc123',
      })
    })

    it('should convert email answer without signature', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'email',
          answer: { value: 'test@example.com' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({ value: 'test@example.com' })
      expect(result.field1.answer).not.toHaveProperty('signature')
    })
  })

  describe('mobile field', () => {
    it('should convert mobile answer with signature', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'mobile',
          answer: { value: '+6591234567', signature: 'sig' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: '+6591234567',
        signature: 'sig',
      })
    })
  })

  describe('radiobutton field', () => {
    it('should convert normal radio selection', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'radiobutton',
          answer: { value: 'Option A' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: 'Option A',
        isOthersInput: false,
      })
    })

    it('should convert others input', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'radiobutton',
          answer: { othersInput: 'Custom answer' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: 'Custom answer',
        isOthersInput: true,
      })
    })
  })

  describe('checkbox field', () => {
    it('should convert checkbox answer without others', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'checkbox',
          answer: { value: ['A', 'B'] },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({ value: ['A', 'B'] })
      expect(result.field1.answer).not.toHaveProperty('othersInput')
    })

    it('should convert checkbox answer with others', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'checkbox',
          answer: { value: ['A'], othersInput: 'Custom' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: ['A'],
        othersInput: 'Custom',
      })
    })

    it('should preserve internal checkbox others sentinel in value array', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'checkbox',
          answer: {
            value: ['A', '!!FORMSG_INTERNAL_CHECKBOX_OTHERS_VALUE!!'],
            othersInput: 'Custom',
          },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: ['A', '!!FORMSG_INTERNAL_CHECKBOX_OTHERS_VALUE!!'],
        othersInput: 'Custom',
      })
    })
  })

  describe('attachment field', () => {
    it('should convert attachment answer with md5Hash', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'attachment',
          answer: {
            hasBeenScanned: true,
            answer: 'file.pdf',
            md5Hash: 'abc123',
          },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: 'file.pdf',
        hasBeenScanned: true,
        md5Hash: 'abc123',
      })
    })

    it('should convert attachment answer without md5Hash', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'attachment',
          answer: { hasBeenScanned: false, answer: 'doc.txt' },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: 'doc.txt',
        hasBeenScanned: false,
      })
      expect(result.field1.answer).not.toHaveProperty('md5Hash')
    })
  })

  describe('table field', () => {
    it('should convert table rows to keyed object with UUID keys', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'table',
          answer: [
            { col1: 'a', col2: 'b' },
            { col1: 'c', col2: 'd' },
          ],
        },
      }

      const result = adaptV3ToV4(v3)

      const tableAnswer = result.field1.answer as Record<
        string,
        { rowNum: number; value: Record<string, string> }
      >
      const rows = Object.entries(tableAnswer)
      expect(rows).toHaveLength(2)

      // Keys should be UUIDs
      for (const [key] of rows) {
        expect(key).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
        )
      }

      // Sort by rowNum to verify values
      rows.sort((a, b) => a[1].rowNum - b[1].rowNum)
      expect(rows[0][1]).toEqual({ rowNum: 0, value: { col1: 'a', col2: 'b' } })
      expect(rows[1][1]).toEqual({ rowNum: 1, value: { col1: 'c', col2: 'd' } })
    })

    it('should reject a non-array answer with a large length', () => {
      const v3 = {
        x: { fieldType: 'table', answer: { length: 1e9 } },
      } as unknown as FormFieldsV3

      expect(() => adaptV3ToV4(v3)).toThrow(/expected an array of rows/)
    })

    it.each([null, 'rows', 3, {}])(
      'should reject a non-array answer (%p)',
      (answer) => {
        const v3 = {
          x: { fieldType: 'table', answer },
        } as unknown as FormFieldsV3

        expect(() => adaptV3ToV4(v3)).toThrow(/expected an array of rows/)
      }
    )

    it.each([
      ['null', null],
      ['a string', 'row'],
      ['a number', 3],
      ['an array', ['a']],
      ['a number cell', { col1: 1 }],
      ['a null cell', { col1: null }],
      ['a nested object cell', { col1: { value: 'a' } }],
    ])('should reject a table whose row is %s', (_, row) => {
      const v3 = {
        x: { fieldType: 'table', answer: [{ col1: 'a' }, row] },
      } as unknown as FormFieldsV3

      expect(() => adaptV3ToV4(v3)).toThrow(/expected rows of string values/)
    })

    it('should accept a table at the row limit', () => {
      const v3: FormFieldsV3 = {
        x: {
          fieldType: 'table',
          answer: Array.from({ length: MAX_V3_TABLE_ROWS }, () => ({})),
        },
      }

      const result = adaptV3ToV4(v3)

      expect(Object.keys(result.x.answer)).toHaveLength(MAX_V3_TABLE_ROWS)
    })

    it('should reject a table over the row limit', () => {
      const v3: FormFieldsV3 = {
        x: {
          fieldType: 'table',
          answer: Array.from({ length: MAX_V3_TABLE_ROWS + 1 }, () => ({})),
        },
      }

      expect(() => adaptV3ToV4(v3)).toThrow(/exceeds/)
    })
  })

  describe('children field', () => {
    it('should convert children answer', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'children',
          answer: {
            child: [
              ['Alice', '10'],
              ['Bob', '12'],
            ],
            childFields: ['name', 'age'],
          },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        child0: {
          value: {
            name: { value: 'Alice', myInfo: { attr: 'name' } },
            age: { value: '10', myInfo: { attr: 'age' } },
          },
        },
        child1: {
          value: {
            name: { value: 'Bob', myInfo: { attr: 'name' } },
            age: { value: '12', myInfo: { attr: 'age' } },
          },
        },
      })
    })

    it.each([
      ['answer is null', null],
      ['child is missing', { childFields: ['name'] }],
      ['childFields is missing', { child: [['Alice']] }],
      [
        'child has a large length',
        { child: { length: 1e9 }, childFields: ['name'] },
      ],
      [
        'childFields has a large length',
        { child: [['Alice']], childFields: { length: 1e9 } },
      ],
      ['a child is not an array', { child: ['Alice'], childFields: ['name'] }],
    ])('should reject when %s', (_, answer) => {
      const v3 = {
        x: { fieldType: 'children', answer },
      } as unknown as FormFieldsV3

      expect(() => adaptV3ToV4(v3)).toThrow(/expected child and childFields/)
    })

    it.each([
      [
        'childFields has a non-string entry',
        { child: [['Alice']], childFields: ['name', 1] },
      ],
      [
        'childFields has too many entries',
        {
          child: [['Alice']],
          childFields: Array.from(
            { length: MAX_V3_CHILD_FIELDS + 1 },
            (_, i) => `attr${i}`
          ),
        },
      ],
    ])('should reject when %s', (_, answer) => {
      const v3 = {
        x: { fieldType: 'children', answer },
      } as unknown as FormFieldsV3

      expect(() => adaptV3ToV4(v3)).toThrow(/childFields strings/)
    })

    it('should reject a child with more values than childFields', () => {
      const v3: FormFieldsV3 = {
        x: {
          fieldType: 'children',
          answer: {
            child: [['Alice', '10', 'extra']],
            childFields: ['name', 'age'],
          },
        },
      }

      expect(() => adaptV3ToV4(v3)).toThrow(/more values than childFields/)
    })

    // Real arrays still multiply: child.length × childFields.length entries.
    it('should reject when child × childFields exceeds the cell limit', () => {
      const childFields = Array.from(
        { length: MAX_V3_CHILD_FIELDS },
        (_, i) => `attr${i}`
      )
      const v3: FormFieldsV3 = {
        x: {
          fieldType: 'children',
          answer: {
            child: Array.from(
              { length: MAX_V3_CHILDREN_CELLS / MAX_V3_CHILD_FIELDS + 1 },
              () => []
            ),
            childFields,
          },
        },
      }

      expect(() => adaptV3ToV4(v3)).toThrow(/exceeds/)
    })
  })

  describe('address field', () => {
    it('should convert address answer', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'address',
          answer: {
            addressSubFields: {
              postalCode: '123456',
              blockNumber: '1',
              streetName: 'Test St',
              buildingName: 'Tower',
              levelNumber: '10',
              unitNumber: '01',
            },
          },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        postalCode: { value: '123456' },
        blockNumber: { value: '1' },
        streetName: { value: 'Test St' },
        buildingName: { value: 'Tower' },
        levelNumber: { value: '10' },
        unitNumber: { value: '01' },
      })
    })

    it('should default missing address subfields to empty string', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'address',
          answer: {
            addressSubFields: { postalCode: '123456' },
          },
        },
      }

      const result = adaptV3ToV4(v3)

      expect((result.field1.answer as AddressAnswerV4).blockNumber).toEqual({
        value: '',
      })
    })
  })

  describe('signature field', () => {
    it('should convert signature answer', () => {
      const strokeData: [number, number, number][][] = [
        [
          [10, 20, 0.5],
          [11, 21, 0.6],
        ],
      ]
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'signature',
          answer: { type: 'draw', value: strokeData },
        },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.answer).toEqual({
        value: strokeData,
        type: 'draw',
      })
    })
  })

  describe('options', () => {
    it('should use provided provenance', () => {
      const provenance = { submittedAt: '2025-06-01T12:00:00.000Z' }
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'textfield', answer: 'hi' },
      }

      const result = adaptV3ToV4(v3, { provenance })

      expect(result.field1.provenance).toEqual(provenance)
    })

    it('should leave provenance empty when none is provided', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'textfield', answer: 'hi' },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.provenance).toStrictEqual({})
    })

    it('should populate question from formFields metadata', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'textfield', answer: 'hi' },
      }

      const result = adaptV3ToV4(v3, {
        formFields: { field1: { question: 'What is your name?' } },
      })

      expect(result.field1.question).toBe('What is your name?')
    })

    it('should include table column names from formFields when converting V3 responses to V4', () => {
      const subFields = { column: { question: 'Member name' } }
      const result = adaptV3ToV4(
        { table: { fieldType: 'table', answer: [{ column: 'Alice' }] } },
        { formFields: { table: { question: 'Members', subFields } } }
      )
      expect(result.table.subFields).toEqual(subFields)
      expect(Object.values(result.table.answer)).toEqual([
        { rowNum: 0, value: { column: 'Alice' } },
      ])
    })

    it('should prepend [Myinfo] to question when myInfo is present', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'textfield', answer: 'hi' },
      }

      const result = adaptV3ToV4(v3, {
        formFields: {
          field1: { question: 'Name', myInfo: { attr: 'name' } },
        },
      })

      expect(result.field1.question).toBe('[Myinfo] Name')
      expect(result.field1.myInfo).toEqual({ attr: 'name' })
    })

    it('should use empty question when formFields not provided', () => {
      const v3: FormFieldsV3 = {
        field1: { fieldType: 'textfield', answer: 'hi' },
      }

      const result = adaptV3ToV4(v3)

      expect(result.field1.question).toBe('')
    })
  })

  describe('multiple fields', () => {
    it('should convert multiple fields in a single call', () => {
      const v3: FormFieldsV3 = {
        f1: { fieldType: 'textfield', answer: 'hello' },
        f2: { fieldType: 'yes_no', answer: 'Yes' },
        f3: { fieldType: 'number', answer: '42' },
      }

      const result = adaptV3ToV4(v3)

      expect(Object.keys(result)).toEqual(['f1', 'f2', 'f3'])
      expect(result.f1.answer).toEqual({ value: 'hello' })
      expect(result.f2.answer).toEqual({ value: 'Yes' })
      expect(result.f3.answer).toEqual({ value: '42' })
    })
  })

  describe('unknown field types', () => {
    it('should reject an unknown field type', () => {
      const v3: FormFieldsV3 = {
        field1: {
          fieldType: 'unknown_type' as FieldType,
          answer: 'some value',
        },
      }

      expect(() => adaptV3ToV4(v3)).toThrow(/Invalid field type: unknown_type/)
    })
  })

  describe('request budget', () => {
    const CHILD_FIELDS = Array.from(
      { length: MAX_V3_CHILD_FIELDS },
      (_, i) => `attr${i}`
    )
    const tableAnswer = (rows: number) =>
      Array.from({ length: rows }, () => ({ col: 'a' }))
    const childrenAnswer = (children: number) => ({
      child: Array.from({ length: children }, () => []),
      childFields: CHILD_FIELDS,
    })
    const fields = (count: number, field: FormFieldsV3[string]): FormFieldsV3 =>
      Object.fromEntries(
        Array.from({ length: count }, (_, i) => [`f${i}`, field])
      )

    it('should accept a body at the field limit', () => {
      const v3 = fields(MAX_V3_FIELDS, { fieldType: 'textfield', answer: 'a' })

      expect(Object.keys(adaptV3ToV4(v3))).toHaveLength(MAX_V3_FIELDS)
    })

    it('should reject a body over the field limit', () => {
      const v3 = fields(MAX_V3_FIELDS + 1, {
        fieldType: 'textfield',
        answer: 'a',
      })

      expect(() => adaptV3ToV4(v3)).toThrow(/fields exceeds/)
    })

    it('should accept table rows summing to the total budget', () => {
      const v3 = fields(50, { fieldType: 'table', answer: tableAnswer(1_000) })

      const result = adaptV3ToV4(v3)

      expect(Object.keys(result.f49.answer)).toHaveLength(1_000)
    })

    it('should reject table rows summing over the total budget', () => {
      const v3 = fields(51, { fieldType: 'table', answer: tableAnswer(1_000) })

      expect(() => adaptV3ToV4(v3)).toThrow(/table rows and children cells/)
    })

    it('should count table rows and children cells against one budget', () => {
      const v3: FormFieldsV3 = {
        ...fields(25, { fieldType: 'table', answer: tableAnswer(1_000) }),
        ...Object.fromEntries(
          Array.from({ length: 26 }, (_, i) => [
            `c${i}`,
            { fieldType: 'children', answer: childrenAnswer(125) },
          ])
        ),
      }

      expect(() => adaptV3ToV4(v3)).toThrow(/table rows and children cells/)
    })

    it('should reject a 3MB body of maximally expanding answers', () => {
      const answer = childrenAnswer(MAX_V3_CHILDREN_CELLS / MAX_V3_CHILD_FIELDS)
      const answerSize = JSON.stringify({
        fieldType: 'children',
        answer,
      }).length
      const count = Math.floor((3_000_000 - 2) / (answerSize + 10)) - 1
      const v3 = fields(count, { fieldType: 'children', answer })
      const bodySize = JSON.stringify(v3).length
      expect(bodySize).toBeGreaterThan(2_900_000)
      expect(bodySize).toBeLessThan(3_000_000)
      expect(count).toBeLessThan(MAX_V3_FIELDS)
      expect(count * MAX_V3_CHILDREN_CELLS).toBeGreaterThan(MAX_V3_TOTAL_CELLS)

      expect(() => adaptV3ToV4(v3)).toThrow(/table rows and children cells/)
    })
  })
})
