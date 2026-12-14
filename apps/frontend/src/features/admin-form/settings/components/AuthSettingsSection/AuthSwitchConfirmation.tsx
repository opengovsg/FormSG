import { useTranslation } from 'react-i18next'
import {
  Box,
  ListItem,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
  UnorderedList,
} from '@chakra-ui/react'

import { FormAuthType, FormFieldDto } from 'formsg-shared/types'

import Button from '~components/Button'
import { ModalCloseButton } from '~components/Modal'

import { FieldLogicBadge } from '~features/admin-form/create/logic/components/LogicContent/InactiveLogicBlock/FieldLogicBadge'
import type { getAuthFieldDeletionEffects } from '~features/admin-form/create/workflow/utils/authFieldRemoval'
import { STEP_LOGIN_LABEL_KEYS } from '~features/admin-form/create/workflow/utils/stepLoginAvailability'
import { augmentFieldWithQuestionNo } from '~features/form/utils'

export interface AuthSwitchConfirmationProps {
  currentAuthType: FormAuthType
  nextAuthType: FormAuthType | undefined
  // The picked field that needs the new login; it joins the step on confirm
  assignedField?: { _id: string; title: string }
  fields: readonly { _id: string; title: string }[]
  formFields: readonly FormFieldDto[]
  deleteFields?: boolean
  // What else deleting the fields changes
  deletionEffects?: ReturnType<typeof getAuthFieldDeletionEffects>
  onClose: () => void
  onConfirm: () => void
}

const COPY_KEY =
  'features.adminForm.sidebar.workflow.stepLogin.switchConfirmation'

const providerLabelKey = (authType: FormAuthType | undefined) =>
  STEP_LOGIN_LABEL_KEYS[
    authType === FormAuthType.CP ? FormAuthType.CP : FormAuthType.MyInfo
  ]

/** Confirmation distinguishes unassignment from deleting field definitions. */
export const AuthSwitchConfirmation = ({
  currentAuthType,
  nextAuthType,
  assignedField,
  fields,
  formFields,
  onClose,
  onConfirm,
  deleteFields = false,
  deletionEffects = { affectsLogic: false, respondentChanges: [] },
}: AuthSwitchConfirmationProps) => {
  const { t } = useTranslation()
  const isTurningOff = nextAuthType === FormAuthType.NIL
  const isDeleting = deleteFields && fields.length > 0
  const current =
    currentAuthType === FormAuthType.NIL
      ? t(`${COPY_KEY}.noAuthentication`)
      : t(providerLabelKey(currentAuthType))
  const provider = t(providerLabelKey(nextAuthType))
  const numberedFields = new Map(
    augmentFieldWithQuestionNo([...formFields]).map((field) => [
      field._id,
      field,
    ]),
  )
  const fieldBadges = (
    <Stack spacing="0.5rem" align="flex-start">
      {fields.map((field) => (
        <FieldLogicBadge
          key={field._id}
          field={numberedFields.get(field._id)}
        />
      ))}
    </Stack>
  )
  return (
    <Modal isOpen={nextAuthType !== undefined} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader>
          {isTurningOff
            ? t(`${COPY_KEY}.titleTurnOff`, { current })
            : t(`${COPY_KEY}.titleSwitch`, { provider })}
        </ModalHeader>
        <ModalBody>
          <Stack spacing="1rem">
            {assignedField ? (
              <Text>{t(`${COPY_KEY}.assignedField`, { provider })}</Text>
            ) : null}
            {isDeleting ? (
              <>
                <Text>{t(`${COPY_KEY}.onlyStep`, { current })}</Text>
                <Box>
                  <Text textStyle="subhead-1">
                    {isTurningOff
                      ? t(`${COPY_KEY}.turningOffAlso`, { current })
                      : t(`${COPY_KEY}.switchingAlso`, { provider })}
                  </Text>
                  <UnorderedList mt="0.5rem" spacing="0.5rem">
                    <ListItem>
                      {t(`${COPY_KEY}.deleteFields`, { current })}
                      <Box mt="0.5rem">{fieldBadges}</Box>
                    </ListItem>
                    {deletionEffects.affectsLogic ? (
                      <ListItem>{t(`${COPY_KEY}.updateLogic`)}</ListItem>
                    ) : null}
                    {deletionEffects.respondentChanges.map(
                      ({ stepNumber, isCleared }) => (
                        <ListItem key={stepNumber}>
                          {t(
                            `${COPY_KEY}.${isCleared ? 'clearRespondent' : 'updateRespondent'}`,
                            { stepNumber },
                          )}
                        </ListItem>
                      ),
                    )}
                  </UnorderedList>
                </Box>
                <Text>{t(`${COPY_KEY}.deleteNote`)}</Text>
              </>
            ) : fields.length > 0 ? (
              <>
                <Text>{t(`${COPY_KEY}.unassignBody`, { current })}</Text>
                {fieldBadges}
                <Text>{t(`${COPY_KEY}.unassignNote`, { current })}</Text>
              </>
            ) : null}
          </Stack>
        </ModalBody>
        <ModalFooter>
          <Stack
            direction={{ base: 'column-reverse', md: 'row' }}
            spacing="1rem"
            w="100%"
            justify="flex-end"
          >
            <Button variant="clear" colorScheme="secondary" onClick={onClose}>
              {t(`${COPY_KEY}.cancel`)}
            </Button>
            <Button
              onClick={onConfirm}
              colorScheme={deleteFields ? 'danger' : 'primary'}
              whiteSpace="normal"
              h="auto"
              minH="2.75rem"
              py="0.75rem"
            >
              {isDeleting
                ? t(`${COPY_KEY}.confirmDelete`, { current })
                : isTurningOff
                  ? t(`${COPY_KEY}.confirmTurnOff`)
                  : t(`${COPY_KEY}.confirmSwitch`, { provider })}
            </Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
