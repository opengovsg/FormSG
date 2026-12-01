import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { BiRightArrowAlt } from 'react-icons/bi'
import { Flex, Stack, Text } from '@chakra-ui/react'

import Button from '~components/Button'
import { Tag } from '~components/Tag'

import {
  isDirtySelector,
  useDirtyFieldStore,
} from '~features/admin-form/create/builder-and-design/useDirtyFieldStore'
import { useCreatePageSidebar } from '~features/admin-form/create/common/CreatePageSidebarContext'

export const FieldAssignmentContext = createContext<string[] | undefined>(
  undefined,
)
export const useAssignedSteps = () => useContext(FieldAssignmentContext)

export const FieldAssignmentSection = ({ steps }: { steps: string[] }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.sidebar.fields.fieldRowContainer',
  })
  const isDirty = useDirtyFieldStore(isDirtySelector)
  const { handleWorkflowClick } = useCreatePageSidebar()
  return (
    <Stack w="100%" align="start" spacing="0.5rem">
      <Flex w="100%" align="center" justify="space-between" gap="0.5rem">
        <Text textStyle="subhead-1">{t('assignedTo')}</Text>
        <Button
          variant="clear"
          size="sm"
          rightIcon={<BiRightArrowAlt aria-hidden />}
          type="button"
          onClick={() => handleWorkflowClick(isDirty)}
        >
          {t('goToWorkflow')}
        </Button>
      </Flex>
      {steps.length ? (
        <Flex w="100%" wrap="wrap" gap="0.5rem">
          {steps.map((step, index) => (
            <Tag key={index} colorScheme="secondary">
              {step}
            </Tag>
          ))}
        </Flex>
      ) : (
        <Text>{t('unassigned')}</Text>
      )}
    </Stack>
  )
}
