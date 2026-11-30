import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import {
  FormControl,
  FormErrorMessage,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
} from '@chakra-ui/react'

import { FormResponseMode } from 'formsg-shared/types'
import { getStepAuthType } from 'formsg-shared/utils/step-login'

import { ADMINFORM_SETTINGS_SINGPASS_SUBROUTE } from '~constants/routes'
import Button from '~components/Button'
import { SingleSelect } from '~components/Dropdown'
import InlineMessage from '~components/InlineMessage'
import { ModalCloseButton } from '~components/Modal'

import { useCreatePageSidebar } from '~features/admin-form/create/common/CreatePageSidebarContext'
import {
  getStepCreationRestriction,
  STEP_CREATION_ERROR_KEYS,
} from '~features/admin-form/create/workflow/utils/getStepCreationRestriction'
import { getWorkflowStepLabel } from '~features/admin-form/create/workflow/utils/getWorkflowStepLabel'
import { LOGIN_OPTION_COPY } from '~features/admin-form/settings/components/AuthSettingsSection/constants'

import { useCreateTabForm } from '../../../useCreateTabForm'
import {
  isDirtySelector,
  useDirtyFieldStore,
} from '../../../useDirtyFieldStore'

export const LoginFieldSetupModal = ({
  provider,
  destination,
  onClose,
}: {
  provider: 'singpass' | 'corppass'
  destination: 'settings' | 'workflow' | 'manualSetup'
  onClose: () => void
}) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.loginIdentity.setup',
  })
  const { t: tCommon } = useTranslation()
  const loginName = tCommon(
    `features.adminForm.sidebar.workflow.stepLogin.${provider}`,
  )
  const navigate = useNavigate()
  const { handleWorkflowClick } = useCreatePageSidebar()
  const isDirty = useDirtyFieldStore(isDirtySelector)
  const { data: form } = useCreateTabForm()
  const [selection, setSelection] = useState('')
  const [error, setError] = useState('')
  const pickerRef = useRef<HTMLInputElement>(null)
  const showPicker = destination === 'workflow'
  const items =
    form?.responseMode === FormResponseMode.Multirespondent
      ? (form.workflow ?? []).map((step, index) => {
          const label = getWorkflowStepLabel({
            stepNumber: index,
            stepName: step.step_name,
            stepWord: tCommon('features.common.entities.step'),
          })
          const auth = getStepAuthType(form, form.workflow, index)
          return {
            value: step._id,
            label: t('stepOption', {
              step: label,
              login: tCommon(LOGIN_OPTION_COPY[auth].labelKey),
            }),
          }
        })
      : []
  items.push({ value: 'new-step', label: t('addStep') })
  const handleContinue = () => {
    if (showPicker && !selection) {
      setError(t('selectionRequired'))
      pickerRef.current?.focus()
      return
    }
    if (
      destination === 'manualSetup' ||
      (showPicker && selection === 'new-step')
    ) {
      const restriction = getStepCreationRestriction(form)
      if (restriction) {
        setError(tCommon(STEP_CREATION_ERROR_KEYS[restriction]))
        pickerRef.current?.focus()
        return
      }
    }
    onClose()
    if (destination === 'settings') {
      navigate(ADMINFORM_SETTINGS_SINGPASS_SUBROUTE)
    } else if (destination === 'manualSetup') {
      handleWorkflowClick(isDirty, { kind: 'manualSetup' })
    } else if (selection === 'new-step') {
      handleWorkflowClick(isDirty, { kind: 'newStep' })
    } else {
      handleWorkflowClick(isDirty, { kind: 'existingStep', stepId: selection })
    }
  }

  return (
    <Modal isOpen onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader>
          <span id="field-login-step-label">
            {showPicker ? t('pickerTitle') : t('title', { loginName })}
          </span>
        </ModalHeader>
        <ModalBody>
          <Stack spacing="1rem">
            <Text>{t(destination, { loginName })}</Text>
            {showPicker && (
              <FormControl id="field-login-step" isInvalid={!!error}>
                <SingleSelect
                  name="field-login-step"
                  ref={pickerRef}
                  portalMenu={false}
                  items={items}
                  value={selection}
                  isSearchable={false}
                  isClearable={false}
                  placeholder={t('selectStep')}
                  onChange={(value) => {
                    setSelection(value)
                    setError('')
                  }}
                />
                {error && <FormErrorMessage>{error}</FormErrorMessage>}
              </FormControl>
            )}
            {!showPicker && error && (
              <InlineMessage role="alert" variant="error">
                {error}
              </InlineMessage>
            )}
          </Stack>
        </ModalBody>
        <ModalFooter gap="1rem">
          <Button variant="clear" colorScheme="secondary" onClick={onClose}>
            {tCommon('features.common.cancel')}
          </Button>
          <Button onClick={handleContinue}>
            {t(
              showPicker && selection === 'new-step'
                ? 'newStepAction'
                : `${destination}Action`,
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
