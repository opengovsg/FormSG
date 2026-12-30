import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box } from '@chakra-ui/react'

import { FormResponseMode } from 'formsg-shared/types'

import { useToast } from '~hooks/useToast'

import { isFormPaymentsEnabled } from '~features/form/utils/isFormPaymentsEnabled'
import { useSubmitFormFeedbackMutation } from '~features/public-form/mutations'
import { usePublicFormContext } from '~features/public-form/PublicFormContext'

import { FeedbackFormInput } from './components/FeedbackBlock'
import { PaymentEndPagePreview } from './components/PaymentEndPagePreview'
import { FormEndPage } from './FormEndPage'

export const FormEndPageContainer = (): JSX.Element | null => {
  const { form, formId, submissionData, isPreview } = usePublicFormContext()
  const { submitFormFeedbackMutation } = useSubmitFormFeedbackMutation(
    formId,
    submissionData?.id ?? '',
  )
  const toast = useToast()
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.publicForm.components.feedbackBlock.toast',
  })
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false)

  const isPaymentEnabled = isFormPaymentsEnabled(form)

  const isMrf = form?.responseMode === FormResponseMode.Multirespondent
  /**
   * Handles feedback submission
   * @param isPreview whether form is in preview mode
   */
  const handleSubmitFeedback = useCallback(
    (_inputs: FeedbackFormInput) => {
      // no mutation required in preview-form mode
      if (isPreview) {
        toast({
          description: t('preview'),
          status: 'success',
          isClosable: true,
        })
        setIsFeedbackSubmitted(true)
        return
      }

      const inputs = isMrf
        ? { ..._inputs, mrfStep: submissionData?.mrfStep }
        : _inputs

      // mutateAsync for react-hook-form to show correct loading state.
      return submitFormFeedbackMutation.mutateAsync(inputs, {
        onSuccess: () => {
          toast({
            description: t('success'),
            status: 'success',
            isClosable: true,
          })
          setIsFeedbackSubmitted(true)
        },
      })
    },
    [
      isPreview,
      submitFormFeedbackMutation,
      toast,
      isMrf,
      submissionData?.mrfStep,
      t,
    ],
  )

  if (!form || !submissionData) return null

  if (isPaymentEnabled) {
    return (
      <PaymentEndPagePreview
        submissionData={submissionData}
        endPage={form.endPage}
        handleSubmitFeedback={handleSubmitFeedback}
        isFeedbackSubmitted={isFeedbackSubmitted}
        colorTheme={form.startPage.colorTheme}
      />
    )
  }

  return (
    <Box py={{ base: '1.5rem', md: '2.5rem' }} w="100%">
      <FormEndPage
        colorTheme={form.startPage.colorTheme}
        submissionData={submissionData}
        formTitle={form.title}
        endPage={form.endPage}
        isFeedbackSectionHidden={isFeedbackSubmitted}
        handleSubmitFeedback={handleSubmitFeedback}
      />
    </Box>
  )
}
