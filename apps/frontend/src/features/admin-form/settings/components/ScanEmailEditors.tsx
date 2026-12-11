import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from 'react-query'
import { Divider, FormControl, HStack, Stack, Text } from '@chakra-ui/react'
import { isEqual, pick } from 'lodash'

import { PaymentChannel } from 'formsg-shared/types'
import { EmailFieldBase, FormFieldDto } from 'formsg-shared/types/field'
import {
  AdminFormDto,
  FormResponseMode,
  MultirespondentFormSettings,
} from 'formsg-shared/types/form'

import { useToast } from '~hooks/useToast'
import Button from '~components/Button'
import {
  EmailSourceField,
  EmailSourceFieldKind,
  EmailSourceInput,
  EmailSources,
} from '~components/EmailSourceInput'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import Input from '~components/Input'
import Textarea from '~components/Textarea'
import Toggle from '~components/Toggle'

import {
  adminFormKeys,
  useAdminForm,
} from '~features/admin-form/common/queries'
import { updateSingleFormField } from '~features/admin-form/create/builder-and-design/UpdateFormFieldService'
import { getMutationToastDescriptionFieldName } from '~features/admin-form/create/builder-and-design/utils/getMutationMessage'
import { useAdminFormWorkflow } from '~features/admin-form/create/workflow/hooks/useAdminFormWorkflow'

import { canIncludeResponseSummary } from '../../preview/emailPreviewCatalog'
import { useMutateFormSettings } from '../mutations'

import {
  completionSources,
  toCompletionRecipientSettings,
  useCompletionEmailValidator,
} from './completionRecipients'

const settingsKey = 'features.adminForm.settings.emailNotifications' as const

export const CompletionRecipientPicker = ({
  current,
  isDisabled,
  onChange,
  onCommit,
}: {
  current: EmailSources
  isDisabled: boolean
  onChange: (sources: EmailSources) => void
  onCommit?: (sources: EmailSources) => void
}) => {
  const { t } = useTranslation()
  const {
    emailFormFields,
    formWorkflow = [],
    isLoading,
  } = useAdminFormWorkflow()
  const getError = useCompletionEmailValidator()
  const error = getError(current.emails)
  const panelKinds: EmailSourceFieldKind[] = []
  const fields: EmailSourceField[] = []
  if (formWorkflow.length) {
    panelKinds.push('emailField')
    for (const field of emailFormFields) {
      if (
        formWorkflow[0].edit.includes(field._id) ||
        current.emailFields.includes(field._id)
      ) {
        fields.push({
          kind: 'emailField',
          fieldId: field._id,
          label: `${field.questionNumber}. ${field.title}`,
        })
      }
    }
  }
  if (formWorkflow.length > 1) {
    panelKinds.push('workflowStep')
    formWorkflow.slice(1).forEach((step, i) =>
      fields.push({
        kind: 'workflowStep',
        fieldId: step._id,
        label:
          t(`${settingsKey}.section.mrf.respondents.stepN.label.each`, {
            stepNumber: i + 2,
          }) + `${step.step_name ? ' (' + step.step_name + ')' : ''}`,
      }),
    )
  }
  const change = (next: EmailSources) => {
    const added = next.emailFields.find(
      (id) => !current.emailFields.includes(id),
    )
    const updated = { ...next, emailFields: added ? [added] : next.emailFields }
    onChange(updated)
  }
  return (
    <FormControl isInvalid={!!error} isDisabled={isDisabled || isLoading}>
      <FormLabel
        id="completion-recipients-label"
        htmlFor="completion-recipients"
      >
        {t(`${settingsKey}.recipients`)}
      </FormLabel>
      <EmailSourceInput
        name="completion-recipients"
        ariaLabel={t(`${settingsKey}.completionRecipients`)}
        value={current}
        fields={fields}
        panelKinds={panelKinds}
        onChange={change}
        onCommit={onCommit}
        isInvalid={!!error}
        isDisabled={isDisabled || isLoading}
      />
      {typeof error === 'string' && (
        <FormErrorMessage>{error}</FormErrorMessage>
      )}
    </FormControl>
  )
}

export const CompletionRecipientEditor = ({
  settings,
  isDisabled,
}: {
  settings: MultirespondentFormSettings
  isDisabled: boolean
}) => {
  const { t } = useTranslation()
  const { mutateMrfEmailNotifications: save } = useMutateFormSettings()
  const saved = completionSources(settings)
  const [draft, setDraft] = useState<EmailSources>()
  const pending = useRef<EmailSources>()
  const sending = useRef(false)
  const current = draft ?? saved
  const getError = useCompletionEmailValidator()
  const change = (updated: EmailSources) => {
    pending.current = updated
    setDraft(updated)
  }
  const persist = (next = pending.current) => {
    if (
      !next ||
      isDisabled ||
      sending.current ||
      getError(next.emails) ||
      isEqual(saved, next)
    )
      return
    sending.current = true
    save.mutate(toCompletionRecipientSettings(next), {
      onSuccess: () => {
        pending.current = undefined
        setDraft(undefined)
      },
      onSettled: () => {
        sending.current = false
      },
    })
  }
  return (
    <>
      <CompletionRecipientPicker
        current={current}
        isDisabled={isDisabled || save.isLoading}
        onChange={change}
        onCommit={persist}
      />
      {save.isError && (
        <Button variant="link" mt="0.5rem" onClick={() => persist()}>
          {t(`${settingsKey}.retryRecipients`)}
        </Button>
      )}
    </>
  )
}

type ConfirmationOptions = EmailFieldBase['autoReplyOptions']
const defaultCopy = {
  autoReplySender: '',
  autoReplySubject: '',
  autoReplyMessage: '',
}
const customCopy = (options: ConfirmationOptions) =>
  pick(options, 'autoReplySender', 'autoReplySubject', 'autoReplyMessage')

export const ConfirmationEditor = ({
  field,
  draft,
  onDraftChange,
}: {
  field: FormFieldDto<EmailFieldBase>
  draft?: ConfirmationOptions
  onDraftChange: (draft: ConfirmationOptions | undefined) => void
}) => {
  const { t } = useTranslation()
  const { data: form } = useAdminForm()
  const queryClient = useQueryClient()
  const toast = useToast({ status: 'success', isClosable: true })
  const key =
    'features.adminForm.sidebar.fields.email.emailConfirmation' as const
  const options = draft ??
    field.autoReplyOptions ?? {
      ...defaultCopy,
      hasAutoReply: false,
      includeFormSummary: false,
    }
  const [customising, setCustomising] = useState<boolean>()
  const previousCopy = useRef<typeof defaultCopy>()
  const invalidSender =
    options.hasAutoReply && options.autoReplySender?.includes(':')
  const showCopy =
    customising ?? Object.values(customCopy(options)).some(Boolean)
  const summaryAvailable = !!form && canIncludeResponseSummary(form)
  const pdfRestricted =
    (form?.responseMode === FormResponseMode.Encrypt &&
      form.payments_channel.channel !== PaymentChannel.Unconnected) ||
    ((form?.responseMode === FormResponseMode.Encrypt ||
      form?.responseMode === FormResponseMode.Multirespondent) &&
      !!form.payments_field.enabled)
  const resetDraft = () => {
    previousCopy.current = undefined
    setCustomising(undefined)
    onDraftChange(undefined)
  }
  const save = useMutation(
    async (copy: ConfirmationOptions) => {
      if (!form) throw new Error('Form is unavailable.')
      return updateSingleFormField({
        formId: form._id,
        updateFieldBody: {
          ...field,
          autoReplyOptions: {
            ...field.autoReplyOptions,
            ...customCopy(copy),
            hasAutoReply: copy.hasAutoReply,
            includeFormSummary: pdfRestricted
              ? (field.autoReplyOptions?.includeFormSummary ?? false)
              : copy.includeFormSummary,
          },
        },
      })
    },
    {
      onSuccess: (updated) => {
        if (!form) return
        queryClient.setQueryData<AdminFormDto>(
          adminFormKeys.id(form._id),
          (old) => ({
            ...(old ?? form),
            form_fields: (old ?? form).form_fields.map((f) =>
              f._id === updated._id ? updated : f,
            ),
          }),
        )
        resetDraft()
        toast.closeAll()
        toast({
          description: t('features.adminForm.toasts.field.update.success', {
            field: getMutationToastDescriptionFieldName(updated),
          }),
        })
      },
    },
  )
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (draft && !invalidSender) save.mutate(draft)
      }}
    >
      <Stack spacing="1.5rem">
        <Stack spacing="1.5rem" px={{ base: '1rem', md: '2rem' }}>
          <FormControl>
            <Toggle
              label={t(`${settingsKey}.sendConfirmation`)}
              isChecked={!!options.hasAutoReply}
              isDisabled={save.isLoading}
              onChange={(event) =>
                onDraftChange({
                  ...options,
                  hasAutoReply: event.target.checked,
                })
              }
            />
          </FormControl>
          {options.hasAutoReply && (
            <>
              <FormControl>
                <Toggle
                  label={t(`${key}.includeResponse`)}
                  description={t(
                    !summaryAvailable
                      ? `${key}.includePdfResponseWarning`
                      : `${key}.includeResponseDescription`,
                  )}
                  isChecked={summaryAvailable && options.includeFormSummary}
                  isDisabled={pdfRestricted || save.isLoading}
                  onChange={(event) =>
                    onDraftChange({
                      ...options,
                      includeFormSummary: event.target.checked,
                    })
                  }
                />
              </FormControl>
              <FormControl>
                <Toggle
                  label={t(`${settingsKey}.customise`)}
                  isChecked={showCopy}
                  isDisabled={save.isLoading}
                  onChange={(event) => {
                    const enabled = event.target.checked
                    setCustomising(enabled)
                    if (!enabled) previousCopy.current = customCopy(options)
                    onDraftChange({
                      ...options,
                      ...(enabled
                        ? (previousCopy.current ?? customCopy(options))
                        : defaultCopy),
                    })
                  }}
                />
              </FormControl>
              {showCopy && (
                <>
                  <FormControl
                    isInvalid={invalidSender}
                    isReadOnly={save.isLoading}
                  >
                    <FormLabel>{t(`${key}.senderName.title`)}</FormLabel>
                    <Input
                      value={options.autoReplySender}
                      placeholder={form?.admin.agency.fullName}
                      onChange={(e) =>
                        onDraftChange({
                          ...options,
                          autoReplySender: e.target.value,
                        })
                      }
                    />
                    {invalidSender && (
                      <FormErrorMessage>
                        {t(`${settingsKey}.invalidSender`)}
                      </FormErrorMessage>
                    )}
                  </FormControl>
                  <FormControl isReadOnly={save.isLoading}>
                    <FormLabel>{t(`${key}.subject.title`)}</FormLabel>
                    <Input
                      value={options.autoReplySubject}
                      placeholder={t(`${key}.subject.placeholder`, {
                        formTitle: form?.title,
                      })}
                      onChange={(e) =>
                        onDraftChange({
                          ...options,
                          autoReplySubject: e.target.value,
                        })
                      }
                    />
                  </FormControl>
                  <FormControl isReadOnly={save.isLoading}>
                    <FormLabel>{t(`${key}.content.title`)}</FormLabel>
                    <Textarea
                      value={options.autoReplyMessage}
                      placeholder={t(`${key}.content.placeholder`, {
                        agencyName: form?.admin.agency.fullName,
                      })}
                      onChange={(e) =>
                        onDraftChange({
                          ...options,
                          autoReplyMessage: e.target.value,
                        })
                      }
                    />
                  </FormControl>
                </>
              )}
            </>
          )}
          {save.isError && (
            <Text role="alert" color="danger.500">
              {t(`${settingsKey}.saveError`)}
            </Text>
          )}
        </Stack>
        {draft && (
          <>
            <Divider />
            <HStack
              px={{ base: '1rem', md: '2rem' }}
              justify="flex-end"
              spacing={{ base: '0.25rem', md: '0.5rem' }}
            >
              <Button
                px={{ base: '0.5rem', md: '1rem' }}
                type="button"
                variant="clear"
                isDisabled={save.isLoading}
                onClick={() => {
                  resetDraft()
                  save.reset()
                }}
              >
                {t('features.common.cancel')}
              </Button>
              <Button
                px={{ base: '0.5rem', md: '1rem' }}
                type="submit"
                isLoading={save.isLoading}
                isDisabled={invalidSender}
              >
                {t('features.adminForm.sidebar.logic.saveChangesBtn')}
              </Button>
            </HStack>
          </>
        )}
      </Stack>
    </form>
  )
}
