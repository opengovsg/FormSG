import {
  FormAuthType,
  FormResponseMode,
  FormWorkflowStepAuth,
  StepLoginAuthType,
  WorkflowStepAuthType,
} from '../types/form'

import {
  getLoginIdentityAttr,
  getLoginIdentityAttrsForAuthType,
  getLoginIdentityFormErrors,
  LOGIN_IDENTITY_LABELS,
  LoginIdentityCandidate,
} from './login-identity'

/**
 * Login on any MRF workflow step. Step 1's login is the form-level
 * `authType`; later steps carry their own `auth`. Every reader of "which
 * login does this step use" goes through `getStepAuthType`.
 */

// Structural, so schema documents, DTOs and public fields all fit.
export type SourceField = LoginIdentityCandidate & { title?: string }

export type StepLoginStep = {
  _id?: unknown
  edit: readonly unknown[]
  auth?: FormWorkflowStepAuth | null
}

export type StepLoginForm = {
  authType: FormAuthType
  workflow?: readonly StepLoginStep[] | null
}

export const STEP_LOGIN_PROVIDER_LABELS: Record<WorkflowStepAuthType, string> =
  {
    [FormAuthType.MyInfo]: 'Singpass',
    [FormAuthType.CP]: 'Corppass',
  }

export const isWorkflowStepAuthType = (
  authType: FormAuthType | undefined | null,
): authType is WorkflowStepAuthType =>
  authType === FormAuthType.MyInfo || authType === FormAuthType.CP

/** Whether Step 1 may use the login: none, or one a later step may use. */
export const isStepLoginAuthType = (
  authType: FormAuthType | undefined | null,
): authType is StepLoginAuthType =>
  authType === FormAuthType.NIL || isWorkflowStepAuthType(authType)

/**
 * The login whose data fills the field, if any: MyInfo data fields and the
 * NRIC/FIN identity field need Singpass; UEN and UID identity fields need
 * Corppass.
 */
export const getFieldSourceProvider = (
  field: SourceField,
): WorkflowStepAuthType | undefined => {
  if (field.corppass?.attr) return FormAuthType.CP
  if (field.myInfo?.attr) return FormAuthType.MyInfo
  return undefined
}

/**
 * Step 1 uses the form-level login, including legacy ones. Later steps use
 * their own `auth`, where absent means no login.
 */
export const getStepAuthType = (
  form: Pick<StepLoginForm, 'authType'>,
  workflow: readonly StepLoginStep[] | null | undefined,
  stepIndex: number,
): FormAuthType =>
  stepIndex === 0
    ? form.authType
    : ((workflow ?? [])[stepIndex]?.auth?.auth_type ?? FormAuthType.NIL)

/** A step login's e-service ID. Only Corppass has one. */
export const getAuthEsrvcId = (
  auth: FormWorkflowStepAuth | null | undefined,
): string | undefined =>
  auth?.auth_type === FormAuthType.CP ? auth.esrvc_id : undefined

/** The Corppass e-service ID a step logs in with. */
export const getStepEsrvcId = (
  form: Pick<StepLoginForm, 'authType'> & { esrvcId?: string },
  workflow: readonly StepLoginStep[] | null | undefined,
  stepIndex: number,
): string | undefined =>
  stepIndex === 0
    ? form.esrvcId
    : getAuthEsrvcId((workflow ?? [])[stepIndex]?.auth)

export const hasLaterStepLogin = (
  workflow: readonly Pick<StepLoginStep, 'auth'>[] | null | undefined,
): boolean => (workflow ?? []).slice(1).some((step) => !!step.auth)

/**
 * Step login rules apply once the rollout flag is on, or to a workflow that
 * already has a later-step login so it can be maintained or removed. Other
 * forms keep the rules from before step logins existed.
 */
export const usesStepLoginRules = (
  workflow: readonly Pick<StepLoginStep, 'auth'>[] | null | undefined,
  isFlagOn: boolean,
): boolean => isFlagOn || hasLaterStepLogin(workflow)

/** Whether Step 1 or any later step uses the given login. */
export const formUsesAuthType = (
  form: StepLoginForm,
  authType: FormAuthType,
): boolean =>
  form.authType === authType ||
  (form.workflow ?? [])
    .slice(1)
    .some((step) => step.auth?.auth_type === authType)

/**
 * The step whose edit list holds the field, if any. A form without a
 * workflow treats its first respondent as the owner of every field.
 */
export const getOwningStepIndex = (
  field: { _id?: unknown },
  workflow: readonly Pick<StepLoginStep, 'edit'>[] | null | undefined,
): number | undefined => {
  const steps = workflow ?? []
  if (steps.length === 0) return 0
  const fieldId = String(field._id)
  const index = steps.findIndex((step) =>
    step.edit.some((id) => String(id) === fieldId),
  )
  return index === -1 ? undefined : index
}

/** Fields a step may fill in. Without a workflow, Step 1 fills in all fields. */
export const getStepFields = <F extends { _id?: unknown }>(
  formFields: readonly F[],
  workflow: readonly Pick<StepLoginStep, 'edit'>[] | null | undefined,
  stepIndex: number,
): F[] => {
  const steps = workflow ?? []
  const step = steps[stepIndex]
  if (!step) {
    return stepIndex === 0 && steps.length === 0 ? [...formFields] : []
  }
  const editIds = new Set(step.edit.map(String))
  return formFields.filter((field) => editIds.has(String(field._id)))
}

/** Whether a step's login can fill the field. Plain fields always pass. */
export const canStepLoginFillField = (
  field: SourceField,
  stepAuthType: FormAuthType,
): boolean => {
  const provider = getFieldSourceProvider(field)
  if (!provider) return true
  if (provider !== stepAuthType) return false
  const attr = getLoginIdentityAttr(field)
  return !attr || getLoginIdentityAttrsForAuthType(stepAuthType).includes(attr)
}

/** Login-filled fields on the step that its login cannot fill. */
export const getStepFieldsNeedingLogin = <F extends SourceField>(
  stepFields: readonly F[],
  stepAuthType: FormAuthType,
): F[] =>
  stepFields.filter((field) => !canStepLoginFillField(field, stepAuthType))

const getOwnerSteps = (
  workflow: readonly StepLoginStep[],
): Map<string, number[]> => {
  const owners = new Map<string, number[]>()
  workflow.forEach((step, stepIndex) =>
    // A step may list a field twice. It still owns the field once.
    new Set(step.edit.map(String)).forEach((id) => {
      owners.set(id, [...(owners.get(id) ?? []), stepIndex])
    }),
  )
  return owners
}

const fieldLabel = (field: SourceField): string => {
  const attr = getLoginIdentityAttr(field)
  const title = field.title ?? (attr ? LOGIN_IDENTITY_LABELS[attr] : undefined)
  return `"${title ?? 'Untitled field'}"`
}

export type LoginConfigIssue = {
  message: string
  stepIndex?: number
}

/**
 * Problems with which steps fill in MyInfo and identity fields:
 * - a login-filled field belongs to at most one step;
 * - the owning step's login must be able to fill the field;
 * - a step collects each login identity once.
 * Unassigned fields are allowed: they collect nothing.
 */
const getStepLoginConfigIssues = ({
  form,
  formFields,
  workflow,
}: {
  form: Pick<StepLoginForm, 'authType'>
  formFields: readonly SourceField[]
  workflow: readonly StepLoginStep[] | null | undefined
}): LoginConfigIssue[] => {
  const errors: LoginConfigIssue[] = []
  const steps = workflow ?? []
  if (steps.length === 0) return errors
  const owners = getOwnerSteps(steps)
  const identitiesByStep = new Map<number, Set<string>>()

  for (const field of formFields) {
    const provider = getFieldSourceProvider(field)
    if (!provider) continue
    const fieldOwners = owners.get(String(field._id)) ?? []
    const label = fieldLabel(field)

    if (fieldOwners.length > 1) {
      errors.push({ message: `${label} can only be filled in by one step.` })
    }

    for (const stepIndex of fieldOwners) {
      const stepAuthType = getStepAuthType(form, steps, stepIndex)
      if (!canStepLoginFillField(field, stepAuthType)) {
        errors.push({
          message: `Step ${stepIndex + 1} needs ${STEP_LOGIN_PROVIDER_LABELS[provider]} login to fill in ${label}.`,
          stepIndex,
        })
      }
      const attr = getLoginIdentityAttr(field)
      if (attr) {
        const stepIdentities = identitiesByStep.get(stepIndex) ?? new Set()
        if (stepIdentities.has(attr)) {
          errors.push({
            message: `Step ${stepIndex + 1} can only collect ${LOGIN_IDENTITY_LABELS[attr]} once.`,
            stepIndex,
          })
        }
        identitiesByStep.set(stepIndex, stepIdentities.add(attr))
      }
    }
  }
  return errors
}

export const getStepLoginConfigErrors = (
  config: Parameters<typeof getStepLoginConfigIssues>[0],
): string[] => getStepLoginConfigIssues(config).map(({ message }) => message)

/**
 * Login-filled fields whose provider no step logs in with any more, so
 * nothing can fill them. Changing or removing a login deletes these, once
 * the admin confirms.
 */
export const getFieldsWithoutProvider = <F extends SourceField>(
  formFields: readonly F[],
  form: StepLoginForm,
): F[] =>
  formFields.filter((field) => {
    const provider = getFieldSourceProvider(field)
    return !!provider && !formUsesAuthType(form, provider)
  })

/**
 * Login problems the form's save hooks would reject, for writes that skip
 * them (workflow, settings and duplicate writes). Each field reports one
 * problem: no step has its login, or the step it is assigned to cannot fill
 * it. Unassigned fields collect nothing and are allowed.
 */
export const getResultingLoginIssues = ({
  authType,
  responseMode,
  isSubmitterIdCollectionEnabled,
  form_fields = [],
  workflow,
}: {
  authType: FormAuthType
  responseMode: FormResponseMode
  isSubmitterIdCollectionEnabled?: boolean
  form_fields?: readonly SourceField[]
  workflow?: readonly StepLoginStep[] | null
}): LoginConfigIssue[] => {
  const steps = workflow ?? []
  const form = { authType, workflow: steps }
  const fieldsWithoutProvider = new Set(
    getFieldsWithoutProvider(form_fields, form),
  )
  const identityFields = form_fields.flatMap((field) => {
    const attr = getLoginIdentityAttr(field)
    return attr ? [{ field, attr }] : []
  })
  const providerErrors = [...fieldsWithoutProvider].flatMap((field) => {
    const provider = getFieldSourceProvider(field)
    if (!provider) return []
    const login = STEP_LOGIN_PROVIDER_LABELS[provider]
    return steps.length > 0
      ? [
          {
            message: `${fieldLabel(field)} needs a step with ${login} login.`,
            stepIndex: getOwningStepIndex(field, steps),
          },
        ]
      : [
          {
            message: `${fieldLabel(field)} needs ${login} login. Turn it on in Settings, or remove the field.`,
          },
        ]
  })
  return [
    ...(identityFields.length > 0
      ? getLoginIdentityFormErrors({
          responseMode,
          isSubmitterIdCollectionEnabled,
        }).map((message) => ({ message }))
      : []),
    ...identityFields
      .filter(({ field }) => field.myInfo && field.corppass)
      .map(({ attr }) => ({
        message: `${LOGIN_IDENTITY_LABELS[attr]} fields cannot also be Myinfo fields.`,
      })),
    ...providerErrors,
    // Fields no step can fill are reported once, above.
    ...getStepLoginConfigIssues({
      form,
      formFields: form_fields.filter(
        (field) => !fieldsWithoutProvider.has(field),
      ),
      workflow: steps,
    }),
  ]
}

export const getResultingLoginErrors = (
  config: Parameters<typeof getResultingLoginIssues>[0],
): string[] => getResultingLoginIssues(config).map(({ message }) => message)

export const CORPPASS_STEPS_NEED_ESRVC_ID =
  'Add a valid e-service ID to every Corppass step before opening your form.'

/**
 * Whether a step after Step 1 logs in with Corppass but has no e-service ID
 * yet. Corppass checks its authorisation list against that ID, so the form
 * cannot open until every Corppass step has one. Step 1 uses the form's own
 * `esrvcId`, which the form's `status` setter checks.
 */
export const findLaterCorppassStepWithoutEsrvcId = <T extends StepLoginStep>(
  workflow: readonly T[] | null | undefined,
): T | undefined =>
  workflow?.find(
    (step, index) =>
      index > 0 &&
      step.auth?.auth_type === FormAuthType.CP &&
      !getAuthEsrvcId(step.auth)?.trim(),
  )

export const hasLaterCorppassStepWithoutEsrvcId = (
  workflow: readonly StepLoginStep[] | null | undefined,
): boolean => !!findLaterCorppassStepWithoutEsrvcId(workflow)

/**
 * Publication uses the same availability and optional single-owner rules as
 * editing, and also needs every later Corppass step's e-service ID. Drafts may
 * leave that ID blank.
 */
export const getLoginFieldPublishErrors = (
  config: Parameters<typeof getResultingLoginErrors>[0],
): string[] => [
  ...getResultingLoginErrors(config),
  ...(config.responseMode === FormResponseMode.Multirespondent &&
  hasLaterCorppassStepWithoutEsrvcId(config.workflow)
    ? [CORPPASS_STEPS_NEED_ESRVC_ID]
    : []),
]
