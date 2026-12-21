import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Flex, Stack, Text } from '@chakra-ui/react'

import {
  AdminFeedbackQuestionType,
  AdminFeedbackRatingValue,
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

import { createFeedbackSaver, Ratings } from './createFeedbackSaver'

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

type AdminFeedbackBoxProps = {
  onClose: () => void
  formId?: string
  displayId?: string
} & (
  | { question?: 'csat'; triggerSource?: AdminFeedbackTriggerSource }
  | { question: 'paired'; triggerSource: AdminFeedbackTriggerSource }
)

export const AdminFeedbackBox = ({
  question,
  onClose,
  displayId,
  triggerSource,
  formId,
}: AdminFeedbackBoxProps) => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const toast = useToast({ isClosable: true })
  const [ratings, setRatings] = useState<Ratings>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createAdminFeedbackMutation, updateAdminFeedbackMutation } =
    useAdminFeedbackMutation()
  const { handleSubmit, register } = useForm<AdminFeedbackCommentForm>()

  const satisfaction = t('features.workspace.feedback.rating', {
    returnObjects: true,
  })
  const isPaired = question === 'paired'
  const showMobileCloseRow = isPaired && isMobile
  const ease = t('features.workspace.feedback.ease', { returnObjects: true })
  const easePrompt = isPaired ? ease[easeTask[triggerSource]] : undefined
  const {
    label: commentLabels,
    pairedLabel,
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
      create: async (score) => {
        const answer = await createAdminFeedbackMutation.mutateAsync({
          ...score,
          triggerSource,
          formId,
          ...(isPaired && { surveyVersion: 'paired' as const, displayId }),
        })
        return answer._id
      },
      update: async (feedbackId, score, comment) => {
        await updateAdminFeedbackMutation.mutateAsync({
          feedbackId,
          ...score,
          comment,
        })
      },
    }),
  )

  const handleRatingChange = (
    key: AdminFeedbackQuestionType,
    newRating: number | undefined,
  ) => {
    if (!newRating || isSubmitting) return
    const score = { [key]: newRating as AdminFeedbackRatingValue }
    setRatings((previous) => ({ ...previous, ...score }))
    void save(score).catch(() => undefined)
  }

  const handleCommentSubmit = async ({ comment }: AdminFeedbackCommentForm) => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      await save(ratings, comment || undefined)
    } catch {
      showSubmitError()
      setIsSubmitting(false)
      return
    }
    showSuccess()
    onClose()
  }

  const renderRating = (key: AdminFeedbackQuestionType, fieldTitle: string) => (
    <Rating
      name={isPaired ? `admin-feedback-${key}` : 'admin-feedback-rating'}
      numberOfRatings={5}
      value={ratings[key] ?? 0}
      onChange={(value) => handleRatingChange(key, value)}
      variant="star"
      isDisabled={isSubmitting}
      isRequired={false}
      fieldTitle={fieldTitle}
    />
  )

  return (
    <BottomHugBox alignRight={isPaired && !isMobile}>
      <Stack
        pb={isPaired ? '0.5rem' : undefined}
        w={isMobile ? undefined : '28.5rem'}
        minW={isPaired && isMobile ? 'calc(100vw - 4rem)' : undefined}
        maxW={isPaired ? 'calc(100vw - 4rem)' : undefined}
        maxH={isPaired ? 'calc(100dvh - 5rem)' : undefined}
        overflowY={isPaired ? 'auto' : undefined}
      >
        <Flex
          direction={showMobileCloseRow ? 'column-reverse' : 'row'}
          justifyContent="space-between"
          alignItems={showMobileCloseRow ? 'stretch' : 'center'}
        >
          <Text textStyle="h6">{easePrompt ?? satisfaction.prompt}</Text>
          <IconButton
            alignSelf={showMobileCloseRow ? 'flex-end' : undefined}
            aria-label={closeAriaLabel}
            icon={<BxX />}
            variant="clear"
            color="black"
            onClick={onClose}
          />
        </Flex>
        {easePrompt && (
          <>
            {renderRating('easeOfUse', easePrompt)}
            <Text textStyle="h6" pt="0.5rem">
              {satisfaction.prompt}
            </Text>
          </>
        )}
        {renderRating('csat', satisfaction.fieldTitle)}
        {(ratings.csat || ratings.easeOfUse) && (
          <Stack mt="0.5rem">
            <Text
              as="label"
              htmlFor="admin-feedback-comment"
              textStyle="subhead-2"
            >
              {isPaired
                ? pairedLabel
                : getCommentLabel(ratings.csat ?? 0, commentLabels)}
            </Text>
            <Textarea
              id="admin-feedback-comment"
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
