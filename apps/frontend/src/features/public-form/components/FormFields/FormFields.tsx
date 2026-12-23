import { useEffect } from 'react'
import { SubmitHandler, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Box, Stack } from '@chakra-ui/react'
import { isEmpty } from 'lodash'

import { FormFieldDto } from 'formsg-shared/types/field'
import {
  FormColorTheme,
  FormResponseMode,
  LogicDto,
  StrippedFormWorkflowStepDto,
} from 'formsg-shared/types/form'

import InlineMessage from '~components/InlineMessage'
import { FormFieldValues } from '~templates/Field'

import { useFetchPrefillQuery } from '~features/public-form/hooks/useFetchPrefillQuery'
import { usePublicFormContext } from '~features/public-form/PublicFormContext'
import { isFilledFromTables } from '~features/public-form/utils/prefilledAnswers'

import { PaymentPreview } from '../../../../templates/Field/PaymentPreview/PaymentPreview'
import { PublicFormPaymentResumeModal } from '../FormPaymentPage/FormPaymentResumeModal'

import { PublicFormSubmitButton } from './PublicFormSubmitButton'
import { VisibleFormFields } from './VisibleFormFields'

export interface FormFieldsProps {
  previousAttachments?: Record<string, Uint8Array>
  formFields: FormFieldDto[]
  formLogics: LogicDto[]
  workflowStep?: StrippedFormWorkflowStepDto
  colorTheme: FormColorTheme
  onSubmit: SubmitHandler<FormFieldValues> | undefined
}

export type PrefillMap = {
  [fieldId: string]: {
    prefillValue: string
    lockPrefill: boolean
  }
}

export const FormFields = ({
  formFields,
  formLogics,
  workflowStep,
  colorTheme,
  onSubmit,
}: FormFieldsProps): JSX.Element => {
  const { t } = useTranslation()

  useFetchPrefillQuery()

  const {
    defaultFormValues,
    fieldPrefillMap,
    form,
    augmentedFormFields,
    prefilledAnswers,
    prefilledRecord,
  } = usePublicFormContext()

  const {
    reset,
    formState: { dirtyFields },
    trigger,
    handleSubmit,
    control,
  } = useFormContext<FormFieldValues>()

  const hasEditedFields = !isEmpty(dirtyFields)

  // Reset cached default values when they change
  useEffect(() => {
    if (!hasEditedFields) {
      reset(defaultFormValues)
    }
  }, [defaultFormValues, hasEditedFields, reset])

  const hasLockedPrefills = Object.values(fieldPrefillMap).some(
    (field) => field.lockPrefill && field.prefillValue,
  )
  const hasNormalPrefills = Object.values(fieldPrefillMap).some(
    (field) => !field.lockPrefill && field.prefillValue,
  )

  const hasLockedNormalPrefills = hasLockedPrefills && hasNormalPrefills

  const hasAnswersFromTables = augmentedFormFields.some((field) =>
    isFilledFromTables(field, prefilledAnswers, defaultFormValues),
  )
  const onSubmitInTables = prefilledRecord ? 'update' : 'add'

  return (
    <form noValidate>
      {!!formFields?.length && (
        <Box bg="white" py="2.5rem" px={{ base: '1rem', md: '2.5rem' }}>
          <Stack spacing="2.25rem">
            {hasLockedNormalPrefills ? (
              // If there are both locked and non-locked prefills, show this message.
              <InlineMessage variant="warning">
                {hasAnswersFromTables
                  ? t(
                      `features.publicForm.components.formFields.prefilledFromTablesAndUrl.${onSubmitInTables}`,
                    )
                  : t(
                      'features.publicForm.components.formFields.prefillWarning',
                    )}
              </InlineMessage>
            ) : hasAnswersFromTables ? (
              <InlineMessage>
                {t(
                  `features.publicForm.components.formFields.prefilledFromTables.${onSubmitInTables}`,
                )}
              </InlineMessage>
            ) : null}
            <VisibleFormFields
              colorTheme={colorTheme}
              control={control}
              formFields={augmentedFormFields}
              formLogics={formLogics}
              workflowStep={workflowStep}
              fieldPrefillMap={fieldPrefillMap}
            />
          </Stack>
        </Box>
      )}
      {(form?.responseMode === FormResponseMode.Encrypt ||
        form?.responseMode === FormResponseMode.Multirespondent) &&
        form?.payments_field?.enabled && (
          <Box
            mt="2.5rem"
            bg="white"
            py="2.5rem"
            px={{ base: '1rem', md: '2.5rem' }}
          >
            <PaymentPreview
              colorTheme={colorTheme}
              paymentDetails={form?.payments_field}
            />
          </Box>
        )}
      <PublicFormPaymentResumeModal />
      <PublicFormSubmitButton
        onSubmit={onSubmit ? handleSubmit(onSubmit) : undefined}
        formFields={augmentedFormFields}
        formLogics={formLogics}
        trigger={trigger}
      />
    </form>
  )
}
