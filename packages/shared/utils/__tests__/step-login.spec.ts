import {
  canStepLoginFillField,
  CORPPASS_STEPS_NEED_ESRVC_ID,
  formUsesAuthType,
  getOwningStepIndex,
  getStepAuthType,
  getStepFields,
  getStepFieldsNeedingLogin,
  getResultingLoginErrors,
  getLoginFieldPublishErrors,
  getStepLoginConfigErrors,
  hasLaterStepLogin,
  usesStepLoginRules,
} from '../step-login'

import {
  BasicField,
  CorppassAttribute,
  FormAuthType,
  FormResponseMode,
  MyInfoAttribute,
} from '../../types'

const nricIdentity = {
  _id: 'nric',
  fieldType: BasicField.Nric,
  title: 'NRIC/FIN',
  myInfo: { attr: MyInfoAttribute.UinFin },
}
const uenIdentity = {
  _id: 'uen',
  fieldType: BasicField.Uen,
  title: 'UEN',
  corppass: { attr: CorppassAttribute.Uen },
}
const name = {
  _id: 'name',
  fieldType: BasicField.ShortText,
  title: 'Name',
  myInfo: { attr: MyInfoAttribute.Name },
}
const plain = { _id: 'plain', fieldType: BasicField.ShortText, title: 'Plain' }

const singpassStep = {
  edit: ['name'],
  auth: { auth_type: FormAuthType.MyInfo as const },
}
const corppassStep = {
  edit: ['uen'],
  auth: { auth_type: FormAuthType.CP as const, esrvc_id: 'AGENCY-1' },
}

describe('step-login', () => {
  describe('getStepAuthType', () => {
    it('reads Step 1 from the form and later steps from auth', () => {
      const form = { authType: FormAuthType.NIL }
      const workflow = [{ edit: [] }, singpassStep, corppassStep, { edit: [] }]
      expect(getStepAuthType(form, workflow, 0)).toBe(FormAuthType.NIL)
      expect(getStepAuthType(form, workflow, 1)).toBe(FormAuthType.MyInfo)
      expect(getStepAuthType(form, workflow, 2)).toBe(FormAuthType.CP)
      expect(getStepAuthType(form, workflow, 3)).toBe(FormAuthType.NIL)
      expect(getStepAuthType(form, undefined, 5)).toBe(FormAuthType.NIL)
    })
  })

  it('formUsesAuthType looks at Step 1 and later steps', () => {
    const form = {
      authType: FormAuthType.NIL,
      workflow: [{ edit: [] }, corppassStep],
    }
    expect(formUsesAuthType(form, FormAuthType.CP)).toBe(true)
    expect(formUsesAuthType(form, FormAuthType.MyInfo)).toBe(false)
    expect(
      formUsesAuthType({ authType: FormAuthType.MyInfo }, FormAuthType.MyInfo),
    ).toBe(true)
  })

  it('hasLaterStepLogin ignores Step 1', () => {
    expect(hasLaterStepLogin([{}])).toBe(false)
    expect(hasLaterStepLogin([{}, singpassStep])).toBe(true)
  })

  it('usesStepLoginRules follows the flag, or a saved later-step login', () => {
    expect(usesStepLoginRules([{}, {}], false)).toBe(false)
    expect(usesStepLoginRules([{}, {}], true)).toBe(true)
    expect(usesStepLoginRules([{}, singpassStep], false)).toBe(true)
  })

  it('getStepFields gives every field to Step 1 of a form without a workflow', () => {
    expect(getStepFields([nricIdentity, plain], [], 0)).toEqual([
      nricIdentity,
      plain,
    ])
    expect(getStepFields([nricIdentity, plain], [], 1)).toEqual([])
    expect(
      getStepFields(
        [nricIdentity, plain],
        [{ edit: ['plain'] }, { edit: ['nric'] }],
        1,
      ),
    ).toEqual([nricIdentity])
  })

  it('getOwningStepIndex finds the step holding the field', () => {
    const workflow = [{ edit: ['plain'] }, { edit: ['nric'] }]
    expect(getOwningStepIndex(nricIdentity, workflow)).toBe(1)
    expect(getOwningStepIndex(uenIdentity, workflow)).toBeUndefined()
    expect(getOwningStepIndex(uenIdentity, [])).toBe(0)
  })

  describe('canStepLoginFillField', () => {
    it('matches login-filled fields to their provider', () => {
      expect(canStepLoginFillField(plain, FormAuthType.NIL)).toBe(true)
      expect(canStepLoginFillField(name, FormAuthType.MyInfo)).toBe(true)
      expect(canStepLoginFillField(name, FormAuthType.CP)).toBe(false)
      expect(canStepLoginFillField(nricIdentity, FormAuthType.MyInfo)).toBe(
        true,
      )
      expect(canStepLoginFillField(uenIdentity, FormAuthType.MyInfo)).toBe(
        false,
      )
      expect(canStepLoginFillField(uenIdentity, FormAuthType.CP)).toBe(true)
    })

    it('lists the fields a login change would strand', () => {
      expect(
        getStepFieldsNeedingLogin(
          [name, nricIdentity, plain],
          FormAuthType.NIL,
        ),
      ).toEqual([name, nricIdentity])
    })
  })

  describe('getStepLoginConfigErrors', () => {
    const form = { authType: FormAuthType.NIL }
    const formFields = [nricIdentity, uenIdentity, name, plain]

    it('accepts a workflow whose steps can fill their fields', () => {
      expect(
        getStepLoginConfigErrors({
          form,
          formFields,
          workflow: [
            { edit: ['plain'] },
            { ...singpassStep, edit: ['name', 'nric'] },
            corppassStep,
          ],
        }),
      ).toEqual([])
    })

    it('rejects a login-filled field in two steps', () => {
      expect(
        getStepLoginConfigErrors({
          form,
          formFields,
          workflow: [
            { edit: [] },
            singpassStep,
            { ...singpassStep, edit: ['name'] },
          ],
        }),
      ).toEqual(['"Name" can only be filled in by one step.'])
    })

    it('rejects a step whose login cannot fill its field', () => {
      expect(
        getStepLoginConfigErrors({
          form,
          formFields,
          workflow: [{ edit: [] }, { edit: ['name'] }],
        }),
      ).toEqual(['Step 2 needs Singpass login to fill in "Name".'])
      expect(
        getStepLoginConfigErrors({
          form: { authType: FormAuthType.CP },
          formFields,
          workflow: [{ edit: ['nric'] }, { edit: [] }],
        }),
      ).toEqual(['Step 1 needs Singpass login to fill in "NRIC/FIN".'])
    })

    it('rejects collecting the same identity twice in one step', () => {
      expect(
        getStepLoginConfigErrors({
          form,
          formFields: [nricIdentity, { ...nricIdentity, _id: 'nric2' }],
          workflow: [
            { edit: [] },
            { ...singpassStep, edit: ['nric', 'nric2'] },
          ],
        }),
      ).toEqual(['Step 2 can only collect NRIC/FIN once.'])
    })

    it('allows unassigned fields', () => {
      expect(
        getStepLoginConfigErrors({
          form,
          formFields,
          workflow: [{ edit: [] }, { edit: [] }],
        }),
      ).toEqual([])
    })
  })

  describe('getResultingLoginErrors', () => {
    const mrf = {
      authType: FormAuthType.NIL,
      responseMode: FormResponseMode.Multirespondent,
    }
    const bothProviders = {
      ...mrf,
      authType: FormAuthType.MyInfo,
      form_fields: [name, uenIdentity, plain],
      workflow: [{ edit: [] }, { ...corppassStep, edit: [] }],
    }

    it('passes when a later Singpass step fills the Myinfo fields', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          form_fields: [plain, name],
          workflow: [{ edit: ['plain'] }, singpassStep],
        }),
      ).toEqual([])
    })

    it('rejects Myinfo fields once no step has Singpass login', () => {
      // Step 2 was deleted: its Myinfo field is now unassigned
      expect(
        getResultingLoginErrors({
          ...mrf,
          form_fields: [plain, name],
          workflow: [{ edit: ['plain'] }],
        }),
      ).toEqual(['"Name" needs a step with Singpass login.'])
    })

    it('rejects login fields left on a no-login Step 1 when the workflow is deleted', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          form_fields: [name, uenIdentity],
          workflow: [],
        }),
      ).toEqual([
        // No steps are left, so the messages must not point to one
        '"Name" needs Singpass login. Turn it on in Settings, or remove the field.',
        '"UEN" needs Corppass login. Turn it on in Settings, or remove the field.',
      ])
    })

    it('passes when Step 1 keeps a Singpass login without a workflow', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          authType: FormAuthType.MyInfo,
          form_fields: [name, nricIdentity],
          workflow: [],
        }),
      ).toEqual([])
    })

    it('includes step login errors', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          form_fields: [name],
          workflow: [{ edit: ['name'] }, singpassStep],
        }),
      ).toEqual([
        '"Name" can only be filled in by one step.',
        'Step 1 needs Singpass login to fill in "Name".',
      ])
    })

    it('allows every auth field to remain unassigned when both providers exist', () => {
      expect(getResultingLoginErrors(bothProviders)).toEqual([])
      expect(getLoginFieldPublishErrors(bothProviders)).toEqual([])
    })

    it('rejects an owner with the wrong provider even if the provider exists elsewhere', () => {
      expect(
        getLoginFieldPublishErrors({
          ...bothProviders,
          workflow: [{ edit: ['uen'] }, corppassStep],
        }),
      ).toContain('Step 1 needs Corppass login to fill in "UEN".')
    })

    it('rejects flat fields whose provider is missing', () => {
      expect(
        getResultingLoginErrors({
          ...bothProviders,
          authType: FormAuthType.NIL,
          responseMode: FormResponseMode.Encrypt,
          workflow: [],
        }),
      ).toEqual([
        '"Name" needs Singpass login. Turn it on in Settings, or remove the field.',
        '"UEN" needs Corppass login. Turn it on in Settings, or remove the field.',
      ])
    })

    it('reports a field with no login once', () => {
      // Step 1 has no login and owns both fields
      expect(
        getResultingLoginErrors({
          ...mrf,
          form_fields: [nricIdentity, name],
          workflow: [{ edit: ['nric', 'name'] }],
        }),
      ).toEqual([
        '"NRIC/FIN" needs a step with Singpass login.',
        '"Name" needs a step with Singpass login.',
      ])
    })

    it('rejects an identity field that is also a Myinfo field', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          authType: FormAuthType.CP,
          form_fields: [
            { ...uenIdentity, myInfo: { attr: MyInfoAttribute.Name } },
          ],
          workflow: [{ edit: ['uen'] }],
        }),
      ).toContain('UEN fields cannot also be Myinfo fields.')
    })

    it('rejects identity fields on forms that do not support them', () => {
      expect(
        getResultingLoginErrors({
          ...mrf,
          authType: FormAuthType.MyInfo,
          responseMode: FormResponseMode.Email,
          form_fields: [nricIdentity],
          workflow: [],
        }),
      ).toEqual([
        'NRIC/FIN/UEN login fields are only available in storage mode and multi-respondent forms.',
      ])
    })
  })

  describe('Corppass step e-service IDs at publication', () => {
    const form = {
      authType: FormAuthType.NIL,
      responseMode: FormResponseMode.Multirespondent,
      form_fields: [],
    }
    const corppassWithoutId = {
      edit: [],
      auth: { auth_type: FormAuthType.CP as const },
    }

    it('rejects a later Corppass step without an e-service ID', () => {
      expect(
        getLoginFieldPublishErrors({
          ...form,
          workflow: [{ edit: [] }, corppassWithoutId],
        }),
      ).toContain(CORPPASS_STEPS_NEED_ESRVC_ID)
    })

    it('allows the same step while the form is a draft', () => {
      expect(
        getResultingLoginErrors({
          ...form,
          workflow: [{ edit: [] }, corppassWithoutId],
        }),
      ).toEqual([])
    })

    it('passes once every Corppass step has an e-service ID', () => {
      expect(
        getLoginFieldPublishErrors({
          ...form,
          workflow: [{ edit: [] }, { ...corppassStep, edit: [] }],
        }),
      ).toEqual([])
    })
  })
})
