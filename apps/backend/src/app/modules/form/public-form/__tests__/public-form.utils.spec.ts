/// <reference types="jest" />

import {
  BasicField,
  CorppassAttribute,
  FormAuthType,
  FormFieldDto,
  FormResponseMode,
  MyInfoAttribute,
} from 'formsg-shared/types'

import { IPopulatedForm } from 'src/types'

import { ApplicationError, DatabaseError } from '../../../core/core.errors'
import {
  FormDeletedError,
  FormNotFoundError,
  PrivateFormError,
} from '../../form.errors'
import {
  getLoginIdentityValues,
  getStepOneMyInfoAttrs,
  getStepOneMyInfoFields,
  mapFormAuthError,
  mapRouteError,
  mergePrefilledFields,
  prefillLoginIdentityFields,
} from '../public-form.utils'

const field = (overrides: Record<string, unknown>) =>
  ({
    _id: 'field',
    title: 'Question',
    description: '',
    required: true,
    disabled: false,
    ...overrides,
  }) as unknown as FormFieldDto

describe('public-form.utils', () => {
  describe('getLoginIdentityValues', () => {
    it('provides NRIC/FIN for MyInfo logins only', () => {
      expect(
        getLoginIdentityValues(FormAuthType.MyInfo, { userName: 'S1234567D' }),
      ).toEqual({ [MyInfoAttribute.UinFin]: 'S1234567D' })
      expect(
        getLoginIdentityValues(FormAuthType.SP, { userName: 'S1234567D' }),
      ).toEqual({})
    })

    it('provides UEN and UID for Corppass logins', () => {
      expect(
        getLoginIdentityValues(FormAuthType.CP, {
          userName: '201912345Z',
          userInfo: 'S1234567D',
        }),
      ).toEqual({
        [CorppassAttribute.Uen]: '201912345Z',
        [CorppassAttribute.Uid]: 'S1234567D',
      })
    })

    it('provides nothing without a login', () => {
      expect(getLoginIdentityValues(FormAuthType.MyInfo, undefined)).toEqual({})
    })
  })

  describe('prefillLoginIdentityFields', () => {
    it('fills and locks login identity fields only', () => {
      const identityField = field({
        fieldType: BasicField.Uen,
        corppass: { attr: CorppassAttribute.Uen },
      })
      const typedUen = field({ _id: 'typed', fieldType: BasicField.Uen })

      const [filled, untouched] = prefillLoginIdentityFields(
        [identityField, typedUen],
        { [CorppassAttribute.Uen]: '201912345Z' },
      )

      expect(filled).toMatchObject({ fieldValue: '201912345Z', disabled: true })
      expect(untouched).toBe(typedUen)
    })

    it('leaves a field that Step 1 does not own empty', () => {
      const identityField = field({
        fieldType: BasicField.Nric,
        myInfo: { attr: MyInfoAttribute.UinFin },
      })

      const [unowned] = prefillLoginIdentityFields(
        [identityField],
        { [MyInfoAttribute.UinFin]: 'S1234567D' },
        [{ edit: [] }],
      )

      expect(unowned).toBe(identityField)
    })
  })

  describe('mergePrefilledFields', () => {
    it('keeps every field and swaps in the prefilled ones', () => {
      const section = { _id: 'a', fieldType: 'section' }
      const name = { _id: 'b', fieldType: 'textfield' }
      const laterStep = { _id: 'c', fieldType: 'textfield' }
      const prefilledName = { ...name, fieldValue: 'TAN AH KOW' }

      const merged = mergePrefilledFields(
        [section, name, laterStep],
        [prefilledName],
      )

      expect(merged).toEqual([section, prefilledName, laterStep])
    })
  })

  describe('Step 1 Myinfo scope', () => {
    const stepOneField = {
      _id: 'a',
      fieldType: 'textfield',
      myInfo: { attr: MyInfoAttribute.Name },
    }
    const laterField = {
      _id: 'b',
      fieldType: 'textfield',
      myInfo: { attr: MyInfoAttribute.Sex },
    }
    const makeForm = (laterStepAuth?: { auth_type: FormAuthType }) =>
      ({
        responseMode: FormResponseMode.Multirespondent,
        toJSON: () => ({ form_fields: [stepOneField, laterField] }),
        getUniqueMyInfoAttrs: () => [MyInfoAttribute.Name, MyInfoAttribute.Sex],
        workflow: [
          { edit: ['a'] },
          { edit: ['b'], ...(laterStepAuth ? { auth: laterStepAuth } : {}) },
        ],
      }) as unknown as IPopulatedForm

    it('keeps every Myinfo field on Step 1 without a later-step login', () => {
      const form = makeForm()

      expect(getStepOneMyInfoFields(form)).toEqual([stepOneField, laterField])
      expect(getStepOneMyInfoAttrs(form)).toEqual([
        MyInfoAttribute.Name,
        MyInfoAttribute.Sex,
      ])
    })

    it('limits Step 1 to its own fields when a later step logs in', () => {
      const form = makeForm({ auth_type: FormAuthType.MyInfo })

      expect(getStepOneMyInfoFields(form)).toEqual([stepOneField])
      expect(getStepOneMyInfoAttrs(form)).toEqual([MyInfoAttribute.Name])
    })

    it('still requests uinfin for a Step 1 login NRIC/FIN field when a later step logs in', () => {
      const nricField = {
        _id: 'c',
        fieldType: BasicField.Nric,
        myInfo: { attr: MyInfoAttribute.UinFin },
      }
      const form = {
        responseMode: FormResponseMode.Multirespondent,
        toJSON: () => ({ form_fields: [nricField, stepOneField, laterField] }),
        workflow: [
          { edit: ['a', 'c'] },
          { edit: ['b'], auth: { auth_type: FormAuthType.MyInfo } },
        ],
      } as unknown as IPopulatedForm

      // Same list the form-level login requests for these fields
      expect(getStepOneMyInfoAttrs(form)).toEqual([
        MyInfoAttribute.UinFin,
        MyInfoAttribute.Name,
      ])
    })
  })
})

describe('public form error metadata', () => {
  it.each([
    [new FormNotFoundError(), 404, 'notFound'],
    [new FormDeletedError(), 410, 'deleted'],
    [new PrivateFormError(undefined, 'Test form'), 404, 'private'],
    [new DatabaseError(), 500, 'unknown'],
  ])('keys the standard message for %s', (error, statusCode, suffix) => {
    expect(mapRouteError(error)).toMatchObject({
      statusCode,
      errorMessage: error.message,
      errorMessageKey: `features.publicForm.backendErrors.${suffix}`,
    })
  })

  it('keys the inactive message that older forms saved as their default', () => {
    const error = new PrivateFormError(
      'If you require further assistance, please contact the agency that gave you the form link.',
      'Test form',
    )
    expect(mapRouteError(error).errorMessageKey).toBe(
      'features.publicForm.backendErrors.private',
    )
  })

  it.each([
    new FormNotFoundError('Custom message'),
    new FormDeletedError('Custom message'),
    new PrivateFormError('Custom message', 'Test form'),
    new DatabaseError('Custom message'),
  ])('preserves custom text without an unrelated key for %s', (error) => {
    const response = mapRouteError(error)
    expect(response.errorMessage).toBe('Custom message')
    expect(response.errorMessageKey).toBeUndefined()
  })

  it('keys a generic database override without forwarding original metadata', () => {
    const error = new DatabaseError('Original message')
    error.messageKey = 'test.database'
    error.messageParams = { detail: 'original' }
    expect(
      mapRouteError(
        error,
        'Your request could not be completed. Please try again.',
      ),
    ).toEqual({
      statusCode: 500,
      errorMessage: 'Your request could not be completed. Please try again.',
      errorMessageKey: 'features.publicForm.backendErrors.unknown',
    })
  })

  it('preserves metadata for an unchanged error message', () => {
    const error = new FormNotFoundError()
    error.messageKey = 'test.notFound'
    error.messageParams = { formId: '123' }
    expect(mapRouteError(error)).toMatchObject({
      errorMessage: error.message,
      errorMessageKey: error.messageKey,
      errorMessageParams: error.messageParams,
    })
  })

  it('does not attach original metadata to an overridden database message', () => {
    const error = new DatabaseError('Original message')
    error.messageKey = 'test.database'
    error.messageParams = { detail: 'original' }
    expect(mapRouteError(error, 'Custom message')).toEqual({
      statusCode: 500,
      errorMessage: 'Custom message',
    })
  })

  it('uses the generic key instead of an unknown error’s metadata', () => {
    const error = new ApplicationError('Original message')
    error.messageKey = 'test.original'
    expect(mapRouteError(error)).toEqual({
      statusCode: 500,
      errorMessage: 'Your request could not be completed. Please try again.',
      errorMessageKey: 'features.publicForm.backendErrors.unknown',
    })
  })

  it('keys the default auth failure but leaves a custom message unkeyed', () => {
    const error = new DatabaseError('Database failure')
    expect(mapFormAuthError(error)).toMatchObject({
      errorMessageKey: 'features.publicForm.backendErrors.auth.unknown',
    })
    expect(mapFormAuthError(error, 'Custom auth failure')).toMatchObject({
      errorMessage: 'Custom auth failure',
      errorMessageKey: undefined,
    })
  })
})
