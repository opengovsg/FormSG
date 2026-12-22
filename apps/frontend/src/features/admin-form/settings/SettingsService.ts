import Stripe from 'stripe'

import {
  TablesColumnDto,
  TablesConnectionDto,
  TablesPrefillChoice,
  TablesPrefillDto,
  TablesTableDto,
} from 'formsg-shared/types'
import {
  EmailFormSettings,
  FormMetadata,
  FormOrigin,
  FormSettings,
  MultirespondentFormSettings,
  SettingsUpdateDto,
  StorageFormSettings,
} from 'formsg-shared/types/form/form'
import { EncryptedStringsMessageContent } from 'formsg-shared/utils/crypto'

import { ApiService } from '~services/ApiService'

import { ADMIN_FORM_ENDPOINT } from '../common/AdminViewFormService'

type UpdateEmailFormFn<T extends keyof EmailFormSettings> = (
  formId: string,
  settingsToUpdate: EmailFormSettings[T],
) => Promise<FormSettings>

type UpdateStorageFormFn<T extends keyof StorageFormSettings> = (
  formId: string,
  settingsToUpdate: StorageFormSettings[T],
) => Promise<FormSettings>

export interface MrfEmailNotificationSettings {
  emails: string[]
  stepsToNotify: string[]
  stepOneEmailNotificationFieldId: string
  stepOneEmailNotificationFieldIds?: string[]
}

type UpdateMultiRespondentFormFn<
  T extends Partial<MultirespondentFormSettings>,
> = (formId: string, settingsToUpdate: T) => Promise<FormSettings>

type UpdateStorageFormWhitelistSettingFn = (
  formId: string,
  whitelistCsvString: Promise<string> | null,
) => Promise<FormSettings>

type UpdateFormFn<T extends keyof FormSettings> = (
  formId: string,
  settingsToUpdate: FormSettings[T],
) => Promise<FormSettings>

export const getFormSettings = async (
  formId: string,
): Promise<FormSettings> => {
  return ApiService.get<FormSettings>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/settings`,
  ).then(({ data }) => data)
}

export const getFormEncryptedWhitelistedSubmitterIds = async (
  formId: string,
): Promise<{
  encryptedWhitelistedSubmitterIds: EncryptedStringsMessageContent | null
}> => {
  return ApiService.get<{
    encryptedWhitelistedSubmitterIds: EncryptedStringsMessageContent | null
  }>(`${ADMIN_FORM_ENDPOINT}/${formId}/settings/whitelist`, {
    responseType: 'json',
  }).then(({ data }) => data)
}

/**
 * Saves the answer to the origin question on an existing form, for forms
 * that were never asked at creation.
 */
export const updateFormOrigins = async (
  formId: string,
  formOrigin: FormOrigin,
): Promise<Pick<FormMetadata, 'formOrigins'>> => {
  return ApiService.put<Pick<FormMetadata, 'formOrigins'>>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/form-origins`,
    { formOrigins: { value: [formOrigin] } },
  ).then(({ data }) => data)
}

export const updateFormStatus: UpdateFormFn<'status'> = async (
  formId,
  status,
) => {
  return updateFormSettings(formId, { status })
}

export const updateFormLimit: UpdateFormFn<'submissionLimit'> = async (
  formId,
  newLimit,
) => {
  return updateFormSettings(formId, { submissionLimit: newLimit })
}

export const updateFormCloseAt: UpdateFormFn<'closeAt'> = async (
  formId,
  newCloseAt,
) => {
  return updateFormSettings(formId, { closeAt: newCloseAt })
}

export const updateFormHasMultiLang: UpdateFormFn<'hasMultiLang'> = async (
  formId,
  newHasMultiLang,
) => {
  return updateFormSettings(formId, {
    hasMultiLang: newHasMultiLang,
  })
}

export const updateFormSupportedLanguages: UpdateFormFn<
  'supportedLanguages'
> = async (formId, newSupportedLanguages) => {
  return updateFormSettings(formId, {
    supportedLanguages: newSupportedLanguages,
  })
}

export const updateFormIsSaveDraftEnabled: UpdateFormFn<
  'isSaveDraftEnabled'
> = async (formId, newIsSaveDraftEnabled) => {
  return updateFormSettings(formId, {
    isSaveDraftEnabled: newIsSaveDraftEnabled,
  })
}

export const updateFormCaptcha: UpdateFormFn<'hasCaptcha'> = async (
  formId,
  newHasCaptcha,
) => {
  return updateFormSettings(formId, { hasCaptcha: newHasCaptcha })
}

export const updateFormIssueNotification: UpdateFormFn<
  'hasIssueNotification'
> = async (formId, newHasIssueNotifcation) => {
  return updateFormSettings(formId, {
    hasIssueNotification: newHasIssueNotifcation,
  })
}

export const updateFormEmailJson: UpdateFormFn<'isEmailJsonDisabled'> = async (
  formId,
  newIsEmailJsonDisabled,
) => {
  return updateFormSettings(formId, {
    isEmailJsonDisabled: newIsEmailJsonDisabled,
  })
}

export const updateFormInactiveMessage: UpdateFormFn<
  'inactiveMessage'
> = async (formId, newMessage) => {
  return updateFormSettings(formId, { inactiveMessage: newMessage })
}

export const updateFormTitle: UpdateFormFn<'title'> = async (
  formId,
  newTitle,
) => {
  return updateFormSettings(formId, { title: newTitle })
}

export const updateFormEmails: UpdateEmailFormFn<'emails'> = async (
  formId,
  newEmails,
) => {
  return updateFormSettings(formId, { emails: newEmails })
}

export const updateFormRespondentCopy: UpdateFormFn<
  'hasRespondentCopy'
> = async (formId, newHasRespondentCopy) => {
  return updateFormSettings(formId, {
    hasRespondentCopy: newHasRespondentCopy,
  })
}

export const updateMrfStatusTracker: UpdateMultiRespondentFormFn<{
  hasStatusTracker: boolean
}> = async (formId, newHasStatusTracker) => {
  return updateFormSettings(formId, newHasStatusTracker)
}

export const updateMrfEmailNotifications: UpdateMultiRespondentFormFn<
  MrfEmailNotificationSettings
> = async (formId, newSettings) => {
  return updateFormSettings(formId, newSettings)
}

export const updateMrfHasUsedGuidedMode: UpdateMultiRespondentFormFn<{
  hasUsedGuidedMode: boolean
}> = async (formId, newHasUsedGuidedMode) => {
  return updateFormSettings(formId, newHasUsedGuidedMode)
}

export const updateFormAuthType: UpdateFormFn<'authType'> = async (
  formId,
  newAuthType,
) => {
  return updateFormSettings(formId, { authType: newAuthType })
}

export const updateIsSubmitterIdCollectionEnabled: UpdateFormFn<
  'isSubmitterIdCollectionEnabled'
> = async (formId, nextIsSubmitterIdCollectionEnabled) => {
  return updateFormSettings(formId, {
    isSubmitterIdCollectionEnabled: nextIsSubmitterIdCollectionEnabled,
  })
}

export const updateIsSingleSubmission: UpdateFormFn<
  'isSingleSubmission'
> = async (formId, newIsSingleSubmission) => {
  return updateFormSettings(formId, {
    isSingleSubmission: newIsSingleSubmission,
  })
}

export const updateFormEsrvcId: UpdateFormFn<'esrvcId'> = async (
  formId,
  newEsrvcId,
) => {
  return updateFormSettings(formId, { esrvcId: newEsrvcId })
}

export const updateFormWebhookUrl = async (
  formId: string,
  nextUrl?: FormSettings['webhook']['url'],
) => {
  return updateFormSettings(formId, {
    webhook: {
      url: nextUrl,
    },
  })
}

export const updateFormWebhookFormat = async (
  formId: string,
  webhookFormat: NonNullable<FormSettings['webhook']['webhookFormat']>,
) => updateFormSettings(formId, { webhook: { webhookFormat } })

export const updateFormWebhookRetries = async (
  formId: string,
  nextEnabled?: FormSettings['webhook']['isRetryEnabled'],
) => {
  return updateFormSettings(formId, {
    webhook: {
      isRetryEnabled: nextEnabled,
    },
  })
}

export const updateBusinessInfo: UpdateStorageFormFn<'business'> = async (
  formId,
  newBusinessField: StorageFormSettings['business'],
) => {
  return updateFormSettings(formId, { business: newBusinessField })
}

export const updateGstEnabledFlag = async (
  formId: string,
  gstEnabledFlag: StorageFormSettings['payments_field']['gst_enabled'],
) => {
  return updateFormSettings(formId, {
    payments_field: { gst_enabled: gstEnabledFlag },
  })
}

/**
 * Converts the Collect NRIC/FIN/UENs setting into Step 1 login identity fields.
 * @param formId the id of the form to convert
 * @returns updated form settings
 */
export const convertSubmitterIdCollection = async (
  formId: string,
): Promise<FormSettings> => {
  return ApiService.post<FormSettings>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/settings/submitter-id-collection/convert`,
  ).then(({ data }) => data)
}

/**
 * Internal function that calls the PATCH API.
 * @param formId the id of the form to update
 * @param settingsToUpdate the partial settings object to update
 * @returns updated form settings
 */
const updateFormSettings = async (
  formId: string,
  settingsToUpdate: SettingsUpdateDto,
) => {
  return ApiService.patch<FormSettings>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/settings`,
    settingsToUpdate,
  ).then(({ data }) => data)
}

// TODO: update this to work with backend
export const updateFormWhitelistSetting: UpdateStorageFormWhitelistSettingFn =
  async (formId: string, whitelistCsvString: Promise<string> | null) => {
    return ApiService.put<FormSettings>(
      `${ADMIN_FORM_ENDPOINT}/${formId}/settings/whitelist`,
      {
        whitelistCsvString: await whitelistCsvString,
      },
    ).then(({ data }) => data)
  }

export const getTablesConnection = async (
  formId: string,
): Promise<TablesConnectionDto> => {
  return ApiService.get<TablesConnectionDto>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/tables`,
  ).then(({ data }) => data)
}

export const disconnectTables = async (
  formId: string,
  connectionId: string,
): Promise<TablesConnectionDto> => {
  return ApiService.post<TablesConnectionDto>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/tables/disconnect`,
    { connectionId },
  ).then(({ data }) => data)
}

const tablesPrefillEndpoint = (formId: string) =>
  `${ADMIN_FORM_ENDPOINT}/${formId}/tables/prefill`

export const getTablesPrefill = async (
  formId: string,
): Promise<TablesPrefillDto> =>
  ApiService.get<TablesPrefillDto>(tablesPrefillEndpoint(formId)).then(
    ({ data }) => data,
  )

export const saveTablesPrefill = async (
  formId: string,
  choice: TablesPrefillChoice,
): Promise<TablesPrefillDto> =>
  ApiService.post<TablesPrefillDto>(tablesPrefillEndpoint(formId), choice).then(
    ({ data }) => data,
  )

export const removeTablesPrefill = async (
  formId: string,
  prefillId: string,
): Promise<TablesPrefillDto> =>
  ApiService.post<TablesPrefillDto>(`${tablesPrefillEndpoint(formId)}/remove`, {
    prefillId,
  }).then(({ data }) => data)

/** The tables that the user can edit. */
export const getTablesTables = async (
  formId: string,
): Promise<TablesTableDto[]> =>
  ApiService.get<TablesTableDto[]>(
    `${tablesPrefillEndpoint(formId)}/options`,
  ).then(({ data }) => data)

export const getTablesColumns = async (
  formId: string,
  tableId: string,
): Promise<TablesColumnDto[]> =>
  ApiService.get<TablesColumnDto[]>(
    `${tablesPrefillEndpoint(formId)}/options/${tableId}`,
  ).then(({ data }) => data)

export const createStripeAccount = async (formId: string) => {
  return ApiService.post<{ authUrl: string }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/stripe`,
  ).then(({ data }) => data)
}

export const unlinkStripeAccount = async (formId: string) => {
  return ApiService.delete<void>(`${ADMIN_FORM_ENDPOINT}/${formId}/stripe`)
}

export const validateStripeAccount = async (formId: string) => {
  return ApiService.get<{ account: Stripe.Response<Stripe.Account> | null }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/stripe/validate`,
  ).then(({ data }) => data)
}
