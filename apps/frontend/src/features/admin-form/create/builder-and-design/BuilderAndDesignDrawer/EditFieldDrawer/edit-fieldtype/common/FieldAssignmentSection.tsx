import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { Flex, Stack, Text } from '@chakra-ui/react'

import Link from '~components/Link'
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
    <Stack align="start" spacing="0.5rem">
      <Text textStyle="subhead-1">{t('assignedTo')}</Text>
      {steps.length ? (
        <Flex wrap="wrap" gap="0.5rem">
          {steps.map((step, index) => (
            <Tag key={index}>{step}</Tag>
          ))}
        </Flex>
      ) : (
        <Text>{t('unassigned')}</Text>
      )}
      <Link
        as="button"
        type="button"
        onClick={() => handleWorkflowClick(isDirty)}
      >
        {steps.length ? t('reassign') : t('assign')}
      </Link>
    </Stack>
  )
}
