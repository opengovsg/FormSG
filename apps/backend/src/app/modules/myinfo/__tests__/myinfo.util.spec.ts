import { ObjectId } from 'bson'
import {
  BasicField,
  MyInfoAttribute,
  MyInfoChildAttributes,
  MyInfoChildData,
} from 'formsg-shared/types'

import { IHashes } from 'src/types'
import { PossiblyPrefilledField } from 'src/types/field/myinfoField'

import {
  ProcessedChildrenResponse,
  ProcessedFieldResponse,
} from '../../submission/submission.types'
import { hashMyInfoValue } from '../myinfo.hash'
import {
  compareHashedValues,
  getMyInfoAttr,
  getMyInfoChildHashKey,
  hashFieldValues,
} from '../myinfo.util'

describe('myinfo.util', () => {
  describe('hashFieldValues (NRIC/FIN)', () => {
    const fields = [
      {
        _id: new ObjectId().toHexString(),
        fieldType: BasicField.Nric,
        myInfo: { attr: MyInfoAttribute.UinFin },
        fieldValue: 'S1234567A',
        disabled: true,
      },
      {
        _id: new ObjectId().toHexString(),
        fieldType: BasicField.ShortText,
        myInfo: { attr: MyInfoAttribute.Name },
        fieldValue: 'Tan',
        disabled: true,
      },
    ] as unknown as PossiblyPrefilledField[]

    it('should hash a prefilled NRIC/FIN by default', () => {
      expect(Object.keys(hashFieldValues(fields))).toEqual([
        MyInfoAttribute.UinFin,
        MyInfoAttribute.Name,
      ])
    })

    it('should skip NRIC/FIN for a later step login', () => {
      expect(
        Object.keys(hashFieldValues(fields, undefined, { skipUinFin: true })),
      ).toEqual([MyInfoAttribute.Name])
    })
  })

  describe('compareHashedValues (HMAC hashes)', () => {
    const resolve = async (
      promises: Record<string, Promise<boolean>>,
    ): Promise<Record<string, boolean>> =>
      Object.fromEntries(
        await Promise.all(
          Object.entries(promises).map(async ([k, p]) => [k, await p] as const),
        ),
      )

    const makeNameResponse = (fieldId: string, answer: string) =>
      ({
        _id: fieldId,
        question: 'Name',
        fieldType: BasicField.ShortText,
        answer,
        myInfo: { attr: MyInfoAttribute.Name },
        isVisible: true,
      }) as unknown as ProcessedFieldResponse

    it('should verify a field against an HMAC hash keyed by its attribute', async () => {
      const fieldId = new ObjectId().toHexString()
      const hashes = {
        [MyInfoAttribute.Name]: hashMyInfoValue(MyInfoAttribute.Name, 'TAN'),
      } as IHashes

      await expect(
        resolve(
          compareHashedValues([makeNameResponse(fieldId, 'TAN')], hashes),
        ),
      ).resolves.toEqual({ [fieldId]: true })
      await expect(
        resolve(
          compareHashedValues([makeNameResponse(fieldId, 'LIM')], hashes),
        ),
      ).resolves.toEqual({ [fieldId]: false })
    })

    it('should verify a child against HMAC hashes keyed by its MyInfo record', async () => {
      const fieldId = new ObjectId().toHexString()
      const subFields = [
        MyInfoChildAttributes.ChildName,
        MyInfoChildAttributes.ChildDateOfBirth,
      ]
      const recordKey = (attr: MyInfoChildAttributes) =>
        getMyInfoChildHashKey(fieldId, attr, 1, 'SECOND CHILD')
      const hashes = {
        [recordKey(MyInfoChildAttributes.ChildName)]: hashMyInfoValue(
          recordKey(MyInfoChildAttributes.ChildName),
          'SECOND CHILD',
        ),
        [recordKey(MyInfoChildAttributes.ChildDateOfBirth)]: hashMyInfoValue(
          recordKey(MyInfoChildAttributes.ChildDateOfBirth),
          '04/03/2018',
        ),
      } as IHashes
      const response = {
        _id: fieldId,
        question: 'Children',
        fieldType: BasicField.Children,
        answerArray: [['SECOND CHILD', '04/03/2018']],
        childSubFieldsArray: subFields,
        myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
        isVisible: true,
      } as unknown as ProcessedChildrenResponse

      const results = await resolve(compareHashedValues([response], hashes))

      expect(Object.values(results)).toEqual([true, true])
    })
  })

  describe('compareHashedValues (children)', () => {
    const FIELD_ID = new ObjectId().toHexString()
    const SUBFIELDS = [
      MyInfoChildAttributes.ChildName,
      MyInfoChildAttributes.ChildDateOfBirth,
    ]
    const childrenField = {
      _id: FIELD_ID,
      title: 'Children',
      fieldType: BasicField.Children,
      childrenSubFields: SUBFIELDS,
      myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
      disabled: false,
    } as unknown as PossiblyPrefilledField

    const hashChildren = async (data: MyInfoChildData): Promise<IHashes> => {
      const promises = hashFieldValues([childrenField], data)
      const entries = await Promise.all(
        Object.entries(promises).map(
          async ([key, promise]) => [key, await promise] as const,
        ),
      )
      return Object.fromEntries(entries) as IHashes
    }

    // Encrypt-mode shape: a positional answerArray with the selected child at
    // index 0, since a field accepts a single child.
    const makeResponse = (child: string[]): ProcessedChildrenResponse =>
      ({
        _id: FIELD_ID,
        question: 'Children',
        fieldType: BasicField.Children,
        answerArray: [child],
        childSubFieldsArray: SUBFIELDS,
        myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
        isVisible: true,
      }) as unknown as ProcessedChildrenResponse

    const resolve = async (
      promises: Record<string, Promise<boolean>>,
    ): Promise<Record<string, boolean>> =>
      Object.fromEntries(
        await Promise.all(
          Object.entries(promises).map(async ([k, p]) => [k, await p] as const),
        ),
      )

    it('should verify the second MyInfo child submitted at answer position 0', async () => {
      const hashes = await hashChildren({
        [MyInfoChildAttributes.ChildName]: ['FIRST CHILD', 'SECOND CHILD'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02', '2018-03-04'],
      })

      const results = await resolve(
        compareHashedValues(
          [makeResponse(['SECOND CHILD', '04/03/2018'])],
          hashes,
        ),
      )

      expect(results).toEqual({
        [getMyInfoChildHashKey(
          FIELD_ID,
          MyInfoChildAttributes.ChildName,
          0,
          'SECOND CHILD',
        )]: true,
        [getMyInfoChildHashKey(
          FIELD_ID,
          MyInfoChildAttributes.ChildDateOfBirth,
          0,
          'SECOND CHILD',
        )]: true,
      })
    })

    it('should still reject a tampered value for an out-of-position child', async () => {
      const hashes = await hashChildren({
        [MyInfoChildAttributes.ChildName]: ['FIRST CHILD', 'SECOND CHILD'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02', '2018-03-04'],
      })

      const results = await resolve(
        compareHashedValues(
          [makeResponse(['SECOND CHILD', '01/01/2000'])],
          hashes,
        ),
      )

      expect(
        results[
          getMyInfoChildHashKey(
            FIELD_ID,
            MyInfoChildAttributes.ChildDateOfBirth,
            0,
            'SECOND CHILD',
          )
        ],
      ).toBe(false)
    })

    it('should accept a match against any MyInfo child sharing the submitted name', async () => {
      const hashes = await hashChildren({
        [MyInfoChildAttributes.ChildName]: ['SAME NAME', 'SAME NAME'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02', '2018-03-04'],
      })

      const results = await resolve(
        compareHashedValues(
          [makeResponse(['SAME NAME', '04/03/2018'])],
          hashes,
        ),
      )

      expect(Object.values(results).every(Boolean)).toBe(true)
    })

    it('should reject a submission that mixes sub-field values from two same-named children', async () => {
      const subFields = [
        MyInfoChildAttributes.ChildName,
        MyInfoChildAttributes.ChildDateOfBirth,
        MyInfoChildAttributes.ChildGender,
      ]
      const threeSubFieldsField = {
        ...(childrenField as object),
        childrenSubFields: subFields,
      } as unknown as PossiblyPrefilledField
      const promises = hashFieldValues([threeSubFieldsField], {
        [MyInfoChildAttributes.ChildName]: ['SAME NAME', 'SAME NAME'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02', '2018-03-04'],
        [MyInfoChildAttributes.ChildGender]: ['FEMALE', 'MALE'],
      })
      const hashes = Object.fromEntries(
        await Promise.all(
          Object.entries(promises).map(
            async ([key, promise]) => [key, await promise] as const,
          ),
        ),
      ) as IHashes
      // DOB from the second record, gender from the first: no single child
      // has this combination.
      const mixed = {
        ...makeResponse(['SAME NAME', '04/03/2018', 'FEMALE']),
        childSubFieldsArray: subFields,
      } as ProcessedChildrenResponse

      const results = await resolve(compareHashedValues([mixed], hashes))

      const keyFor = (attr: MyInfoChildAttributes) =>
        getMyInfoChildHashKey(FIELD_ID, attr, 0, 'SAME NAME')
      expect(results[keyFor(MyInfoChildAttributes.ChildName)]).toBe(true)
      // Whichever record wins the tie, the value taken from the other record
      // must not verify.
      expect(
        results[keyFor(MyInfoChildAttributes.ChildDateOfBirth)] &&
          results[keyFor(MyInfoChildAttributes.ChildGender)],
      ).toBe(false)
    })

    it('should match child names that contain dots', async () => {
      const hashes = await hashChildren({
        [MyInfoChildAttributes.ChildName]: ['OTHER', 'A. B. TAN'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02', '2018-03-04'],
      })

      const results = await resolve(
        compareHashedValues(
          [makeResponse(['A. B. TAN', '04/03/2018'])],
          hashes,
        ),
      )

      expect(Object.keys(results)).toHaveLength(2)
      expect(Object.values(results).every(Boolean)).toBe(true)
    })

    it('should hash and verify the child type like any other MyInfo sub-field', async () => {
      const subFields = [
        MyInfoChildAttributes.ChildName,
        MyInfoChildAttributes.ChildType,
      ]
      const field = {
        ...(childrenField as object),
        childrenSubFields: subFields,
      } as unknown as PossiblyPrefilledField
      const promises = hashFieldValues([field], {
        [MyInfoChildAttributes.ChildName]: ['LOCAL', 'SPONSORED'],
        [MyInfoChildAttributes.ChildType]: ['LOCAL', 'SPONSORED'],
      })
      const hashes = Object.fromEntries(
        await Promise.all(
          Object.entries(promises).map(async ([k, p]) => [k, await p] as const),
        ),
      ) as IHashes
      const response = {
        ...makeResponse(['SPONSORED', 'SPONSORED']),
        childSubFieldsArray: subFields,
      } as ProcessedChildrenResponse

      const results = await resolve(compareHashedValues([response], hashes))

      expect(
        results[
          getMyInfoChildHashKey(
            FIELD_ID,
            MyInfoChildAttributes.ChildType,
            0,
            'SPONSORED',
          )
        ],
      ).toBe(true)

      const tampered = {
        ...makeResponse(['SPONSORED', 'LOCAL']),
        childSubFieldsArray: subFields,
      } as ProcessedChildrenResponse
      const tamperedResults = await resolve(
        compareHashedValues([tampered], hashes),
      )
      expect(
        tamperedResults[
          getMyInfoChildHashKey(
            FIELD_ID,
            MyInfoChildAttributes.ChildType,
            0,
            'SPONSORED',
          )
        ],
      ).toBe(false)
    })

    it('should compare nothing for a child with no stored hash (user-filled pass-through)', async () => {
      const hashes = await hashChildren({
        [MyInfoChildAttributes.ChildName]: ['FIRST CHILD'],
        [MyInfoChildAttributes.ChildDateOfBirth]: ['2015-01-02'],
      })

      const results = compareHashedValues(
        [makeResponse(['UNKNOWN CHILD', '01/01/2020'])],
        hashes,
      )

      expect(results).toEqual({})
    })
  })
})

it('does not request the login NRIC/FIN from MyInfo', () => {
  const field = {
    fieldType: BasicField.Nric,
    myInfo: { attr: MyInfoAttribute.UinFin },
  } as PossiblyPrefilledField
  expect(getMyInfoAttr(field)).toBeUndefined()
})
