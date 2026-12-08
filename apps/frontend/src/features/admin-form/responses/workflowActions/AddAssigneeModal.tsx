import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Flex,
  FormControl,
  FormErrorMessage,
  Stack,
} from '@chakra-ui/react'
import isEmail from 'validator/lib/isEmail'

import { EmailListInput } from '~components/EmailListInput'
import FormLabel from '~components/FormControl/FormLabel'

import { LogicBadge } from '~features/admin-form/create/logic/components/LogicContent/InactiveLogicBlock/LogicBadge'

import { formatEmailList } from './formatEmailList'
import { WORKFLOW_ACTIONS_I18N } from './i18n'
import { isRemarksTooLong, RemarksField } from './RemarksField'
import { WorkflowActionModal } from './WorkflowActionModal'

const I18N_PREFIX = `${WORKFLOW_ACTIONS_I18N}.addAssigneeModal` as const

export interface AddAssigneeModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (emails: string[], remarks?: string) => void
  isLoading?: boolean
  currentAssignees: string[]
  stepName: string
}

export const AddAssigneeModal = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  currentAssignees,
  stepName,
}: AddAssigneeModalProps): JSX.Element => {
  const { t } = useTranslation()
  const [emails, setEmails] = useState<string[]>([])
  const [remarks, setRemarks] = useState('')
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setEmails([])
      setRemarks('')
      setHasAttemptedSubmit(false)
    }
  }, [isOpen])

  const entered = Array.from(
    new Set(emails.map((email) => email.trim().toLowerCase())),
  )
  const assigned = new Set(currentAssignees.map((email) => email.toLowerCase()))
  const alreadyAssigned = entered.filter((email) => assigned.has(email))
  const toAdd = entered.filter(
    (email) => isEmail(email) && !assigned.has(email),
  )
  const validationError = entered.some((email) => !isEmail(email))
    ? t(`${I18N_PREFIX}.invalidEmail`)
    : alreadyAssigned.length > 0
      ? t(`${I18N_PREFIX}.alreadyAssigned`, {
          emails: formatEmailList(alreadyAssigned),
          count: alreadyAssigned.length,
        })
      : undefined
  const error =
    validationError ??
    (hasAttemptedSubmit && entered.length === 0
      ? t(`${I18N_PREFIX}.requiredEmail`)
      : undefined)

  const handleConfirm = () => {
    if (isLoading) return
    setHasAttemptedSubmit(true)
    if (toAdd.length === 0 || validationError || isRemarksTooLong(remarks))
      return
    onConfirm(toAdd, remarks.trim() || undefined)
  }

  return (
    <WorkflowActionModal
      isOpen={isOpen}
      onClose={onClose}
      title={t(`${I18N_PREFIX}.title`)}
      description={t(`${I18N_PREFIX}.description`)}
      isBeta
      confirmLabel={t(`${I18N_PREFIX}.confirm`)}
      isConfirmDisabled={!!validationError || isRemarksTooLong(remarks)}
      isConfirmLoading={isLoading}
      onConfirm={handleConfirm}
    >
      <Stack spacing="1.5rem">
        <Box>
          <FormLabel.Label as="div">
            {t(`${I18N_PREFIX}.currentlyAssignedLabel`, { stepName })}
          </FormLabel.Label>
          {currentAssignees.length ? (
            <Flex flexWrap="wrap" gap="0.5rem">
              {currentAssignees.map((email) => (
                <LogicBadge key={email} overflowWrap="anywhere">
                  {email}
                </LogicBadge>
              ))}
            </Flex>
          ) : (
            <FormLabel.Description>
              {t(`${I18N_PREFIX}.noCurrentAssignees`)}
            </FormLabel.Description>
          )}
        </Box>
        <FormControl isInvalid={!!error}>
          <FormLabel isRequired>{t(`${I18N_PREFIX}.label`)}</FormLabel>
          <EmailListInput
            value={emails}
            onChange={(values) =>
              setEmails(values.filter((value) => value.trim() !== ''))
            }
            placeholder={emails.length > 0 ? undefined : 'me@example.com'}
          />
          {error ? (
            <FormErrorMessage>{error}</FormErrorMessage>
          ) : (
            <FormLabel.Description color="secondary.400" mt="0.5rem">
              {t(
                'features.adminForm.settings.emailNotifications.section.mrf.respondents.others.description',
              )}
            </FormLabel.Description>
          )}
        </FormControl>
        <RemarksField
          value={remarks}
          onChange={setRemarks}
          description={t(`${WORKFLOW_ACTIONS_I18N}.remarks.logOnlyDescription`)}
        />
      </Stack>
    </WorkflowActionModal>
  )
}
