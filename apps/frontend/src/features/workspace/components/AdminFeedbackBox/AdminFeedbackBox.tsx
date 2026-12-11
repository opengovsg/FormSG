import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Flex, Stack, Text } from '@chakra-ui/react'

import {
  AdminFeedbackRatingValue,
  AdminFeedbackScore,
  AdminFeedbackTriggerSource,
} from 'formsg-shared/types'

import { BxX } from '~assets/icons'
import { useIsMobile } from '~hooks/useIsMobile'
import { useToast } from '~hooks/useToast'
import Button from '~components/Button'
import { Rating } from '~components/Field/Rating/Rating'
import BottomHugBox from '~components/Hug/BottomHugBox'
import IconButton from '~components/IconButton'
import Textarea from '~components/Textarea'

import { useAdminFeedbackMutation } from '~features/workspace/mutations'

import { easeTask } from '../AdminFeedbackContainer/feedbackQuestion'

import { createFeedbackSaver } from './createFeedbackSaver'

type AdminFeedbackCommentForm = {
  comment: string
}

const getCommentLabel = (
  rating: number,
  labels: { low: string; mid: string; high: string },
): string => {
  if (rating <= 2) return labels.low
  if (rating >= 4) return labels.high
  return labels.mid
}

type AdminFeedbackBoxProps = { onClose: () => void; formId?: string } & (
  | { question?: 'csat'; triggerSource?: AdminFeedbackTriggerSource }
  | { question: 'easeOfUse'; triggerSource: AdminFeedbackTriggerSource }
)

export const AdminFeedbackBox = ({
  question,
  onClose,
  triggerSource,
  formId,
}: AdminFeedbackBoxProps) => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const toast = useToast({ isClosable: true })
  const [ratingValue, setRatingValue] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createAdminFeedbackMutation, updateAdminFeedbackMutation } =
    useAdminFeedbackMutation()
  const { handleSubmit, register } = useForm<AdminFeedbackCommentForm>()

  const satisfaction = t('features.workspace.feedback.rating', {
    returnObjects: true,
  })
  const isEase = question === 'easeOfUse'
  const ease = t('features.workspace.feedback.ease', { returnObjects: true })
  const prompt = isEase ? ease[easeTask[triggerSource]] : satisfaction.prompt
  const fieldTitle = isEase ? prompt : satisfaction.fieldTitle
  const scoreFor = useCallback(
    (rating: AdminFeedbackRatingValue): AdminFeedbackScore =>
      isEase ? { easeOfUse: rating } : { csat: rating },
    [isEase],
  )
  const {
    label: commentLabels,
    placeholder,
    aria: { close: closeAriaLabel },
  } = t('features.workspace.feedback.comment', { returnObjects: true })
  const { success: successMessage, submitError: submitErrorMessage } = t(
    'features.workspace.feedback.toast',
    { returnObjects: true },
  )

  const showSubmitError = useCallback(
    () => toast({ description: submitErrorMessage, status: 'danger' }),
    [toast, submitErrorMessage],
  )
  const showSuccess = useCallback(
    () => toast({ description: successMessage, status: 'success' }),
    [toast, successMessage],
  )

  // A box is mounted for one prompt, with a fixed question and trigger.
  const [save] = useState(() =>
    createFeedbackSaver({
      create: async (rating, comment) => {
        const answer = await createAdminFeedbackMutation.mutateAsync({
          ...scoreFor(rating),
          triggerSource,
          formId,
          comment,
        })
        return answer._id
      },
      update: async (feedbackId, rating, comment) => {
        await updateAdminFeedbackMutation.mutateAsync({
          feedbackId,
          ...scoreFor(rating),
          comment,
        })
      },
    }),
  )

  const handleRatingChange = (newRating: number | undefined) => {
    if (!newRating || isSubmitting) return
    setRatingValue(newRating)
    // Preserve the existing silent autosave. Submit retries a failed write.
    void save(newRating as AdminFeedbackRatingValue).catch(() => undefined)
  }

  const handleCommentSubmit = async ({ comment }: AdminFeedbackCommentForm) => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      await save(ratingValue as AdminFeedbackRatingValue, comment || undefined)
    } catch {
      showSubmitError()
      setIsSubmitting(false)
      return
    }
    showSuccess()
    onClose()
  }

  return (
    <BottomHugBox>
      <Stack w={isMobile ? undefined : '28.5rem'}>
        <Flex justifyContent="space-between" alignItems="center">
          <Text textStyle="h6">{prompt}</Text>
          <IconButton
            aria-label={closeAriaLabel}
            icon={<BxX />}
            variant="clear"
            color="black"
            onClick={onClose}
          />
        </Flex>

        <Rating
          name="admin-feedback-rating"
          numberOfRatings={5}
          value={ratingValue}
          onChange={handleRatingChange}
          variant="star"
          isDisabled={isSubmitting}
          isRequired={false}
          fieldTitle={fieldTitle}
        />

        {isEase && <Text textStyle="body-2">{ease.scale}</Text>}
        {ratingValue > 0 && (
          <Stack mt="0.5rem">
            <Text textStyle="subhead-2">
              {getCommentLabel(ratingValue, commentLabels)}
            </Text>
            <Textarea
              {...register('comment')}
              placeholder={placeholder}
              isReadOnly={isSubmitting}
            />
            <Flex alignItems="flex-end" flexDirection="column">
              <Button
                mt="0.5rem"
                float="right"
                isLoading={isSubmitting}
                onClick={handleSubmit(handleCommentSubmit)}
              >
                {t('features.common.submit')}
              </Button>
            </Flex>
          </Stack>
        )}
      </Stack>
    </BottomHugBox>
  )
}
