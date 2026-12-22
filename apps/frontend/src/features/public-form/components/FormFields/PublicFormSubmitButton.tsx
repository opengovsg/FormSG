import { MouseEventHandler, useMemo, useState } from 'react'
import { useFormState, UseFormTrigger, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  Flex,
  Stack,
  Text,
  useCallbackRef,
  useDisclosure,
  VisuallyHidden,
} from '@chakra-ui/react'

import { PAYMENT_CONTACT_FIELD_ID } from 'formsg-shared/constants'
import {
  FormField,
  Language,
  LogicDto,
  MyInfoFormField,
} from 'formsg-shared/types'

import { useIsMobile } from '~hooks/useIsMobile'
import { useToast } from '~hooks/useToast'
import { getValueInSelectedLanguage } from '~utils/multiLanguage'
import Button, { ButtonProps } from '~components/Button'
import InlineMessage from '~components/InlineMessage'
import Tooltip from '~components/Tooltip'
import { FormFieldValues, VerifiableFieldValues } from '~templates/Field'

import { getLogicUnitPreventingSubmit } from '~features/logic/utils'
import { useFormColorScheme } from '~features/public-form/utils/useFormColorScheme'

import { usePublicFormContext } from '../../PublicFormContext'
import { DuplicatePaymentModal } from '../DuplicatePaymentModal/DuplicatePaymentModal'
import { FormPaymentModal } from '../FormPaymentModal/FormPaymentModal'
import { getPreviousPaymentId } from '../FormPaymentPage/FormPaymentService'
import { SingleSubmissionModal } from '../SingleSubmissionModal/SingleSubmissionModal'

const PublicFormSaveDraftButton = (props: ButtonProps) => {
  const { draftLastSavedDateTimeString, onSaveDraft } = usePublicFormContext()
  const { t } = useTranslation()
  const colorScheme = useFormColorScheme()

  const tooltipLabel = draftLastSavedDateTimeString
    ? t('features.publicForm.components.saveDraft.tooltip.lastSaved', {
        lastSavedDateTimeString: draftLastSavedDateTimeString,
      })
    : ''

  return (
    <Tooltip
      placement="top"
      isDisabled={!tooltipLabel}
      label={<Text data-visual-test="transparent">{tooltipLabel}</Text>}
    >
      <Button
        variant="outline"
        colorScheme={colorScheme}
        onClick={onSaveDraft}
        {...props}
      >
        {t('features.publicForm.components.saveDraft.button.label')}
      </Button>
    </Tooltip>
  )
}

interface PublicFormSubmitButtonProps {
  formFields: MyInfoFormField<FormField>[]
  formLogics: LogicDto[]
  onSubmit: MouseEventHandler<HTMLButtonElement> | undefined
  trigger: UseFormTrigger<FormFieldValues>
}

/**
 * This component is split up so that input changes will not rerender the
 * entire FormFields component leading to terrible performance.
 */
export const PublicFormSubmitButton = ({
  formFields,
  formLogics,
  onSubmit,
  trigger,
}: PublicFormSubmitButtonProps): JSX.Element => {
  const { t, i18n } = useTranslation()
  const [prevPaymentId, setPrevPaymentId] = useState('')
  const [isWaitingForAttachments, setIsWaitingForAttachments] = useState(false)
  const colorScheme = useFormColorScheme()
  const { isSaveDraftEnabled } = usePublicFormContext()

  const isMobile = useIsMobile()
  const toast = useToast({ isClosable: true, status: 'danger' })
  const { isSubmitting } = useFormState()
  const formInputs = useWatch<FormFieldValues>({}) as FormFieldValues
  const {
    attachmentWork,
    formId,
    isPaymentEnabled,
    isPreview,
    onTemplatePreviewSubmitClick,
    hasSingleSubmissionValidationError,
    setHasSingleSubmissionValidationError,
  } = usePublicFormContext()

  // True when we're in template preview mode and a handler was passed in.
  // In that case the submit button should look fully active and its click
  // should open the "this is a template preview" modal instead of submitting.
  const isTemplatePreview =
    isPreview && !onSubmit && !!onTemplatePreviewSubmitClick

  const paymentEmailField = formInputs[
    PAYMENT_CONTACT_FIELD_ID
  ] as VerifiableFieldValues

  const preventSubmissionLogic = useMemo(() => {
    return getLogicUnitPreventingSubmit({
      formInputs,
      formFields,
      formLogics,
    })
  }, [formInputs, formFields, formLogics])

  const preventSubmissionMessage = getValueInSelectedLanguage({
    defaultValue: preventSubmissionLogic?.preventSubmitMessage ?? '',
    translations: preventSubmissionLogic?.preventSubmitMessageTranslations,
    selectedLanguage: i18n.language as Language,
  })

  // For payments submit and pay modal
  const {
    isOpen: isPaymentsModalOpen,
    onOpen: onPaymentsModalOpen,
    onClose: onPaymentsModalClose,
  } = useDisclosure({ defaultIsOpen: false })

  const checkBeforeOpen = async () => {
    const result = await trigger()

    if (result) {
      // get previous payment
      try {
        const paymentId = await getPreviousPaymentId(
          paymentEmailField.value,
          formId,
        )
        setPrevPaymentId(paymentId)
      } catch (err) {
        setPrevPaymentId('')
      }
      onPaymentsModalOpen()
    }
  }

  // The form stays editable while we wait for attachments, so run the action
  // from the latest render, not the one that was clicked.
  const latestSubmitAction = useCallbackRef<
    MouseEventHandler<HTMLButtonElement>
  >(
    preventSubmissionLogic
      ? undefined
      : isPaymentEnabled && !isPreview
        ? checkBeforeOpen
        : onSubmit,
  )

  // react-hook-form snapshots the values when the action runs, so a drop that
  // is still being compressed or cloned would be left out. Running it after a
  // failed drop would clear that field's error, so stop there instead.
  const handleSubmitClick: MouseEventHandler<HTMLButtonElement> = async (
    event,
  ) => {
    setIsWaitingForAttachments(true)
    try {
      if (!(await attachmentWork.waitForAll())) {
        toast({
          description: t(
            'features.publicForm.components.submitButton.toast.attachmentFailed',
          ),
        })
        return
      }
    } finally {
      setIsWaitingForAttachments(false)
    }
    latestSubmitAction(event)
  }

  const isSingleSubmissionOnlyModalOpen = hasSingleSubmissionValidationError
  const onSingleSubmissionModalClose = () => {
    // the setter will only exist for public forms and will be undefined for preview
    if (setHasSingleSubmissionValidationError)
      setHasSingleSubmissionValidationError(false)
  }

  return (
    <Stack px={{ base: '1rem', md: 0 }} pt="2.5rem" pb="4rem">
      {isPaymentsModalOpen ? (
        prevPaymentId ? (
          <DuplicatePaymentModal
            onSubmit={onSubmit}
            onClose={onPaymentsModalClose}
            isSubmitting={isSubmitting}
            formId={formId}
            paymentId={prevPaymentId}
          />
        ) : (
          <FormPaymentModal
            onSubmit={onSubmit}
            onClose={onPaymentsModalClose}
            isSubmitting={isSubmitting}
          />
        )
      ) : null}
      <SingleSubmissionModal
        formId={formId}
        isOpen={isSingleSubmissionOnlyModalOpen}
        onClose={onSingleSubmissionModalClose}
      />
      <Flex flexDir={isMobile ? 'column' : 'row'} w="100" gap="1rem">
        {isSaveDraftEnabled && (
          <PublicFormSaveDraftButton flex={1} isFullWidth={isMobile} />
        )}
        <Button
          flex={1}
          isFullWidth={isMobile}
          colorScheme={colorScheme}
          type="button"
          isLoading={isSubmitting || isWaitingForAttachments}
          isDisabled={
            !!preventSubmissionLogic || (!onSubmit && !isTemplatePreview)
          }
          loadingText={t(
            'features.publicForm.components.submitButton.loadingText',
          )}
          onClick={
            isTemplatePreview ? onTemplatePreviewSubmitClick : handleSubmitClick
          }
        >
          <VisuallyHidden>
            {t('features.publicForm.components.submitButton.visuallyHidden')}
          </VisuallyHidden>
          {preventSubmissionLogic
            ? t('features.publicForm.components.submitButton.preventSubmission')
            : isPaymentEnabled
              ? t('features.publicForm.components.submitButton.proceedToPay')
              : t('features.publicForm.components.submitButton.submitNow')}
        </Button>
      </Flex>
      {preventSubmissionLogic ? (
        <InlineMessage variant="warning" useMarkdown>
          {preventSubmissionMessage}
        </InlineMessage>
      ) : null}
    </Stack>
  )
}
