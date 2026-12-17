import { useMemo, useRef } from 'react'
import { RegisterOptions } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Box, FormControl, useMergeRefs } from '@chakra-ui/react'
import { extend, pick } from 'lodash'

import { EmailFieldBase } from 'formsg-shared/types/field'
import { validateEmailDomains } from 'formsg-shared/utils/email-domain-validation'

import { createBaseValidationRules } from '~utils/fieldValidation'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import Input from '~components/Input'
import Textarea from '~components/Textarea'
import Toggle from '~components/Toggle'

import { isResponseSummaryLocked } from '~features/admin-form/preview/emailPreviewCatalog'

import { CreatePageDrawerContentContainer } from '../../../../../common'
import { useCreateTabForm } from '../../../../useCreateTabForm'
import { SPLIT_TEXTAREA_TRANSFORM } from '../common/constants'
import { FormFieldDrawerActions } from '../common/FormFieldDrawerActions'
import { EditFieldProps } from '../common/types'
import { useEditFieldForm } from '../common/useEditFieldForm'

const EDIT_EMAIL_FIELD_KEYS = [
  'title',
  'description',
  'required',
  'isVerifiable',
  'autoReplyOptions',
] as const

type EditEmailProps = EditFieldProps<EmailFieldBase>

type EditEmailInputs = Pick<
  EmailFieldBase,
  (typeof EDIT_EMAIL_FIELD_KEYS)[number]
> & {
  hasAllowedEmailDomains: boolean
  allowedEmailDomains: string
}

const transformEmailFieldToEditForm = (
  field: EmailFieldBase,
): EditEmailInputs => {
  const allowedEmailDomains = field.allowedEmailDomains
  return {
    ...pick(field, EDIT_EMAIL_FIELD_KEYS),
    hasAllowedEmailDomains: allowedEmailDomains.length > 0,
    allowedEmailDomains: SPLIT_TEXTAREA_TRANSFORM.input(allowedEmailDomains),
  }
}

const transformEmailEditFormToField = (
  inputs: EditEmailInputs,
  originalField: EmailFieldBase,
): EmailFieldBase => {
  const { allowedEmailDomains, hasAllowedEmailDomains, ...rest } = inputs
  return extend({}, originalField, rest, {
    hasAllowedEmailDomains,
    // Clear allowedEmailDomains when toggled off.
    allowedEmailDomains: hasAllowedEmailDomains
      ? SPLIT_TEXTAREA_TRANSFORM.output(allowedEmailDomains)
      : [],
  })
}

export const EditEmail = ({ field }: EditEmailProps): JSX.Element => {
  const { t } = useTranslation()
  const {
    register,
    formState: { errors },
    buttonText,
    handleUpdateField,
    watch,
    isLoading,
    handleCancel,
  } = useEditFieldForm<EditEmailInputs, EmailFieldBase>({
    field,
    transform: {
      input: transformEmailFieldToEditForm,
      output: transformEmailEditFormToField,
    },
  })

  const watchedHasAllowedEmailDomains = watch('hasAllowedEmailDomains')
  const watchedHasAutoReply = watch('autoReplyOptions.hasAutoReply')

  const requiredValidationRule = useMemo(
    () =>
      createBaseValidationRules<EditEmailInputs, 'title'>({
        required: true,
      }),
    [],
  )

  const allowedEmailDomainsRegister = useMemo(
    () => register('hasAllowedEmailDomains'),
    [register],
  )
  const hasAllowedEmailDomainsRef = useRef<HTMLInputElement>(null)
  const mergedAllowedEmailDomainsRef = useMergeRefs(
    hasAllowedEmailDomainsRef,
    allowedEmailDomainsRegister.ref,
  )

  const emailDomainsValidation = useMemo<
    RegisterOptions<EditEmailInputs, 'allowedEmailDomains'>
  >(
    () => ({
      ...requiredValidationRule,
      validate: {
        noDuplicate: (value) => {
          const split = SPLIT_TEXTAREA_TRANSFORM.output(value)
          return (
            new Set(split).size === split.length ||
            t(
              'features.adminForm.sidebar.fields.email.restrictEmailDomains.error.duplicate',
            )
          )
        },
        noEmpty: (value) => {
          const split = SPLIT_TEXTAREA_TRANSFORM.output(value)
          return (
            split.length > 0 ||
            t(
              'features.adminForm.sidebar.fields.email.restrictEmailDomains.error.empty',
            )
          )
        },
        validEmailDomains: (value) => {
          const split = SPLIT_TEXTAREA_TRANSFORM.output(value)
          return (
            validateEmailDomains(split) ||
            t(
              'features.adminForm.sidebar.fields.email.restrictEmailDomains.error.invalid',
            )
          )
        },
      },
    }),
    [requiredValidationRule, t],
  )

  const { data: form } = useCreateTabForm()

  const isPaymentDisabledForm = isResponseSummaryLocked(form)
  const watchedIncludeFormSummary = watch('autoReplyOptions.includeFormSummary')

  // For payment forms inclusion of PDF responses are disallowed. A toggle
  // that is already on can still be turned off, but not on again.
  const pdfResponseToggleDescription = isPaymentDisabledForm
    ? t(
        watchedIncludeFormSummary
          ? 'features.adminForm.sidebar.fields.email.emailConfirmation.includePdfResponseOnWarning'
          : 'features.adminForm.sidebar.fields.email.emailConfirmation.includePdfResponseWarning',
      )
    : t(
        'features.adminForm.sidebar.fields.email.emailConfirmation.includeResponseDescription',
      )

  return (
    <CreatePageDrawerContentContainer>
      <FormControl isRequired isReadOnly={isLoading} isInvalid={!!errors.title}>
        <FormLabel>
          {t('features.adminForm.sidebar.fields.commonFieldComponents.title')}
        </FormLabel>
        <Input autoFocus {...register('title', requiredValidationRule)} />
        <FormErrorMessage>{errors?.title?.message}</FormErrorMessage>
      </FormControl>
      <FormControl isReadOnly={isLoading} isInvalid={!!errors.description}>
        <FormLabel>
          {t(
            'features.adminForm.sidebar.fields.commonFieldComponents.description',
          )}
        </FormLabel>
        <Textarea {...register('description')} />
        <FormErrorMessage>{errors?.description?.message}</FormErrorMessage>
      </FormControl>
      <FormControl isReadOnly={isLoading}>
        <Toggle
          {...register('required')}
          label={t(
            'features.adminForm.sidebar.fields.commonFieldComponents.required',
          )}
        />
      </FormControl>
      <Box>
        <FormControl isReadOnly={isLoading}>
          <Toggle
            {...register('autoReplyOptions.hasAutoReply')}
            description={t(
              'features.adminForm.sidebar.fields.email.emailConfirmation.description',
            )}
            label={t(
              'features.adminForm.sidebar.fields.email.emailConfirmation.title',
            )}
          />
        </FormControl>
        {watchedHasAutoReply && (
          <>
            <FormControl isReadOnly={isLoading} mt="1.5rem">
              <Toggle
                {...register('autoReplyOptions.includeFormSummary')}
                label={t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.includeResponse',
                )}
                description={pdfResponseToggleDescription}
                isDisabled={isPaymentDisabledForm && !watchedIncludeFormSummary}
              />
            </FormControl>
            <FormControl isRequired isReadOnly={isLoading} mt="1.5rem">
              <FormLabel>
                {t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.subject.title',
                )}
              </FormLabel>
              <Input
                autoFocus
                placeholder={t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.subject.placeholder',
                  { formTitle: form?.title },
                )}
                {...register('autoReplyOptions.autoReplySubject')}
              />
            </FormControl>
            <FormControl isRequired isReadOnly={isLoading} mt="1.5rem">
              <FormLabel>
                {t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.senderName.title',
                )}
              </FormLabel>
              <Input
                placeholder={form?.admin.agency.fullName}
                {...register('autoReplyOptions.autoReplySender')}
              />
            </FormControl>
            <FormControl isReadOnly={isLoading} isRequired mt="1.5rem">
              <FormLabel>
                {t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.content.title',
                )}
              </FormLabel>
              <Textarea
                placeholder={t(
                  'features.adminForm.sidebar.fields.email.emailConfirmation.content.placeholder',
                  { agencyName: form?.admin.agency.fullName },
                )}
                {...register('autoReplyOptions.autoReplyMessage')}
              />
            </FormControl>
          </>
        )}
      </Box>
      <FormControl isReadOnly={isLoading}>
        <Toggle
          {...register('isVerifiable')}
          label={t(
            'features.adminForm.sidebar.fields.email.otpVerification.title',
          )}
          description={t(
            'features.adminForm.sidebar.fields.email.otpVerification.description',
          )}
        />
      </FormControl>
      <Box>
        <FormControl isReadOnly={isLoading}>
          <Toggle
            {...allowedEmailDomainsRegister}
            ref={mergedAllowedEmailDomainsRef}
            label={t(
              'features.adminForm.sidebar.fields.email.restrictEmailDomains.title',
            )}
          />
        </FormControl>
        {watchedHasAllowedEmailDomains && (
          <FormControl
            isReadOnly={isLoading}
            isRequired
            isInvalid={!!errors.allowedEmailDomains}
            mt="1.5rem"
          >
            <FormLabel>
              {t(
                'features.adminForm.sidebar.fields.email.restrictEmailDomains.inputLabel',
              )}
            </FormLabel>
            <Textarea
              autoFocus
              {...register('allowedEmailDomains', emailDomainsValidation)}
              placeholder={t(
                'features.adminForm.sidebar.fields.email.restrictEmailDomains.placeholder',
              )}
            />
            <FormErrorMessage>
              {errors?.allowedEmailDomains?.message}
            </FormErrorMessage>
          </FormControl>
        )}
      </Box>
      <FormFieldDrawerActions
        isLoading={isLoading}
        buttonText={buttonText}
        handleClick={handleUpdateField}
        handleCancel={handleCancel}
      />
    </CreatePageDrawerContentContainer>
  )
}
